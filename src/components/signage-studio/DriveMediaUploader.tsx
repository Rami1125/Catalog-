import {
  CheckCircle2,
  Cloud,
  Film,
  FolderOpen,
  ImagePlus,
  Loader2,
  LogOut,
  Upload,
  X,
} from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";

import {
  listGoogleDriveFolderMedia,
  uploadMediaFileToGoogleDrive,
  type DriveMediaEntry,
  type DriveUploadResult,
} from "@/lib/googleDriveUpload";

interface GoogleSignInButtonProps {
  onClick: () => void;
  isLoading?: boolean;
  label?: string;
}

export function GoogleSignInButton({
  onClick,
  isLoading = false,
  label = "Sign in with Google",
}: GoogleSignInButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isLoading}
      className="inline-flex items-center gap-2.5 h-9 px-3.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-800 text-xs font-semibold shadow-2xs transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 48 48"
        className="size-4 shrink-0"
        aria-hidden="true"
      >
        <path
          fill="#EA4335"
          d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
        />
        <path
          fill="#4285F4"
          d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
        />
        <path
          fill="#FBBC05"
          d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
        />
        <path
          fill="#34A853"
          d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
        />
      </svg>
      <span>{isLoading ? "מתחבר..." : label}</span>
    </button>
  );
}

interface CloudAuthStatusBarProps {
  userEmail: string | null;
  hasDriveToken: boolean;
  isSigningIn: boolean;
  isSaving: boolean;
  lastSavedLabel: string;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function CloudAuthStatusBar({
  userEmail,
  hasDriveToken,
  isSigningIn,
  isSaving,
  lastSavedLabel,
  onSignIn,
  onSignOut,
}: CloudAuthStatusBarProps) {
  if (!userEmail) {
    return (
      <div className="rounded-2xl border border-amber-300 bg-amber-50/80 px-4 py-3 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3 min-w-0">
          <div className="size-9 rounded-xl bg-amber-500/20 text-amber-800 flex items-center justify-center shrink-0">
            <Cloud className="size-4.5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-900">
              חבר את חשבון Google לשמירה אונליין בענן והעלאת סרטונים ותמונות ל-Google Drive
            </p>
            <p className="text-[11px] text-slate-600">
              לאחר ההתחברות, כל שינוי נשמר אוטומטית אונליין וכל קובץ עולה ישירות ל-Drive לשידור
              מיידי ב-MonitorsAnywhere
            </p>
          </div>
        </div>

        <GoogleSignInButton onClick={onSignIn} isLoading={isSigningIn} label="התחבר עם Google" />
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 px-4 py-2.5 flex items-center justify-between gap-3 flex-wrap">
      <div className="flex items-center gap-2.5 text-xs text-slate-800 flex-wrap">
        <CheckCircle2 className="size-4 text-emerald-700 shrink-0" />
        <span className="font-bold text-emerald-900">מחובר לשמירה אונליין בענן</span>
        <span className="text-slate-400" aria-hidden="true">
          ·
        </span>
        <span className="font-mono text-[11px] text-slate-700" dir="ltr">
          {userEmail}
        </span>
        {isSaving && (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800">
            <Loader2 className="size-3 animate-spin" />
            <span>שומר בענן...</span>
          </span>
        )}
        {!isSaving && lastSavedLabel && (
          <span className="text-[11px] text-emerald-800 font-medium">סונכרן {lastSavedLabel}</span>
        )}
      </div>

      <div className="flex items-center gap-2">
        {!hasDriveToken && (
          <GoogleSignInButton onClick={onSignIn} isLoading={isSigningIn} label="רענן גישת Drive" />
        )}
        <button
          type="button"
          onClick={onSignOut}
          className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-semibold text-slate-600 flex items-center gap-1 cursor-pointer"
        >
          <LogOut className="size-3" />
          <span>התנתק</span>
        </button>
      </div>
    </div>
  );
}

interface DriveUploadButtonProps {
  kind: "video" | "image";
  label?: string;
  linkedSku?: string;
  titleHint?: string;
  onUploaded: (result: DriveUploadResult) => void;
  compact?: boolean;
}

export function DriveUploadButton({
  kind,
  label,
  linkedSku,
  titleHint,
  onUploaded,
  compact = false,
}: DriveUploadButtonProps) {
  const inputId = useId();
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (kind === "video" && !file.type.startsWith("video/")) {
      toast.error("נא לבחור קובץ וידאו MP4 או WebM");
      return;
    }
    if (kind === "image" && !file.type.startsWith("image/")) {
      toast.error("נא לבחור קובץ תמונה (JPG / PNG / WebP)");
      return;
    }

    setIsUploading(true);
    setProgress(4);
    try {
      const result = await uploadMediaFileToGoogleDrive({
        file,
        kind,
        ...(linkedSku ? { linkedSku } : {}),
        ...(titleHint ? { title: titleHint } : {}),
        onProgress: setProgress,
      });
      toast.success(
        kind === "video"
          ? "הסרטון הועלה ל-Google Drive ומוכן לשידור אונליין"
          : "התמונה הועלתה ל-Google Drive ותוצג אונליין בזמן אמת",
      );
      onUploaded(result);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "שגיאה בהעלאה ל-Google Drive");
    } finally {
      setIsUploading(false);
      setProgress(0);
    }
  };

  const defaultLabel = kind === "video" ? "העלה סרטון ל-Drive" : "העלה תמונה ל-Drive";

  return (
    <div className="inline-flex flex-col gap-1">
      <label
        htmlFor={inputId}
        className={`inline-flex items-center justify-center gap-1.5 rounded-lg font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
          compact
            ? "h-9 px-2.5 text-xs bg-amber-500/15 hover:bg-amber-500/25 text-amber-900 border border-amber-400/50"
            : "h-10 px-3.5 text-xs bg-slate-900 hover:bg-slate-800 text-amber-400"
        } ${isUploading ? "opacity-70 pointer-events-none" : ""}`}
      >
        {isUploading ? (
          <>
            <Loader2 className="size-3.5 animate-spin" />
            <span className="tabular-nums">מעלה ל-Drive ({progress}%)</span>
          </>
        ) : (
          <>
            {kind === "video" ? (
              <Upload className="size-3.5" />
            ) : (
              <ImagePlus className="size-3.5" />
            )}
            <span>{label || defaultLabel}</span>
          </>
        )}
      </label>
      <input
        id={inputId}
        type="file"
        accept={kind === "video" ? "video/mp4,video/webm,video/*" : "image/*"}
        onChange={(e) => void handleFileChange(e)}
        disabled={isUploading}
        className="hidden"
      />
      {isUploading && (
        <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
          <div
            className="h-full bg-amber-500 transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  );
}

interface DriveFolderBrowserModalProps {
  isOpen: boolean;
  filterKind?: "all" | "video" | "image";
  onClose: () => void;
  onSelect: (entry: DriveMediaEntry) => void;
}

export function DriveFolderBrowserModal({
  isOpen,
  filterKind = "all",
  onClose,
  onSelect,
}: DriveFolderBrowserModalProps) {
  const [entries, setEntries] = useState<DriveMediaEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadedOnce, setLoadedOnce] = useState(false);

  const loadFiles = async () => {
    setIsLoading(true);
    try {
      const files = await listGoogleDriveFolderMedia();
      setEntries(files);
      setLoadedOnce(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "שגיאה בטעינת תיקיית Drive");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  const visibleEntries = entries.filter((e) =>
    filterKind === "all" ? true : e.kind === filterKind,
  );

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="w-full max-w-2xl rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <FolderOpen className="size-5 text-amber-600" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                מאגר Google Drive · תיקיית סרטונים ומדיה
              </h3>
              <p className="text-[11px] text-slate-500">
                בחר סרטון או תמונת מוצר מתוך Google Drive לשידור אונליין
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadFiles()}
              disabled={isLoading}
              className="px-3 py-1.5 rounded-lg bg-slate-900 text-amber-400 text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              {isLoading ? "טוען..." : loadedOnce ? "רענן רשימה" : "טען קבצים מ-Drive"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              aria-label="סגור"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>

        <div className="p-5 overflow-y-auto space-y-2.5 flex-1">
          {!loadedOnce && !isLoading && (
            <div className="text-center py-10 space-y-3">
              <FolderOpen className="size-10 text-slate-300 mx-auto" />
              <p className="text-xs text-slate-600">
                לחץ על &quot;טען קבצים מ-Drive&quot; כדי לשלוף קבצי וידאו ותמונות מ-Google Drive
              </p>
            </div>
          )}

          {isLoading && (
            <div className="py-12 flex flex-col items-center gap-2 text-slate-500 text-xs">
              <Loader2 className="size-6 animate-spin text-amber-600" />
              <span>טוען קבצים מ-Google Drive...</span>
            </div>
          )}

          {loadedOnce && !isLoading && visibleEntries.length === 0 && (
            <div className="text-center py-10 text-xs text-slate-500">
              לא נמצאו קבצים תואמים בתיקייה. ניתן להעלות קובץ חדש ישירות מכפתור ההעלאה.
            </div>
          )}

          {visibleEntries.map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => {
                onSelect(entry);
                onClose();
              }}
              className="w-full rounded-xl border border-slate-200 hover:border-amber-500 bg-white hover:bg-amber-50/40 p-3 flex items-center justify-between gap-3 text-right transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                {entry.kind === "image" ? (
                  <img
                    src={entry.directImageUrl}
                    alt={entry.name}
                    referrerPolicy="no-referrer"
                    className="size-11 rounded-lg object-contain bg-slate-50 border border-slate-200 shrink-0"
                  />
                ) : (
                  <div className="size-11 rounded-lg bg-slate-900 text-amber-400 flex items-center justify-center shrink-0">
                    <Film className="size-5" />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">{entry.name}</p>
                  <p className="text-[11px] text-slate-500 font-mono truncate" dir="ltr">
                    {entry.kind === "video" ? "MP4 / Video" : "Image"} · ID: {entry.id}
                  </p>
                </div>
              </div>

              <span className="px-2.5 py-1 rounded-lg bg-slate-900 text-amber-400 text-[11px] font-bold shrink-0">
                בחר
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
