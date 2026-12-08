import {
  CheckCircle2,
  ExternalLink,
  Film,
  Image as ImageIcon,
  Layers,
  Loader2,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import type { ProductMetricsResult } from "@/lib/enrichment-metrics";
import type { Product } from "@/lib/sku";

interface RowStatusInfo {
  status: "idle" | "running" | "ready" | "saved" | "error";
  savedAt?: string;
}

interface EnrichmentProductTableProps {
  products: Product[];
  metricsMap: Map<string, ProductMetricsResult>;
  rowStates: Record<string, RowStatusInfo>;
  selectedSku: string;
  checkedSkus: Record<string, boolean>;
  onSelectSku: (sku: string) => void;
  onInspectRelatedSku: (relatedSku: string, baseSku: string) => void;
  onToggleCheck: (sku: string) => void;
  onRunAi: (sku: string) => void;
  onOpenSmartComplement: (product: Product) => void;
}

export function EnrichmentProductTable({
  products,
  metricsMap,
  rowStates,
  selectedSku,
  checkedSkus,
  onSelectSku,
  onInspectRelatedSku,
  onToggleCheck,
  onRunAi,
  onOpenSmartComplement,
}: EnrichmentProductTableProps) {
  const visibleRows = products.slice(0, 120);

  if (visibleRows.length === 0) {
    return (
      <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center text-sm font-bold text-slate-500">
        לא נמצאו מוצרים התואמים את הסינון הנוכחי.
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
      {/* Desktop Single-Row Smart Table */}
      <div className="hidden lg:block overflow-x-auto max-h-[68vh] overflow-y-auto">
        <table className="w-full text-right border-collapse text-xs">
          <thead className="sticky top-0 z-10 bg-[#0f172a] text-white border-b border-slate-800">
            <tr>
              <th className="py-2.5 px-3 w-10 text-center font-bold">בחר</th>
              <th className="py-2.5 px-3 min-w-[230px] font-black">מוצר בסיס (שם + מק&quot;ט)</th>
              <th className="py-2.5 px-3 min-w-[180px] font-black">מוצר חובה (שם + מק&quot;ט)</th>
              <th className="py-2.5 px-3 min-w-[200px] font-black">
                מוצרים משלימים (שמות + מק&quot;טים)
              </th>
              <th className="py-2.5 px-3 w-36 font-black">ידע (ציון)</th>
              <th className="py-2.5 px-3 min-w-[175px] font-black">מקורות (אימות)</th>
              <th className="py-2.5 px-3 w-44 font-black text-left">פעולות</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visibleRows.map((product) => {
              const m = metricsMap.get(product.sku);
              const st = rowStates[product.sku];
              const isSelected = selectedSku === product.sku;
              const isChecked = Boolean(checkedSkus[product.sku]);
              const score = m?.score ?? 0;

              return (
                <tr
                  key={product.sku}
                  onClick={() => onSelectSku(product.sku)}
                  className={`cursor-pointer transition-colors align-top ${
                    isSelected ? "bg-emerald-50/70" : "hover:bg-slate-50/90"
                  }`}
                >
                  {/* Checkbox */}
                  <td className="py-2.5 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => onToggleCheck(product.sku)}
                      aria-label={`סמן מק"ט ${product.sku}`}
                      className="size-4 accent-[#047857] cursor-pointer mt-1"
                    />
                  </td>

                  {/* Base Product */}
                  <td className="py-2.5 px-3 space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-mono font-black px-1.5 py-0.5 rounded bg-slate-100 text-[#0f172a] tabular-nums">
                        {product.sku}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {product.category} ·{" "}
                        {product.unitWeightKg ? `${product.unitWeightKg} ק״ג` : "0 ק״ג"}
                      </span>
                    </div>
                    <p className="font-bold text-[#0f172a] leading-snug line-clamp-2">
                      {product.name}
                    </p>
                    {m && m.gapLabels.length > 0 && (
                      <p className="text-[10px] text-rose-700 font-semibold">
                        חוסרים: {m.gapLabels.slice(0, 3).join(" · ")}
                        {m.gapLabels.length > 3 ? ` (+${m.gapLabels.length - 3})` : ""}
                      </p>
                    )}
                  </td>

                  {/* Required Products */}
                  <td className="py-2.5 px-3 space-y-1" onClick={(e) => e.stopPropagation()}>
                    {m && m.requiredRelationships.length > 0 ? (
                      m.requiredRelationships.map((rel) => (
                        <div key={rel.related_sku} className="space-y-0.5">
                          <button
                            type="button"
                            onClick={() => onInspectRelatedSku(rel.related_sku, product.sku)}
                            className="text-right font-bold text-rose-800 hover:underline cursor-pointer block leading-tight"
                            title={rel.relationship_reason}
                          >
                            <span className="font-mono text-[10px] ml-1">[{rel.related_sku}]</span>
                            {rel.related_name}
                          </button>
                          <p className="text-[10px] text-slate-500 line-clamp-1">
                            {rel.application_condition || rel.relationship_reason}
                          </p>
                        </div>
                      ))
                    ) : (
                      <span className="text-[11px] text-slate-400">אין מוצר חובה מוגדר</span>
                    )}
                  </td>

                  {/* Complementary Products */}
                  <td className="py-2.5 px-3 space-y-1" onClick={(e) => e.stopPropagation()}>
                    {m && m.complementaryRelationships.length > 0 ? (
                      m.complementaryRelationships.slice(0, 3).map((rel) => (
                        <div key={rel.related_sku} className="space-y-0.5">
                          <button
                            type="button"
                            onClick={() => onInspectRelatedSku(rel.related_sku, product.sku)}
                            className="text-right font-bold text-[#047857] hover:underline cursor-pointer block leading-tight"
                            title={rel.relationship_reason}
                          >
                            <span className="font-mono text-[10px] ml-1">[{rel.related_sku}]</span>
                            {rel.related_name}
                          </button>
                          <p className="text-[10px] text-slate-500 line-clamp-1">
                            {rel.relationship_reason}
                          </p>
                        </div>
                      ))
                    ) : (
                      <span className="text-[11px] text-amber-700 font-semibold">
                        חסרים משלימים מאומתים
                      </span>
                    )}
                    {m && m.unverifiedSkus.length > 0 && (
                      <p className="text-[10px] text-rose-700 font-bold flex items-center gap-1">
                        <ShieldAlert className="size-3 shrink-0" />
                        מק&quot;ט חסר אינדקס: {m.unverifiedSkus.join(", ")}
                      </p>
                    )}
                  </td>

                  {/* Knowledge Score */}
                  <td className="py-2.5 px-3 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <strong
                        className={`font-mono text-sm font-black tabular-nums ${
                          score >= 85
                            ? "text-[#047857]"
                            : score >= 50
                              ? "text-amber-700"
                              : "text-rose-700"
                        }`}
                      >
                        {score}%
                      </strong>
                      <span className="text-[10px] text-slate-500">
                        (
                        {m?.workflowStatus === "APPROVED"
                          ? "מאושר"
                          : m?.workflowStatus === "PENDING_APPROVAL"
                            ? "ממתין"
                            : "טיוטה"}
                        )
                      </span>
                    </div>
                    <div className="h-1.5 w-24 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full ${
                          score >= 85
                            ? "bg-[#047857]"
                            : score >= 50
                              ? "bg-[#f59e0b]"
                              : "bg-rose-500"
                        }`}
                        style={{ width: `${score}%` }}
                      />
                    </div>
                    <p className="text-[10px] text-slate-500 tabular-nums">
                      שלמות {m?.weighted.completenessScore ?? 0}% · מקור{" "}
                      {m?.weighted.sourceReliabilityScore ?? 0}%
                    </p>
                  </td>

                  {/* Sources & Verification */}
                  <td className="py-2.5 px-3 space-y-1" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-1.5">
                      {m?.verificationStatus === "VERIFIED" ? (
                        <span className="text-[11px] font-bold text-[#047857] inline-flex items-center gap-1">
                          <CheckCircle2 className="size-3" /> מאומת
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold text-amber-700">
                          {m?.verificationStatus === "NEEDS_REVIEW" ? "לבדיקה" : "לא מאומת"}
                        </span>
                      )}
                      {m?.mediaAndDocs.sourceDomain && (
                        <span className="text-[10px] font-mono text-slate-500">
                          · {m.mediaAndDocs.sourceDomain}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-[11px]">
                      <span
                        className={
                          m?.flags.hasImage ? "text-[#047857] font-semibold" : "text-slate-400"
                        }
                        title={m?.flags.hasImage ? "קיימת תמונה" : "חסרה תמונה"}
                      >
                        <ImageIcon className="size-3.5 inline ml-0.5" />
                        {m?.flags.hasImage ? "תמונה" : "אין"}
                      </span>
                      <span
                        className={
                          m?.flags.hasVideo ? "text-[#047857] font-semibold" : "text-slate-400"
                        }
                        title={m?.flags.hasVideo ? "קיים סרטון" : "חסר סרטון"}
                      >
                        <Film className="size-3.5 inline ml-0.5" />
                        {m?.flags.hasVideo ? "וידאו" : "אין"}
                      </span>
                      {m?.mediaAndDocs.technicalSheetUrl && (
                        <a
                          href={m.mediaAndDocs.technicalSheetUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#0f172a] hover:text-[#047857] font-bold inline-flex items-center gap-0.5"
                        >
                          <span>מפרט</span>
                          <ExternalLink className="size-3" />
                        </a>
                      )}
                    </div>

                    <p className="text-[10px] text-slate-400 tabular-nums">
                      {m?.mediaAndDocs.verifiedAt
                        ? `אומת ${new Date(m.mediaAndDocs.verifiedAt).toLocaleDateString("he-IL")}`
                        : st?.savedAt
                          ? `נשמר ${st.savedAt}`
                          : "טרם אומת"}
                    </p>
                  </td>

                  {/* Actions */}
                  <td
                    className="py-2.5 px-3 text-left space-y-1.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => onOpenSmartComplement(product)}
                      className="w-full min-h-[30px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0f172a] text-[11px] font-black inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Layers className="size-3 text-[#047857]" />
                      <span>הצג פתרון משלים</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onSelectSku(product.sku);
                        onRunAi(product.sku);
                      }}
                      disabled={st?.status === "running"}
                      className="w-full min-h-[30px] px-2.5 py-1 rounded-lg bg-[#0f172a] hover:bg-slate-800 disabled:opacity-50 text-white text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      {st?.status === "running" ? (
                        <Loader2 className="size-3 animate-spin text-[#f59e0b]" />
                      ) : (
                        <Sparkles className="size-3 text-[#f59e0b]" />
                      )}
                      <span>AI וחיפוש מקור</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile / Tablet Compact Cards */}
      <div className="lg:hidden divide-y divide-slate-100 max-h-[65vh] overflow-y-auto">
        {visibleRows.map((product) => {
          const m = metricsMap.get(product.sku);
          const st = rowStates[product.sku];
          const isSelected = selectedSku === product.sku;
          const score = m?.score ?? 0;

          return (
            <div
              key={product.sku}
              onClick={() => onSelectSku(product.sku)}
              className={`p-3.5 space-y-2 cursor-pointer ${
                isSelected ? "bg-emerald-50/70 border-r-4 border-[#047857]" : ""
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2 min-w-0">
                  <input
                    type="checkbox"
                    checked={Boolean(checkedSkus[product.sku])}
                    onChange={() => onToggleCheck(product.sku)}
                    onClick={(e) => e.stopPropagation()}
                    className="size-4 accent-[#047857] mt-1"
                    aria-label={`סמן מק"ט ${product.sku}`}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap text-xs">
                      <span className="font-mono font-black bg-slate-100 px-1.5 py-0.5 rounded">
                        {product.sku}
                      </span>
                      <span className="text-slate-500">{product.category}</span>
                      <strong className="font-mono tabular-nums text-[#047857]">{score}%</strong>
                    </div>
                    <p className="font-bold text-sm text-[#0f172a] mt-0.5">{product.name}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenSmartComplement(product);
                  }}
                  className="shrink-0 min-h-[32px] px-2.5 py-1 rounded-lg bg-slate-100 text-[#0f172a] text-[11px] font-bold"
                >
                  פתרון משלים
                </button>
              </div>

              {m?.requiredRelationships.length || m?.complementaryRelationships.length ? (
                <div className="text-[11px] text-slate-600 flex flex-wrap gap-x-3 gap-y-1">
                  {m.requiredRelationships.map((r) => (
                    <button
                      key={r.related_sku}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onInspectRelatedSku(r.related_sku, product.sku);
                      }}
                      className="text-rose-700 font-bold underline"
                    >
                      חובה: {r.related_name} ({r.related_sku})
                    </button>
                  ))}
                  {m.complementaryRelationships.slice(0, 2).map((r) => (
                    <button
                      key={r.related_sku}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onInspectRelatedSku(r.related_sku, product.sku);
                      }}
                      className="text-[#047857] font-bold underline"
                    >
                      משלים: {r.related_name} ({r.related_sku})
                    </button>
                  ))}
                </div>
              ) : null}

              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>
                  {m?.verificationStatus === "VERIFIED" ? "מאומת" : "לא מאומת"} ·{" "}
                  {m?.flags.hasImage ? "תמונה" : "ללא תמונה"} ·{" "}
                  {m?.flags.hasVideo ? "וידאו" : "ללא וידאו"}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRunAi(product.sku);
                  }}
                  disabled={st?.status === "running"}
                  className="px-2.5 py-1 rounded-lg bg-[#0f172a] text-white font-bold inline-flex items-center gap-1"
                >
                  <Sparkles className="size-3 text-[#f59e0b]" /> AI
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
