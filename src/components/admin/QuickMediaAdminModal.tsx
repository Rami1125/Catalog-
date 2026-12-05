import { useState } from "react";
import { CheckCircle2, ImagePlus, Link2, RefreshCw, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { AdminAuthGate } from "@/components/admin/AdminAuthGate";
import { normalizeMediaUrl } from "@/lib/media-repo";

interface QuickMediaAdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultSku?: string;
  onSynced?: () => void;
}

const PRESET_MEDIA_CODES = [
  { code: "WELCOME_CARD", label: "WELCOME_CARD — כרטיס פתיחה ראשי", eventType: "WELCOME_CARD" },
  { code: "NOA_HERO_COMPOSITE", label: "NOA_HERO_COMPOSITE — באנר נועה", eventType: "פתיחה" },
  { code: "BRANCH_HAHARASH", label: "BRANCH_HAHARASH — סניף החרש 10", eventType: "מיקום" },
  { code: "BRANCH_HATALMID", label: "BRANCH_HATALMID — סניף התלמיד 6", eventType: "מיקום" },
  { code: "SUCCESS_ORDER", label: "SUCCESS_ORDER — אישור הזמנה", eventType: "הצלחה" },
  { code: "CUSTOM_SKU", label: "תמונת מוצר לפי מק״ט (SKU_...)", eventType: "מוצר" },
];

export function QuickMediaAdminModal({
  isOpen,
  onClose,
  defaultSku = "",
  onSynced,
}: QuickMediaAdminModalProps) {
  const [preset, setPreset] = useState(defaultSku ? "CUSTOM_SKU" : "WELCOME_CARD");
  const [skuInput, setSkuInput] = useState(defaultSku);
  const [directUrl, setDirectUrl] = useState("");
  const [lang, setLang] = useState<"he" | "ar">("he");
  const [triggers, setTriggers] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) return null;

  const selectedPreset = PRESET_MEDIA_CODES.find((p) => p.code === preset);
  const cleanSku = skuInput.trim();
  const resolvedMediaCode = preset === "CUSTOM_SKU" ? `SKU_${cleanSku}` : preset;
  const resolvedEventType = selectedPreset?.eventType || "מוצר";
  const previewUrl = normalizeMediaUrl(directUrl);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!directUrl.trim()) {
      toast.error("נא להזין קישור ישיר לתמונה");
      return;
    }
    if (preset === "CUSTOM_SKU" && !cleanSku) {
      toast.error("נא להזין מק״ט מוצר");
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch("/api/sheets-sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          action: "upsert_media",
          mediaCode: resolvedMediaCode,
          eventType: resolvedEventType,
          lang,
          linkedSku: preset === "CUSTOM_SKU" ? cleanSku : "",
          directUrl: directUrl.trim(),
          triggers: triggers.trim(),
          updatedBy: "מנהל דלפק",
        }),
      });

      if (res.status === 401) {
        toast.error("הגישה פגה או אינה מורשית. נא להתחבר מחדש.");
        return;
      }

      const data = (await res.json()) as { success?: boolean; syncedToSheet?: boolean };
      if (data.success) {
        toast.success("המדיה סונכרנה מול מאגר_מדיה ומילון_לוגיסט", {
          description: `קוד מדיה: ${resolvedMediaCode}`,
        });
        onSynced?.();
        onClose();
      } else {
        toast.error("שגיאה בסנכרון המדיה");
      }
    } catch (err) {
      toast.error("שגיאת תקשורת בעדכון המדיה");
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/65 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg bg-[#f8fafc] text-[#0f172a] rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-[#0f172a] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="size-9 rounded-xl bg-[#f59e0b] text-[#0f172a] flex items-center justify-center font-bold">
              <ImagePlus className="size-5" />
            </span>
            <div>
              <h3 className="text-base font-bold leading-tight">ניהול מדיה מהיר (אדמין)</h3>
              <p className="text-xs text-slate-300">סנכרון דו-כיווני מול מאגר_מדיה ומילון_לוגיסט</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
            aria-label="סגור"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="overflow-y-auto">
          <AdminAuthGate
            title="הרשאת עדכון מאגר המדיה"
            subtitle="נדרש קוד מנהל לשמירה ישירה לגיליון Google Sheets"
          >
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="media-preset" className="text-xs font-bold text-slate-700 block">
                  יעד מדיה / קמפיין
                </label>
                <select
                  id="media-preset"
                  value={preset}
                  onChange={(e) => setPreset(e.target.value)}
                  className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#f59e0b]"
                >
                  {PRESET_MEDIA_CODES.map((p) => (
                    <option key={p.code} value={p.code}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              {preset === "CUSTOM_SKU" && (
                <div className="space-y-1.5">
                  <label htmlFor="media-sku" className="text-xs font-bold text-slate-700 block">
                    מק״ט מוצר לקישור (יישמר כ-{resolvedMediaCode})
                  </label>
                  <input
                    id="media-sku"
                    type="text"
                    value={skuInput}
                    onChange={(e) => setSkuInput(e.target.value)}
                    placeholder="למשל: 10002 או 112260"
                    className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#f59e0b]"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="media-url"
                  className="text-xs font-bold text-slate-700 flex items-center gap-1.5"
                >
                  <Link2 className="size-3.5 text-slate-500" />
                  <span>קישור ישיר לתמונה (Google Drive / ibb.co / GitHub)</span>
                </label>
                <input
                  id="media-url"
                  type="url"
                  dir="ltr"
                  value={directUrl}
                  onChange={(e) => setDirectUrl(e.target.value)}
                  placeholder="https://drive.google.com/file/d/.../view"
                  className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#f59e0b]"
                />
                {previewUrl && (
                  <div className="mt-2 rounded-2xl border border-slate-200 bg-white p-2 flex items-center gap-3">
                    <img
                      src={previewUrl}
                      alt="תצוגה מקדימה"
                      referrerPolicy="no-referrer"
                      className="size-16 rounded-xl object-contain bg-slate-50 border border-slate-100 shrink-0"
                    />
                    <div className="min-w-0 flex-1 text-left" dir="ltr">
                      <p className="text-[11px] font-bold text-[#059669] flex items-center gap-1">
                        <CheckCircle2 className="size-3.5" />
                        <span>Normalized URL</span>
                      </p>
                      <p className="text-[10px] font-mono text-slate-500 truncate">{previewUrl}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="media-lang" className="text-xs font-bold text-slate-700 block">
                    שפת תצוגה
                  </label>
                  <select
                    id="media-lang"
                    value={lang}
                    onChange={(e) => setLang(e.target.value as "he" | "ar")}
                    className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900"
                  >
                    <option value="he">עברית (he)</option>
                    <option value="ar">ערבית (ar)</option>
                  </select>
                </div>

                <div className="sm:col-span-2 space-y-1.5">
                  <label
                    htmlFor="media-triggers"
                    className="text-xs font-bold text-slate-700 flex items-center gap-1.5"
                  >
                    <Sparkles className="size-3.5 text-amber-500" />
                    <span>מילות טריגר ונרדפות (עברית / ערבית)</span>
                  </label>
                  <input
                    id="media-triggers"
                    type="text"
                    value={triggers}
                    onChange={(e) => setTriggers(e.target.value)}
                    placeholder="מלט, צמנט, اسمنت, רמל..."
                    className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSaving}
                className="w-full min-h-[48px] rounded-2xl bg-[#047857] hover:bg-emerald-800 disabled:opacity-60 text-white font-bold text-sm px-5 py-3 flex items-center justify-center gap-2 cursor-pointer"
              >
                <RefreshCw className={`size-4 ${isSaving ? "animate-spin" : ""}`} />
                <span>{isSaving ? "שומר ומסנכרן גיליון..." : "שמור וסנכרן למאגר המדיה"}</span>
              </button>
            </form>
          </AdminAuthGate>
        </div>
      </div>
    </div>
  );
}
