import { CheckCircle2, GitCompare, History, Loader2, RotateCcw, XCircle } from "lucide-react";
import { useState } from "react";
import type { Product } from "@/lib/sku";
import type {
  EnrichmentHistoryEntry,
  EnrichmentSnapshot,
  ProductCloudEnrichmentDoc,
} from "@/types/enrichment";

interface ApprovalDiffAndHistoryPanelProps {
  product: Product;
  cloudDoc?: ProductCloudEnrichmentDoc;
  proposedSnapshot?: EnrichmentSnapshot | null;
  historyEntries: EnrichmentHistoryEntry[];
  onApproveProposal: (snapshot: EnrichmentSnapshot) => Promise<boolean>;
  onRejectProposal: (reason: string) => Promise<void>;
  onRollbackHistory: (entry: EnrichmentHistoryEntry) => Promise<void>;
}

export function ApprovalDiffAndHistoryPanel({
  product,
  cloudDoc,
  proposedSnapshot,
  historyEntries,
  onApproveProposal,
  onRejectProposal,
  onRollbackHistory,
}: ApprovalDiffAndHistoryPanelProps) {
  const [approving, setApproving] = useState(false);
  const [rollingBackId, setRollingBackId] = useState<string | null>(null);

  const productHistory = historyEntries.filter((h) => h.sku === product.sku).slice(0, 8);
  const workflowLabel =
    cloudDoc?.workflowStatus === "APPROVED"
      ? "מאושר ומסונכרן למילון_לוגיסט"
      : cloudDoc?.workflowStatus === "PENDING_APPROVAL"
        ? "ממתין לאישור מנהל"
        : cloudDoc?.workflowStatus === "REJECTED"
          ? "נדחה"
          : "טיוטה בעבודה";

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap border-b border-slate-100 pb-3">
        <div>
          <h4 className="text-xs sm:text-sm font-black text-[#0f172a] flex items-center gap-1.5">
            <GitCompare className="size-4 text-[#047857]" />
            <span>תהליך אישור אנושי, השוואת Diff והיסטוריית שחזור</span>
          </h4>
          <p className="text-[11px] text-slate-500 mt-0.5">
            סטטוס נוכחי: <strong className="text-[#0f172a]">{workflowLabel}</strong> · שום פלט אינו
            דורס את מילון_לוגיסט לפני אישור מפורש
          </p>
        </div>
      </div>

      {/* Pending Diff Preview if AI / External edit prepared a proposal */}
      {proposedSnapshot && (
        <div className="rounded-xl border border-amber-300 bg-amber-50/40 p-3.5 space-y-3 text-xs">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <strong className="text-[#0f172a]">
              הצעה ממתינה לאישור עבור מק&quot;ט {product.sku}
            </strong>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  setApproving(true);
                  await onApproveProposal(proposedSnapshot);
                  setApproving(false);
                }}
                disabled={approving}
                className="min-h-[34px] px-3.5 py-1 rounded-lg bg-[#047857] hover:bg-emerald-800 disabled:opacity-50 text-white font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                {approving ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="size-3.5" />
                )}
                <span>אשר ושמור למילון_לוגיסט</span>
              </button>
              <button
                type="button"
                onClick={() => void onRejectProposal("נדחה ידנית על ידי מנהל הדלפק")}
                className="min-h-[34px] px-3 py-1 rounded-lg bg-white border border-rose-300 hover:bg-rose-50 text-rose-700 font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <XCircle className="size-3.5" />
                <span>דחה</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-lg bg-white border border-slate-200 p-2.5 space-y-1">
              <span className="text-[10px] font-black text-slate-500 block">
                קיים כעת במילון_לוגיסט
              </span>
              <p className="text-[11px]">
                <strong>משקל:</strong> {product.unitWeightKg ?? 0} ק״ג · <strong>יצרן:</strong>{" "}
                {product.brand || "לא הוגדר"}
              </p>
              <p className="text-[11px] text-slate-600 line-clamp-3">
                {product.techSpec || product.slangKeywords || "אין מפרט טכני שמור"}
              </p>
            </div>

            <div className="rounded-lg bg-white border border-emerald-300 p-2.5 space-y-1">
              <span className="text-[10px] font-black text-[#047857] block">
                מוצע חדש (לאחר אימות)
              </span>
              <p className="text-[11px]">
                <strong>משקל:</strong> {proposedSnapshot.weightKg} ק״ג · <strong>יצרן:</strong>{" "}
                {proposedSnapshot.manufacturer || "לא זוהה"} · <strong>אימות:</strong>{" "}
                {proposedSnapshot.verificationStatus}
              </p>
              <p className="text-[11px] text-slate-800 line-clamp-3">
                {proposedSnapshot.enrichedText}
              </p>
              {proposedSnapshot.relationships.length > 0 && (
                <p className="text-[10px] text-[#047857] font-bold">
                  קשרים מוצעים ({proposedSnapshot.relationships.length}):{" "}
                  {proposedSnapshot.relationships
                    .map((r) => `${r.related_sku} (${r.relationship_type})`)
                    .join(", ")}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Rollback / Change History */}
      <div className="space-y-2">
        <h5 className="text-[11px] font-black text-slate-700 flex items-center gap-1.5">
          <History className="size-3.5 text-slate-500" />
          <span>היסטוריית שינויים ואפשרות שחזור (Rollback) — {productHistory.length} רשומות</span>
        </h5>

        {productHistory.length === 0 ? (
          <p className="text-[11px] text-slate-500">
            עדיין לא תועדו שינויים למק&quot;ט {product.sku}. כל אישור או שמירה תתועד כאן עם אפשרות
            שחזור לגרסה הקודמת.
          </p>
        ) : (
          <div className="space-y-1.5 max-h-52 overflow-y-auto">
            {productHistory.map((entry) => (
              <div
                key={entry.id}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 flex items-center justify-between gap-2 text-[11px]"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-bold text-[#0f172a]">
                      {entry.action === "approve"
                        ? "אושר ונשמר"
                        : entry.action === "rollback"
                          ? "שוחזר לגרסה קודמת"
                          : entry.action === "reject"
                            ? "נדחה"
                            : "טיוטה נשמרה"}
                    </span>
                    <span className="text-slate-500">
                      · {entry.actorName} · {new Date(entry.createdAt).toLocaleString("he-IL")}
                    </span>
                  </div>
                  {entry.note && <p className="text-slate-600 truncate">{entry.note}</p>}
                </div>

                <button
                  type="button"
                  disabled={rollingBackId === entry.id}
                  onClick={async () => {
                    setRollingBackId(entry.id);
                    await onRollbackHistory(entry);
                    setRollingBackId(null);
                  }}
                  className="shrink-0 min-h-[28px] px-2.5 py-1 rounded-md bg-white border border-slate-300 hover:bg-slate-100 text-[#0f172a] font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  {rollingBackId === entry.id ? (
                    <Loader2 className="size-3 animate-spin" />
                  ) : (
                    <RotateCcw className="size-3" />
                  )}
                  <span>שחזר קודם</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
