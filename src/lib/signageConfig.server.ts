import { promises as fs } from "node:fs";
import path from "node:path";

import firebaseConfig from "../../firebase-applet-config.json";
import {
  DEFAULT_SIGNAGE_STUDIO_CONFIG,
  mergeSignageStudioConfig,
  type SignageStudioConfig,
} from "./signageConfig";
import { DEFAULT_LOBBY_VIDEOS } from "./videoLibrary";
import type { LobbyVideoItem } from "../types/video";

const DATA_DIR = path.resolve(process.cwd(), ".data");
const CONFIG_FILE = path.join(DATA_DIR, "signage-config.json");
const PUBLIC_VIDEOS_DIR = path.resolve(process.cwd(), "public", "videos");

let memoryConfig: SignageStudioConfig | null = null;

type FirestoreRestValue = {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  booleanValue?: boolean;
  timestampValue?: string;
  nullValue?: unknown;
  mapValue?: { fields?: Record<string, FirestoreRestValue> };
  arrayValue?: { values?: FirestoreRestValue[] };
};

function decodeFirestoreRestValue(val: FirestoreRestValue | undefined): unknown {
  if (!val) return undefined;
  if ("stringValue" in val && val.stringValue !== undefined) return val.stringValue;
  if ("timestampValue" in val && val.timestampValue !== undefined) return val.timestampValue;
  if ("booleanValue" in val && val.booleanValue !== undefined) return val.booleanValue;
  if ("doubleValue" in val && val.doubleValue !== undefined) return val.doubleValue;
  if ("integerValue" in val && val.integerValue !== undefined) return Number(val.integerValue);
  if ("nullValue" in val) return null;
  if (val.arrayValue) {
    return (val.arrayValue.values || []).map((item) => decodeFirestoreRestValue(item));
  }
  if (val.mapValue) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val.mapValue.fields || {})) {
      out[k] = decodeFirestoreRestValue(v);
    }
    return out;
  }
  return undefined;
}

async function readSignageConfigFromFirestoreRest(): Promise<SignageStudioConfig | null> {
  const projectId = (firebaseConfig as { projectId?: string }).projectId;
  const dbId =
    (firebaseConfig as { firestoreDatabaseId?: string }).firestoreDatabaseId || "(default)";
  if (!projectId) return null;

  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    projectId,
  )}/databases/${encodeURIComponent(dbId)}/documents/signage_config/main`;

  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) return null;
    const docJson = (await res.json()) as { fields?: Record<string, FirestoreRestValue> };
    if (!docJson.fields) return null;
    const decoded: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(docJson.fields)) {
      decoded[k] = decodeFirestoreRestValue(v);
    }
    return mergeSignageStudioConfig(decoded as Partial<SignageStudioConfig>);
  } catch {
    return null;
  }
}

const KNOWN_VIDEO_METADATA: Record<
  string,
  Partial<
    Pick<LobbyVideoItem, "title" | "subtitle" | "category" | "posterSrc" | "branch" | "durationSec">
  >
> = {
  "saban-builders.mp4": {
    title: "ח. סבן • צי משאיות מנוף ואתר הבנייה",
    subtitle: "מרצדס מנוף 615-41-002 ואיסוזו פלטה 651-51-701 — ח. סבן (1994) בע״מ",
    category: "תדמית ומיתוג",
    posterSrc: "/saban-builders.jpg",
    branch: "סניף החרש 10 - מגרש ראשי",
    durationSec: 12,
  },
  "saban-app-splash.mp4": {
    title: "מהפכת שירות בדלפק • אפליקציית סבן 2026",
    subtitle: "הזמנות קבלנים בלחיצה, מחשבוני כמויות וסגירת עגלות ישירות לדלפק",
    category: "אפליקציה ודיגיטל",
    posterSrc: "/videos/saban-app-splash.jpg",
    branch: "כל הסניפים",
    durationSec: 10,
  },
  "saban-drywall.mp4": {
    title: "מערכות גבס, שפכטל ובידוד מתקדם • אורבונד וסבן",
    subtitle: "לוחות גבס עמידי מים, צמר סלעים, פרופילי פלדה וברגי גבס בסניף התלמיד 6",
    category: "גבס ובידוד",
    posterSrc: "/videos/saban-drywall.jpg",
    branch: "סניף התלמיד 6 - אולם גבס וצבע",
    durationSec: 14,
  },
  "saban-noa-ai.mp4": {
    title: "הכירו את נועה • מוח שירות וייעוץ דיגיטלי חכם",
    subtitle: "ייעוץ מפרטים טכניים, חישוב כמויות מליטה ואיסוף עצמי מהיר",
    category: "שירות ודלפק",
    posterSrc: "/videos/saban-noa-ai.jpg",
    branch: "דלפק מכירות ושירות לקוחות",
    durationSec: 12,
  },
  "vi1.mp4": {
    title: "קליפ תדמית מגרש סבן • קמפיין שטח",
    subtitle: "אספקה ישירה לקבלנים ומערך לוגיסטי מתקדם בהוד השרון",
    category: "תדמית ומיתוג",
    posterSrc: "/saban-builders.jpg",
    branch: "סניף החרש 10",
    durationSec: 12,
  },
  "test.mp4": {
    title: "סרטון הדגמה • מסך לובי סבן",
    subtitle: "קליפ MP4 מקומי ממאגר השילוט של סניפי הוד השרון",
    category: "מותאם אישית",
    posterSrc: "/saban-builders.jpg",
    branch: "כל הסניפים",
    durationSec: 10,
  },
};

export async function discoverLocalVideoFiles(): Promise<LobbyVideoItem[]> {
  try {
    const entries = await fs.readdir(PUBLIC_VIDEOS_DIR, { withFileTypes: true });
    const videoFiles = entries
      .filter((e) => e.isFile() && /\.(mp4|webm|mov)$/i.test(e.name))
      .map((e) => e.name)
      .sort((a, b) => a.localeCompare(b, "he"));

    if (videoFiles.length === 0) return DEFAULT_LOBBY_VIDEOS;

    return videoFiles.map((fileName) => {
      const meta = KNOWN_VIDEO_METADATA[fileName];
      const baseName = fileName.replace(/\.[^/.]+$/, "");
      const src = `/videos/${encodeURIComponent(fileName)}`;
      const matchingDefault = DEFAULT_LOBBY_VIDEOS.find(
        (v) => v.videoSrc === `/videos/${fileName}` || v.videoSrc === src,
      );

      if (matchingDefault) {
        return matchingDefault;
      }

      return {
        id: `local-file-${baseName.replace(/\s+/g, "-").toLowerCase()}`,
        title: meta?.title || baseName,
        subtitle: meta?.subtitle || `קובץ MP4 מקומי ממאגר /public/videos/${fileName}`,
        category: meta?.category || "מותאם אישית",
        videoSrc: src,
        posterSrc: meta?.posterSrc || "/saban-builders.jpg",
        durationSec: meta?.durationSec || 12,
        branch: meta?.branch || "סניף החרש 10 & התלמיד 6",
        enabled: true,
        sourceType: "local" as const,
        fallbackSrc: "/videos/saban-builders.mp4",
      };
    });
  } catch {
    return DEFAULT_LOBBY_VIDEOS;
  }
}

function mergeVideosWithDiscovered(
  configured: LobbyVideoItem[],
  discovered: LobbyVideoItem[],
): LobbyVideoItem[] {
  const seenSrc = new Set(configured.map((v) => decodeURIComponent(v.videoSrc)));
  const extras = discovered.filter((d) => !seenSrc.has(decodeURIComponent(d.videoSrc)));
  return [...configured, ...extras];
}

function pickNewerConfig(
  a: SignageStudioConfig | null,
  b: SignageStudioConfig | null,
): SignageStudioConfig | null {
  if (!a) return b;
  if (!b) return a;
  const timeA = Date.parse(a.updatedAt || "") || 0;
  const timeB = Date.parse(b.updatedAt || "") || 0;
  return timeB > timeA ? b : a;
}

export async function readSignageStudioConfig(): Promise<{
  config: SignageStudioConfig;
  discoveredVideos: LobbyVideoItem[];
  source: "firestore" | "memory" | "file" | "default";
}> {
  const discoveredVideos = await discoverLocalVideoFiles();

  let fileConfig: SignageStudioConfig | null = null;
  try {
    const raw = await fs.readFile(CONFIG_FILE, "utf8");
    fileConfig = mergeSignageStudioConfig(JSON.parse(raw) as Partial<SignageStudioConfig>);
  } catch {
    fileConfig = null;
  }

  const cloudConfig = await readSignageConfigFromFirestoreRest();
  const localBest = pickNewerConfig(memoryConfig, fileConfig);
  const best = pickNewerConfig(localBest, cloudConfig);

  if (best) {
    const merged: SignageStudioConfig = {
      ...best,
      videos: mergeVideosWithDiscovered(best.videos, discoveredVideos),
    };
    memoryConfig = merged;
    const source: "firestore" | "memory" | "file" =
      best === cloudConfig ? "firestore" : best === memoryConfig ? "memory" : "file";
    return { config: merged, discoveredVideos, source };
  }

  const fallback: SignageStudioConfig = {
    ...DEFAULT_SIGNAGE_STUDIO_CONFIG,
    videos: mergeVideosWithDiscovered(DEFAULT_LOBBY_VIDEOS, discoveredVideos),
  };
  memoryConfig = fallback;
  return { config: fallback, discoveredVideos, source: "default" };
}

export async function writeSignageStudioConfig(
  incoming: Partial<SignageStudioConfig>,
): Promise<SignageStudioConfig> {
  const { config: current, discoveredVideos } = await readSignageStudioConfig();
  const next = mergeSignageStudioConfig({
    ...current,
    ...incoming,
    updatedAt: new Date().toISOString(),
  });
  next.videos = mergeVideosWithDiscovered(next.videos, discoveredVideos);
  memoryConfig = next;

  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(CONFIG_FILE, JSON.stringify(next, null, 2), "utf8");
  } catch {
    // Read-only serverless deployments keep Firestore + client sync
  }

  return next;
}
