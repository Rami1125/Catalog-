import {
  AlertTriangle,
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
      {/* Desktop 8-Column Single-Row Audit Table */}
      <div className="hidden lg:block overflow-x-auto max-h-[68vh] overflow-y-auto">
        <table className="w-full text-right border-collapse text-xs">
          <thead className="sticky top-0 z-10 bg-[#0f172a] text-white border-b border-slate-800">
            <tr>
              <th className="py-2.5 px-2.5 w-10 text-center font-bold">בחר</th>
              <th className="py-2.5 px-2.5 min-w-[205px] font-black">1. מוצר בסיס</th>
              <th className="py-2.5 px-2.5 min-w-[175px] font-black">2. מוצרי חובה</th>
              <th className="py-2.5 px-2.5 min-w-[185px] font-black">3. מוצרים משלימים</th>
              <th className="py-2.5 px-2.5 w-36 font-black">4. ציון ידע</th>
              <th className="py-2.5 px-2.5 min-w-[155px] font-black">5. שדות חסרים</th>
              <th className="py-2.5 px-2.5 min-w-[140px] font-black">6. מקורות</th>
              <th className="py-2.5 px-2.5 min-w-[140px] font-black">7. סרטון ותמונה</th>
              <th className="py-2.5 px-2.5 min-w-[110px] font-black">8. תאריך אימות</th>
              <th className="py-2.5 px-2.5 w-36 font-black text-left">פעולות</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visibleRows.map((product) => {
              const m = metricsMap.get(product.sku);
              const st = rowStates[product.sku];
              const isSelected = selectedSku === product.sku;
              const isChecked = Boolean(checkedSkus[product.sku]);
              const score = m?.finalKnowledgeScore ?? m?.score ?? 0;

              const missingOrConflictFields = m
                ? Object.entries(m.fieldStatuses)
                    .filter(([, f]) => f.status === "MISSING" || f.status === "CONFLICT")
                    .map(([key, f]) => ({ key, ...f }))
                : [];
              const unverifiedFieldsCount = m
                ? Object.values(m.fieldStatuses).filter((f) => f.status === "UNVERIFIED").length
                : 0;

              return (
                <tr
                  key={product.sku}
                  onClick={() => onSelectSku(product.sku)}
                  className={`cursor-pointer transition-colors align-top ${
                    isSelected ? "bg-emerald-50/70" : "hover:bg-slate-50/90"
                  }`}
                >
                  {/* Checkbox */}
                  <td className="py-2.5 px-2.5 text-center" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => onToggleCheck(product.sku)}
                      aria-label={`סמן מק"ט ${product.sku}`}
                      className="size-4 accent-[#047857] cursor-pointer mt-1"
                    />
                  </td>

                  {/* 1. Base Product */}
                  <td className="py-2.5 px-2.5 space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-mono font-black px-1.5 py-0.5 rounded bg-slate-100 text-[#0f172a] tabular-nums">
                        {product.sku}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {product.category} ·{" "}
                        {m?.fiveTonLogistics.isValidWeight
                          ? `${m.fiveTonLogistics.weightKg} ק״ג`
                          : "ללא משקל"}
                      </span>
                    </div>
                    <p className="font-bold text-[#0f172a] leading-snug line-clamp-2">
                      {product.name}
                    </p>
                    {m?.fiveTonLogistics.isValidWeight && m.palletMaxUnits !== null ? (
                      <p className="text-[10px] text-slate-600 tabular-nums">
                        עד {m.palletMaxUnits} פלטה · מ-{m.firstCraneUnit} מנוף
                      </p>
                    ) : (
                      <p className="text-[10px] text-rose-700 font-semibold">
                        אין חישוב 5 טון (חסר משקל תקין)
                      </p>
                    )}
                  </td>

                  {/* 2. Required Products */}
                  <td className="py-2.5 px-2.5 space-y-1" onClick={(e) => e.stopPropagation()}>
                    {m && m.requiredProducts.length > 0 ? (
                      m.requiredProducts.map((rel) => (
                        <div key={rel.related_sku} className="space-y-0.5">
                          <div className="flex items-center gap-1 flex-wrap">
                            <button
                              type="button"
                              onClick={() => onInspectRelatedSku(rel.related_sku, product.sku)}
                              className="text-right font-bold text-rose-800 hover:underline cursor-pointer leading-tight"
                              title={rel.relationship_reason}
                            >
                              <span className="font-mono text-[10px] ml-1">
                                [{rel.related_sku}]
                              </span>
                              {rel.related_name}
                            </button>
                            <span
                              className={`text-[9px] px-1 py-0.5 rounded font-black ${
                                rel.verification_status === "VERIFIED"
                                  ? "bg-emerald-100 text-[#047857]"
                                  : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              {rel.verification_status === "VERIFIED" ? "VERIFIED" : "UNVERIFIED"}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-500 line-clamp-1">
                            {rel.application_condition || rel.relationship_reason}
                          </p>
                        </div>
                      ))
                    ) : (
                      <span className="text-[11px] text-slate-400">אין מוצר חובה מוגדר</span>
                    )}
                  </td>

                  {/* 3. Complementary Products */}
                  <td className="py-2.5 px-2.5 space-y-1" onClick={(e) => e.stopPropagation()}>
                    {m && m.complementaryProducts.length > 0 ? (
                      m.complementaryProducts.slice(0, 3).map((rel) => (
                        <div key={rel.related_sku} className="space-y-0.5">
                          <div className="flex items-center gap-1 flex-wrap">
                            <button
                              type="button"
                              onClick={() => onInspectRelatedSku(rel.related_sku, product.sku)}
                              className="text-right font-bold text-[#047857] hover:underline cursor-pointer leading-tight"
                              title={rel.relationship_reason}
                            >
                              <span className="font-mono text-[10px] ml-1">
                                [{rel.related_sku}]
                              </span>
                              {rel.related_name}
                            </button>
                            <span
                              className={`text-[9px] px-1 py-0.5 rounded font-black ${
                                rel.verification_status === "VERIFIED"
                                  ? "bg-emerald-100 text-[#047857]"
                                  : "bg-slate-100 text-slate-700"
                              }`}
                            >
                              {rel.verification_status === "VERIFIED" ? "VERIFIED" : "UNVERIFIED"}
                            </span>
                          </div>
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
                        מק&quot;ט לא בקטלוג: {m.unverifiedSkus.join(", ")}
                      </p>
                    )}
                  </td>

                  {/* 4. Knowledge Score */}
                  <td className="py-2.5 px-2.5 space-y-1">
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
                    <p className="text-[10px] text-slate-500 tabular-nums leading-tight">
                      מילון {m?.CATALOG_COMPLETENESS ?? 0}% · יצרן{" "}
                      <strong className="text-[#0f172a]">
                        {m?.MANUFACTURER_VERIFICATION ?? 0}%
                      </strong>{" "}
                      ({m?.verifiedFieldsCount ?? 0}/{m?.totalAuditFields ?? 16})
                    </p>
                  </td>

                  {/* 5. Missing / Conflict / Unverified Fields */}
                  <td className="py-2.5 px-2.5 space-y-1">
                    {m && m.conflicts.length > 0 && (
                      <p className="text-[10px] font-bold text-rose-700 flex items-start gap-1">
                        <AlertTriangle className="size-3 shrink-0 mt-0.5" />
                        <span className="line-clamp-2">סתירה: {m.conflicts[0]}</span>
                      </p>
                    )}
                    {missingOrConflictFields.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {missingOrConflictFields.slice(0, 3).map((f) => (
                          <span
                            key={f.key}
                            className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${
                              f.status === "CONFLICT"
                                ? "bg-rose-100 text-rose-800"
                                : "bg-amber-50 text-amber-800"
                            }`}
                          >
                            {f.label.replace(/^\d+\.\s*/, "")}
                          </span>
                        ))}
                        {missingOrConflictFields.length > 3 && (
                          <span className="text-[10px] text-slate-500">
                            +{missingOrConflictFields.length - 3}
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="text-[10px] text-[#047857] font-bold">אין שדות חסרים</span>
                    )}
                    {unverifiedFieldsCount > 0 && (
                      <p className="text-[10px] text-amber-700 font-semibold">
                        {unverifiedFieldsCount} שדות UNVERIFIED
                      </p>
                    )}
                  </td>

                  {/* 6. Sources */}
                  <td className="py-2.5 px-2.5 space-y-1" onClick={(e) => e.stopPropagation()}>
                    {m?.flags.hasOfficialManufacturerSource ? (
                      <span className="text-[11px] font-bold text-[#047857] inline-flex items-center gap-1">
                        <CheckCircle2 className="size-3" /> מקור יצרן רשמי
                      </span>
                    ) : m?.flags.hasManufacturerSource ? (
                      <span className="text-[11px] font-bold text-amber-700">
                        UNVERIFIED (לא רשמי)
                      </span>
                    ) : (
                      <span className="text-[11px] font-bold text-rose-700">חסר מקור רשמי</span>
                    )}

                    {m?.mediaAndDocs.sourceDomain && (
                      <p className="text-[10px] font-mono text-slate-500 truncate max-w-[130px]">
                        {m.mediaAndDocs.sourceDomain}
                      </p>
                    )}
                    {m?.mediaAndDocs.technicalSheetUrl && (
                      <a
                        href={m.mediaAndDocs.technicalSheetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] text-[#0f172a] hover:text-[#047857] font-bold inline-flex items-center gap-0.5"
                      >
                        <span>TDS יצרן</span>
                        <ExternalLink className="size-3" />
                      </a>
                    )}
                  </td>

                  {/* 7. Media (Image & Video Verification) */}
                  <td className="py-2.5 px-2.5 space-y-1">
                    <div
                      className={`text-[11px] flex items-center gap-1 font-semibold ${
                        m?.mediaVerification.image.status === "VERIFIED"
                          ? "text-[#047857]"
                          : m?.mediaVerification.image.status === "UNVERIFIED"
                            ? "text-amber-700"
                            : "text-slate-400"
                      }`}
                      title={m?.mediaVerification.image.reason}
                    >
                      <ImageIcon className="size-3.5 shrink-0" />
                      <span>
                        {m?.mediaVerification.image.status === "VERIFIED"
                          ? "תמונה מאומתת"
                          : m?.mediaVerification.image.status === "UNVERIFIED"
                            ? "תמונה UNVERIFIED"
                            : "חסרה תמונה"}
                      </span>
                    </div>

                    <div
                      className={`text-[11px] flex items-center gap-1 font-semibold ${
                        m?.mediaVerification.video.status === "VERIFIED"
                          ? "text-[#047857]"
                          : m?.mediaVerification.video.status === "UNVERIFIED"
                            ? "text-amber-700"
                            : "text-slate-400"
                      }`}
                      title={m?.mediaVerification.video.reason}
                    >
                      <Film className="size-3.5 shrink-0" />
                      <span>
                        {m?.mediaVerification.video.status === "VERIFIED"
                          ? "וידאו מאומת"
                          : m?.mediaVerification.video.status === "UNVERIFIED"
                            ? "וידאו UNVERIFIED"
                            : "חסר סרטון"}
                      </span>
                    </div>
                  </td>

                  {/* 8. Verification Date */}
                  <td className="py-2.5 px-2.5 space-y-1 text-[11px] tabular-nums">
                    {m?.mediaAndDocs.verifiedAt ? (
                      <span className="font-bold text-[#047857]">
                        {new Date(m.mediaAndDocs.verifiedAt).toLocaleDateString("he-IL")}
                      </span>
                    ) : (
                      <span className="text-slate-400">טרם אומת</span>
                    )}
                    {st?.savedAt && <p className="text-[10px] text-slate-500">נשמר {st.savedAt}</p>}
                  </td>

                  {/* Actions */}
                  <td
                    className="py-2.5 px-2.5 text-left space-y-1.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => onOpenSmartComplement(product)}
                      className="w-full min-h-[28px] px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0f172a] text-[11px] font-black inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Layers className="size-3 text-[#047857]" />
                      <span>פתרון משלים</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onSelectSku(product.sku);
                        onRunAi(product.sku);
                      }}
                      disabled={st?.status === "running"}
                      className="w-full min-h-[28px] px-2 py-1 rounded-lg bg-[#0f172a] hover:bg-slate-800 disabled:opacity-50 text-white text-[11px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      {st?.status === "running" ? (
                        <Loader2 className="size-3 animate-spin text-[#f59e0b]" />
                      ) : (
                        <Sparkles className="size-3 text-[#f59e0b]" />
                      )}
                      <span>AI ומקור</span>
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
          const score = m?.finalKnowledgeScore ?? m?.score ?? 0;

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

              {m?.requiredProducts.length || m?.complementaryProducts.length ? (
                <div className="text-[11px] text-slate-600 flex flex-wrap gap-x-3 gap-y-1">
                  {m.requiredProducts.map((r) => (
                    <button
                      key={r.related_sku}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onInspectRelatedSku(r.related_sku, product.sku);
                      }}
                      className="text-rose-700 font-bold underline"
                    >
                      חובה ({r.verification_status}): {r.related_name} ({r.related_sku})
                    </button>
                  ))}
                  {m.complementaryProducts.slice(0, 2).map((r) => (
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
                <span className="tabular-nums">
                  מילון {m?.CATALOG_COMPLETENESS ?? 0}% · יצרן {m?.MANUFACTURER_VERIFICATION ?? 0}%
                  ({m?.verifiedFieldsCount ?? 0}/16) · תמונה:{" "}
                  {m?.mediaVerification.image.status || "MISSING"} · וידאו:{" "}
                  {m?.mediaVerification.video.status || "MISSING"}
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
