import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Layers,
  PlusCircle,
  ShieldCheck,
  X,
} from "lucide-react";
import type { SmartComplementSolution } from "@/lib/product-relationships";
import type { ProductRelationship, RelationshipType } from "@/types/enrichment";

interface SmartComplementModalProps {
  solution: SmartComplementSolution | null;
  onClose: () => void;
  onInspectRelatedSku: (relatedSku: string, baseSku: string) => void;
  onAdoptRelationship: (rel: ProductRelationship, asType: RelationshipType) => void;
}

export function SmartComplementModal({
  solution,
  onClose,
  onInspectRelatedSku,
  onAdoptRelationship,
}: SmartComplementModalProps) {
  if (!solution) return null;

  const renderRelList = (
    title: string,
    items: ProductRelationship[],
    tone: "required" | "complementary",
  ) => (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-black text-[#0f172a] flex items-center gap-1.5">
          {tone === "required" ? (
            <ShieldCheck className="size-4 text-rose-600" />
          ) : (
            <Layers className="size-4 text-[#047857]" />
          )}
          <span>
            {title} ({items.length})
          </span>
        </h4>
      </div>

      {items.length === 0 ? (
        <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-3">
          {tone === "required"
            ? "אין מוצר חובה מוגדר — פריימר/תוסף יישום אינו נדרש אוטומטית אלא אם מוגדר בתשתית."
            : "לא אותרו מוצרים משלימים נוספים בקטגוריה זו."}
        </p>
      ) : (
        <div className="space-y-2">
          {items.map((rel) => (
            <div
              key={`${rel.base_sku}-${rel.related_sku}`}
              className={`rounded-xl border p-3 space-y-1.5 ${
                tone === "required"
                  ? "bg-rose-50/40 border-rose-200"
                  : "bg-emerald-50/40 border-emerald-200"
              }`}
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-black px-2 py-0.5 rounded bg-[#0f172a] text-[#f59e0b] tabular-nums">
                    {rel.related_sku}
                  </span>
                  <strong className="text-xs sm:text-sm text-[#0f172a]">{rel.related_name}</strong>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      rel.verification_status === "VERIFIED"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {rel.verification_status === "VERIFIED" ? "מאומת יצרן" : "ממתין לאימות"} ·{" "}
                    {rel.confidence_score}%
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onAdoptRelationship(rel, tone === "required" ? "REQUIRED" : "COMPLEMENTARY");
                    }}
                    className="min-h-[30px] px-2.5 py-1 rounded-lg bg-[#047857] hover:bg-emerald-800 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <PlusCircle className="size-3" />
                    <span>אמץ קשר</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onInspectRelatedSku(rel.related_sku, solution.baseSku);
                      onClose();
                    }}
                    className="min-h-[30px] px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-[#0f172a] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>בדוק כרטיס מוצר</span>
                    <ArrowLeft className="size-3" />
                  </button>
                </div>
              </div>

              <p className="text-xs text-slate-700">
                <strong>סיבת ההתאמה:</strong> {rel.relationship_reason}
              </p>
              {rel.application_condition && (
                <p className="text-[11px] text-slate-600">
                  <strong>תנאי יישום:</strong> {rel.application_condition}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      dir="rtl"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden max-h-[88vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#0f172a] text-white px-5 py-3.5 flex items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold text-[#f59e0b] block">
              מנוע פתרון משלים חכם (מאינדקס מילון_לוגיסט בלבד)
            </span>
            <h3 className="text-sm sm:text-base font-black">
              {solution.baseName}{" "}
              <span className="font-mono text-xs text-slate-300">({solution.baseSku})</span>
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="size-8 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-200 cursor-pointer"
            aria-label="סגור"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {solution.noMatchMessage ? (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 flex items-center gap-2.5 text-sm font-bold text-amber-900">
              <AlertTriangle className="size-5 text-amber-600 shrink-0" />
              <span>{solution.noMatchMessage}</span>
            </div>
          ) : (
            <>
              {renderRelList("מוצרי חובה (REQUIRED)", solution.requiredProducts, "required")}
              {renderRelList(
                "מוצרים משלימים (COMPLEMENTARY)",
                solution.complementaryProducts,
                "complementary",
              )}
            </>
          )}

          {solution.unverifiedReferences.length > 0 && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-800 space-y-1">
              <strong className="flex items-center gap-1">
                <AlertTriangle className="size-3.5" /> מק״טים חסרים באינדקס מילון_לוגיסט (נחסמו
                להצגה):
              </strong>
              <p className="font-mono">{solution.unverifiedReferences.join(", ")}</p>
            </div>
          )}

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-[11px] text-slate-600 flex items-center gap-2">
            <CheckCircle2 className="size-4 text-[#047857] shrink-0" />
            <span>
              לחיצה על &quot;בדוק כרטיס מוצר&quot; תפתח את המוצר המשלים תוך שמירת סרגל חזרה למוצר
              הבסיס ({solution.baseSku}).
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
