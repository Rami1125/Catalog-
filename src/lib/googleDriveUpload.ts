import { doc, serverTimestamp, setDoc } from "firebase/firestore";

import {
  clearInMemoryDriveAccessToken,
  getCurrentFirebaseIdToken,
  getFirebaseServices,
  getInMemoryDriveAccessToken,
  googleSignInForDrive,
  handleFirestoreError,
  OperationType,
} from "./firebaseClient";
import { GOOGLE_DRIVE_FOLDER_ID } from "./videoLibrary";

export interface DriveUploadResult {
  fileId: string;
  name: string;
  mimeType: string;
  kind: "video" | "image";
  directImageUrl: string;
  directVideoUrl: string;
  alternateVideoUrl: string;
  webViewLink: string;
  folderIdUsed: string;
}

export interface DriveMediaEntry {
  id: string;
  name: string;
  mimeType: string;
  kind: "video" | "image";
  sizeBytes?: number;
  modifiedTime?: string;
  directImageUrl: string;
  directVideoUrl: string;
  alternateVideoUrl: string;
}

const APP_FALLBACK_FOLDER_NAME = "Saban Signage Media";

function sanitizeFileName(rawName: string, kind: "video" | "image", linkedSku?: string): string {
  const extMatch = rawName.match(/\.([a-zA-Z0-9]{2,5})$/);
  const ext = extMatch?.[1]?.toLowerCase() || (kind === "video" ? "mp4" : "jpg");
  const stem = rawName
    .replace(/\.[^/.]+$/, "")
    .replace(/[^\w\u0590-\u05ff\s-]/g, "")
    .trim()
    .slice(0, 48);
  const skuPart = linkedSku?.trim() ? `SKU-${linkedSku.trim()}-` : "";
  return `${skuPart}${stem || `saban-${kind}`}-${Date.now()}.${ext}`;
}

async function ensureFreshDriveToken(): Promise<string> {
  const existing = getInMemoryDriveAccessToken();
  if (existing) return existing;

  const signedIn = await googleSignInForDrive();
  if (!signedIn?.accessToken) {
    throw new Error("יש להתחבר לחשבון Google כדי להעלות קבצים ל-Google Drive.");
  }
  return signedIn.accessToken;
}

async function findOrCreateFallbackFolder(accessToken: string): Promise<string | null> {
  try {
    const query = encodeURIComponent(
      `name='${APP_FALLBACK_FOLDER_NAME}' and mimeType='application/vnd.google-apps.folder' and trashed=false`,
    );
    const searchRes = await fetch(
      `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name)&pageSize=5`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      },
    );
    if (searchRes.ok) {
      const data = (await searchRes.json()) as { files?: Array<{ id: string }> };
      if (data.files?.[0]?.id) {
        return data.files[0].id;
      }
    }

    const createRes = await fetch("https://www.googleapis.com/drive/v3/files", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: APP_FALLBACK_FOLDER_NAME,
        mimeType: "application/vnd.google-apps.folder",
      }),
    });
    if (createRes.ok) {
      const created = (await createRes.json()) as { id?: string };
      return created.id || null;
    }
  } catch {
    // Root Drive fallback is also acceptable
  }
  return null;
}

async function startResumableUploadSession(params: {
  accessToken: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  parentFolderId?: string | null;
}): Promise<Response> {
  const metadata: Record<string, unknown> = {
    name: params.fileName,
    mimeType: params.mimeType,
  };
  if (params.parentFolderId) {
    metadata["parents"] = [params.parentFolderId];
  }

  return fetch(
    "https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&supportsAllDrives=true&fields=id,name,mimeType,webViewLink",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${params.accessToken}`,
        "Content-Type": "application/json; charset=UTF-8",
        "X-Upload-Content-Type": params.mimeType,
        "X-Upload-Content-Length": String(params.fileSize),
      },
      body: JSON.stringify(metadata),
    },
  );
}

function uploadFileBytesToSessionUrl(
  sessionUrl: string,
  file: File,
  mimeType: string,
  onProgress?: (percent: number) => void,
): Promise<{ id: string; name?: string; mimeType?: string; webViewLink?: string }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", sessionUrl, true);
    xhr.setRequestHeader("Content-Type", mimeType);

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable && ev.total > 0) {
        onProgress?.(Math.min(98, Math.round((ev.loaded / ev.total) * 100)));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const parsed = JSON.parse(xhr.responseText) as {
            id?: string;
            name?: string;
            mimeType?: string;
            webViewLink?: string;
          };
          if (!parsed.id) {
            reject(new Error("הקובץ עלה אך לא התקבל מזהה מ-Google Drive."));
            return;
          }
          resolve({
            id: parsed.id,
            ...(parsed.name ? { name: parsed.name } : {}),
            ...(parsed.mimeType ? { mimeType: parsed.mimeType } : {}),
            ...(parsed.webViewLink ? { webViewLink: parsed.webViewLink } : {}),
          });
        } catch {
          reject(new Error("תגובה לא תקינה משרת ההעלאה של Google Drive."));
        }
      } else {
        reject(new Error(`שגיאת העלאה ל-Google Drive (HTTP ${xhr.status})`));
      }
    };

    xhr.onerror = () => reject(new Error("שגיאת רשת במהלך ההעלאה ל-Google Drive."));
    xhr.send(file);
  });
}

async function ensurePublicReaderPermission(fileId: string, accessToken: string): Promise<void> {
  try {
    await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}/permissions?supportsAllDrives=true`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          role: "reader",
          type: "anyone",
        }),
      },
    );
  } catch (err) {
    console.warn("Could not set public permission on Drive file:", err);
  }
}

async function recordUploadedMediaInCloud(params: {
  result: DriveUploadResult;
  linkedSku?: string;
  title?: string;
}): Promise<void> {
  const services = getFirebaseServices();
  const user = services?.auth.currentUser;
  if (services && user) {
    const path = `signage_media/${params.result.fileId}`;
    try {
      await setDoc(doc(services.db, "signage_media", params.result.fileId), {
        fileId: params.result.fileId,
        kind: params.result.kind,
        title: (params.title || params.result.name).slice(0, 200),
        directUrl:
          params.result.kind === "video"
            ? params.result.directVideoUrl
            : params.result.directImageUrl,
        ...(params.linkedSku?.trim() ? { linkedSku: params.linkedSku.trim().slice(0, 64) } : {}),
        isPublic: true,
        uploadedByUid: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  }

  // If linked to a specific SKU, also sync to מאגר_מדיה in Google Sheets via backend proxy
  if (params.linkedSku?.trim()) {
    try {
      const idToken = await getCurrentFirebaseIdToken();
      if (idToken) {
        await fetch("/api/sheets-sync", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({
            action: "upsert_media",
            mediaCode:
              params.result.kind === "video"
                ? `VID_${params.linkedSku.trim()}`
                : `SKU_${params.linkedSku.trim()}`,
            eventType: params.result.kind === "video" ? "וידאו" : "מוצר",
            linkedSku: params.linkedSku.trim(),
            directUrl:
              params.result.kind === "video"
                ? params.result.directVideoUrl
                : params.result.directImageUrl,
            triggers: params.title || params.result.name,
            updatedBy: user?.email || "סטודיו שילוט",
          }),
        });
      }
    } catch {
      // Sheet mirror is non-blocking; Firestore & Drive remain primary
    }
  }
}

export async function uploadMediaFileToGoogleDrive(options: {
  file: File;
  kind: "video" | "image";
  title?: string;
  linkedSku?: string;
  targetFolderId?: string;
  onProgress?: (percent: number) => void;
}): Promise<DriveUploadResult> {
  const { file, kind, title, linkedSku, onProgress } = options;
  const preferredFolder = options.targetFolderId || GOOGLE_DRIVE_FOLDER_ID;
  const mimeType = file.type || (kind === "video" ? "video/mp4" : "image/jpeg");
  const fileName = sanitizeFileName(file.name, kind, linkedSku);

  onProgress?.(4);
  let accessToken = await ensureFreshDriveToken();

  let folderUsed = preferredFolder;
  let sessionRes = await startResumableUploadSession({
    accessToken,
    fileName,
    mimeType,
    fileSize: file.size,
    parentFolderId: preferredFolder,
  });

  // Token expired or revoked -> refresh once via popup
  if (sessionRes.status === 401) {
    clearInMemoryDriveAccessToken();
    accessToken = await ensureFreshDriveToken();
    sessionRes = await startResumableUploadSession({
      accessToken,
      fileName,
      mimeType,
      fileSize: file.size,
      parentFolderId: preferredFolder,
    });
  }

  // If the specific Saban folder isn't writable by this Google account, fall back to app folder / root
  if (sessionRes.status === 403 || sessionRes.status === 404) {
    const fallbackFolder = await findOrCreateFallbackFolder(accessToken);
    folderUsed = fallbackFolder || "root";
    sessionRes = await startResumableUploadSession({
      accessToken,
      fileName,
      mimeType,
      fileSize: file.size,
      parentFolderId: fallbackFolder,
    });
  }

  if (!sessionRes.ok) {
    const errText = await sessionRes.text().catch(() => "");
    throw new Error(`לא ניתן להתחיל העלאה ל-Google Drive (${sessionRes.status}): ${errText}`);
  }

  const sessionUrl = sessionRes.headers.get("location");
  if (!sessionUrl) {
    throw new Error("לא התקבלה כתובת העלאה מ-Google Drive.");
  }

  onProgress?.(12);
  const uploaded = await uploadFileBytesToSessionUrl(sessionUrl, file, mimeType, onProgress);

  await ensurePublicReaderPermission(uploaded.id, accessToken);
  onProgress?.(100);

  const result: DriveUploadResult = {
    fileId: uploaded.id,
    name: uploaded.name || fileName,
    mimeType: uploaded.mimeType || mimeType,
    kind,
    directImageUrl: `https://lh3.googleusercontent.com/d/${uploaded.id}=w1200`,
    directVideoUrl: `https://lh3.googleusercontent.com/d/${uploaded.id}`,
    alternateVideoUrl: `https://drive.google.com/uc?export=download&id=${uploaded.id}`,
    webViewLink: uploaded.webViewLink || `https://drive.google.com/file/d/${uploaded.id}/view`,
    folderIdUsed: folderUsed,
  };

  await recordUploadedMediaInCloud({
    result,
    ...(linkedSku ? { linkedSku } : {}),
    ...(title ? { title } : {}),
  });

  return result;
}

export async function listGoogleDriveFolderMedia(
  folderId: string = GOOGLE_DRIVE_FOLDER_ID,
): Promise<DriveMediaEntry[]> {
  let accessToken = await ensureFreshDriveToken();

  const buildUrl = (query: string) =>
    `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&orderBy=modifiedTime desc&pageSize=40&supportsAllDrives=true&includeItemsFromAllDrives=true&fields=files(id,name,mimeType,size,modifiedTime)`;

  const folderQuery = `'${folderId}' in parents and trashed=false and (mimeType contains 'video/' or mimeType contains 'image/')`;
  let res = await fetch(buildUrl(folderQuery), {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (res.status === 401) {
    clearInMemoryDriveAccessToken();
    accessToken = await ensureFreshDriveToken();
    res = await fetch(buildUrl(folderQuery), {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  }

  // Fallback to listing user's recent videos/images if target folder is not shared with this account
  if (!res.ok) {
    const generalQuery = `trashed=false and (mimeType contains 'video/' or mimeType contains 'image/')`;
    res = await fetch(buildUrl(generalQuery), {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  }

  if (!res.ok) {
    throw new Error(`שגיאה בטעינת קבצים מ-Google Drive (${res.status})`);
  }

  const data = (await res.json()) as {
    files?: Array<{
      id: string;
      name: string;
      mimeType: string;
      size?: string;
      modifiedTime?: string;
    }>;
  };

  const files = data.files || [];
  return files.map((f) => {
    const isVideo = f.mimeType.startsWith("video/");
    const sizeNum = f.size ? Number(f.size) : undefined;
    return {
      id: f.id,
      name: f.name,
      mimeType: f.mimeType,
      kind: isVideo ? "video" : "image",
      ...(typeof sizeNum === "number" && Number.isFinite(sizeNum) ? { sizeBytes: sizeNum } : {}),
      ...(f.modifiedTime ? { modifiedTime: f.modifiedTime } : {}),
      directImageUrl: `https://lh3.googleusercontent.com/d/${f.id}=w1200`,
      directVideoUrl: `https://lh3.googleusercontent.com/d/${f.id}`,
      alternateVideoUrl: `https://drive.google.com/uc?export=download&id=${f.id}`,
    };
  });
}
