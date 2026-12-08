import {
  AlertTriangle,
  Ban,
  BookOpen,
  Bot,
  Briefcase,
  CheckCircle2,
  ExternalLink,
  Film,
  Image as ImageIcon,
  Layers,
  Loader2,
  MapPin,
  Save,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Truck,
  Weight,
  Wrench,
} from "lucide-react";
import { useEffect, useState } from "react";
import { buildNoaAiPreviewData, computeProductMetrics } from "@/lib/enrichment-metrics";
import type { Product } from "@/lib/sku";
import type {
  CanonicalAuditFieldKey,
  CanonicalFieldAuditRecord,
  EnrichmentScoreComponentKey,
  EnrichmentWorkflowStatus,
  ProductCloudEnrichmentDoc,
  ProductRelationship,
  TargetedSearchFieldKey,
} from "@/types/enrichment";

interface NoaAiPreviewCardProps {
  product: Product;
  catalog: Product[];
  cloudDoc?: ProductCloudEnrichmentDoc;
  storedRelationships?: ProductRelationship[];
  searchingFieldKey?: string | null;
  onFindMissingSource?: (sku: string, targetField: TargetedSearchFieldKey) => Promise<void>;
  onSaveDirect: (payload: {
    sku: string;
    weightKg: number;
    enrichedText: string;
    complementarySkus: string[];
    imageUrl: string;
    videoUrl: string;
    manufacturer?: string;
    commercialAltName?: string;
    officialProductPageUrl?: string;
    technicalSheetUrl?: string;
    installationGuideUrl?: string;
    workflowStatus?: EnrichmentWorkflowStatus;
  }) => Promise<boolean>;
  onToggleNotApplicable?: (
    sku: string,
    key: EnrichmentScoreComponentKey | CanonicalAuditFieldKey,
    justification?: string,
  ) => void;
  onInspectRelatedSku: (relatedSku: string, baseSku: string) => void;
  onOpenSmartComplement?: (product: Product) => void;
}

function getCombinedEditableText(p: Product, cloudDoc?: ProductCloudEnrichmentDoc): string {
  if (cloudDoc?.enrichedText?.trim()) return cloudDoc.enrichedText.trim();
  const slang = (p.slangKeywords || "").trim();
  const tech = (p.techSpec || "").trim();
  if (slang && tech) return `${slang} | מידע טכני: ${tech}`;
  if (tech) return `| מידע טכני: ${tech}`;
  return slang;
}

function getAuditBadgeStyle(status: CanonicalFieldAuditRecord["status"]): string {
  switch (status) {
    case "VERIFIED":
      return "bg-emerald-500/20 text-emerald-300 border-emerald-500/40";
    case "UNVERIFIED":
      return "bg-amber-500/20 text-amber-200 border-amber-500/40";
    case "CONFLICT":
      return "bg-rose-500/25 text-rose-200 border-rose-500/40";
    case "NOT_APPLICABLE":
      return "bg-slate-700/70 text-slate-300 border-slate-600";
    default:
      return "bg-rose-950/60 text-rose-300 border-rose-700/50";
  }
}

export function NoaAiPreviewCard({
  product,
  catalog,
  cloudDoc,
  storedRelationships,
  searchingFieldKey,
  onFindMissingSource,
  onSaveDirect,
  onToggleNotApplicable,
  onInspectRelatedSku,
  onOpenSmartComplement,
}: NoaAiPreviewCardProps) {
  const metrics = computeProductMetrics(product, catalog, {
    ...(cloudDoc ? { cloudDoc } : {}),
    ...(storedRelationships ? { storedRelationships } : {}),
  });
  const noaPreview = buildNoaAiPreviewData(product, catalog, {
    ...(cloudDoc ? { cloudDoc } : {}),
    ...(storedRelationships ? { storedRelationships } : {}),
  });

  const [previewMode, setPreviewMode] = useState<"noa_chat" | "sales_rep">("noa_chat");
  const [weightKg, setWeightKg] = useState<number>(cloudDoc?.weightKg ?? product.unitWeightKg ?? 0);
  const [manufacturer, setManufacturer] = useState<string>(
    cloudDoc?.manufacturer ||
      (product.brand && !/סבן|saban/i.test(product.brand) ? product.brand : ""),
  );
  const [commercialAltName, setCommercialAltName] = useState<string>(
    cloudDoc?.commercialAltName || cloudDoc?.mediaAndDocs?.commercialAltName || "",
  );
  const [officialProductPageUrl, setOfficialProductPageUrl] = useState<string>(
    cloudDoc?.officialProductPageUrl ||
      cloudDoc?.mediaAndDocs?.officialProductPageUrl ||
      product.manufacturerUrl ||
      "",
  );
  const [technicalSheetUrl, setTechnicalSheetUrl] = useState<string>(
    cloudDoc?.mediaAndDocs.technicalSheetUrl || product.tdsUrl || "",
  );
  const [installationGuideUrl, setInstallationGuideUrl] = useState<string>(
    cloudDoc?.mediaAndDocs.installationGuideUrl || "",
  );
  const [imageUrl, setImageUrl] = useState<string>(
    cloudDoc?.mediaAndDocs.imageUrl || (product.hasRealImage && product.image ? product.image : ""),
  );
  const [videoUrl, setVideoUrl] = useState<string>(
    cloudDoc?.mediaAndDocs.videoUrl || product.videoUrl || product.mediaUrl || "",
  );
  const [enrichedText, setEnrichedText] = useState<string>(
    getCombinedEditableText(product, cloudDoc),
  );
  const [savingMode, setSavingMode] = useState<"draft" | "approve" | null>(null);
  const [pendingNaKey, setPendingNaKey] = useState<string | null>(null);
  const [pendingNaReason, setPendingNaReason] = useState<string>("");

  useEffect(() => {
    setWeightKg(cloudDoc?.weightKg ?? product.unitWeightKg ?? 0);
    setManufacturer(
      cloudDoc?.manufacturer ||
        (product.brand && !/סבן|saban/i.test(product.brand) ? product.brand : ""),
    );
    setCommercialAltName(
      cloudDoc?.commercialAltName || cloudDoc?.mediaAndDocs?.commercialAltName || "",
    );
    setOfficialProductPageUrl(
      cloudDoc?.officialProductPageUrl ||
        cloudDoc?.mediaAndDocs?.officialProductPageUrl ||
        product.manufacturerUrl ||
        "",
    );
    setTechnicalSheetUrl(cloudDoc?.mediaAndDocs.technicalSheetUrl || product.tdsUrl || "");
    setInstallationGuideUrl(cloudDoc?.mediaAndDocs.installationGuideUrl || "");
    setImageUrl(
      cloudDoc?.mediaAndDocs.imageUrl ||
        (product.hasRealImage && product.image ? product.image : ""),
    );
    setVideoUrl(cloudDoc?.mediaAndDocs.videoUrl || product.videoUrl || product.mediaUrl || "");
    setEnrichedText(getCombinedEditableText(product, cloudDoc));
    setPendingNaKey(null);
    setPendingNaReason("");
  }, [product, cloudDoc]);

  const handleSave = async (workflowStatus: EnrichmentWorkflowStatus) => {
    setSavingMode(workflowStatus === "APPROVED" ? "approve" : "draft");
    await onSaveDirect({
      sku: product.sku,
      weightKg,
      enrichedText,
      complementarySkus: metrics.verifiedComplementary.map((v) => v.sku),
      imageUrl,
      videoUrl,
      manufacturer,
      commercialAltName,
      officialProductPageUrl,
      technicalSheetUrl,
      installationGuideUrl,
      workflowStatus,
    });
    setSavingMode(null);
  };

  const handleConfirmNa = (key: EnrichmentScoreComponentKey | CanonicalAuditFieldKey) => {
    const clean = pendingNaReason.trim();
    if (clean.length < 5 || !onToggleNotApplicable) return;
    onToggleNotApplicable(product.sku, key, clean);
    setPendingNaKey(null);
    setPendingNaReason("");
  };

  const scoreTone =
    metrics.FINAL_KNOWLEDGE_SCORE >= 85
      ? "bg-[#047857] text-white"
      : metrics.FINAL_KNOWLEDGE_SCORE >= 50
        ? "bg-[#f59e0b] text-[#0f172a]"
        : "bg-rose-600 text-white";

  const catalogIdentifiedFields = metrics.auditFields.filter((f) => f.group === "catalog");
  const manufacturerVerifiedFields = metrics.auditFields.filter(
    (f) => f.group !== "catalog" && f.status === "VERIFIED",
  );
  const unverifiedOrMissingFields = metrics.auditFields.filter((f) => f.status !== "VERIFIED");

  const isFieldSearching = (key: TargetedSearchFieldKey) =>
    searchingFieldKey === `${product.sku}:${key}`;

  return (
    <div className="space-y-4">
      {/* Separated 3-Metric Knowledge & Verification Header */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <span className="text-[11px] font-bold text-slate-500 block">
              בקרת אמינות ואימות יצרן (הפרדת שלמות מילון_לוגיסט מאימות רשמי)
            </span>
            <h3 className="text-base font-black text-[#0f172a]">
              {product.name}{" "}
              <span className="font-mono text-xs text-slate-500">({product.sku})</span>
              {metrics.commercialAltName && (
                <span className="mr-2 px-2 py-0.5 rounded bg-slate-100 text-[11px] font-bold text-slate-700">
                  דגם משוער: {metrics.commercialAltName}
                </span>
              )}
            </h3>
            <div className="flex items-center gap-2 mt-1.5 text-[11px] tabular-nums flex-wrap">
              <span className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-800 font-bold">
                CATALOG_COMPLETENESS:{" "}
                <strong className="text-[#0f172a]">{metrics.CATALOG_COMPLETENESS}%</strong>
              </span>
              <span
                className={`px-2 py-0.5 rounded-lg font-bold border ${
                  metrics.MANUFACTURER_VERIFICATION >= 80
                    ? "bg-emerald-50 text-[#047857] border-emerald-200"
                    : "bg-amber-50 text-amber-800 border-amber-200"
                }`}
              >
                MANUFACTURER_VERIFICATION:{" "}
                <strong>
                  {metrics.MANUFACTURER_VERIFICATION}% ({metrics.verifiedFieldsCount}/
                  {metrics.totalAuditFields})
                </strong>
              </span>
              <span className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700 font-bold">
                קשרי מוצרים: <strong>{metrics.productRelationshipScore}%</strong>
              </span>
              <span
                className={`font-bold ${
                  metrics.verificationStatus === "VERIFIED" ? "text-[#047857]" : "text-amber-700"
                }`}
              >
                {metrics.verificationStatus === "VERIFIED"
                  ? "מאומת מקור יצרן רשמי"
                  : metrics.possibleManufacturer
                    ? `יצרן משוער: ${metrics.possibleManufacturer} (טרם אומת רשמית)`
                    : "UNVERIFIED — ממתין לאימות יצרן רשמי"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {onFindMissingSource && (
              <button
                type="button"
                onClick={() => void onFindMissingSource(product.sku, "all_missing")}
                disabled={Boolean(searchingFieldKey)}
                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#0f172a] hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                {isFieldSearching("all_missing") ? (
                  <Loader2 className="size-3.5 animate-spin text-[#f59e0b]" />
                ) : (
                  <Sparkles className="size-3.5 text-[#f59e0b]" />
                )}
                <span>חפש מקורות לשדות חסרים</span>
              </button>
            )}
            {onOpenSmartComplement && (
              <button
                type="button"
                onClick={() => onOpenSmartComplement(product)}
                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0f172a] text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Layers className="size-3.5 text-[#047857]" />
                <span>פתרון משלים</span>
              </button>
            )}
            <span className={`px-3 py-1.5 rounded-xl text-sm font-black tabular-nums ${scoreTone}`}>
              FINAL_KNOWLEDGE_SCORE: {metrics.FINAL_KNOWLEDGE_SCORE}%
            </span>
          </div>
        </div>

        {metrics.conflicts.length > 0 && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 p-2.5 text-[11px] text-rose-800 space-y-0.5">
            <strong className="font-black flex items-center gap-1">
              <AlertTriangle className="size-3.5 shrink-0" /> זוהו סתירות / בעיות תקינות (CONFLICT):
            </strong>
            {metrics.conflicts.map((c) => (
              <p key={c}>• {c}</p>
            ))}
          </div>
        )}

        {/* 16-Field Canonical Audit Matrix with Targeted "מצא מקור חסר" & Justified NOT_APPLICABLE */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="font-black text-[#0f172a]">
              ביקורת 16 שדות אמינות (אין העלאת ציון ללא מקור יצרן מאומת ותאריך בדיקה)
            </span>
            <span className="text-slate-500">
              סימון NOT_APPLICABLE מחייב הצדקה מקצועית ואינו מקצר את המכנה (16)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-[11px]">
            {metrics.auditFields.map((field) => {
              const isNa = field.status === "NOT_APPLICABLE";
              const isSearching = isFieldSearching(field.key);
              const isPromptingNa = pendingNaKey === field.key;
              return (
                <div
                  key={field.key}
                  className={`rounded-xl border p-2.5 flex flex-col justify-between gap-1.5 ${
                    isNa
                      ? "bg-slate-50 border-slate-200 text-slate-600"
                      : field.status === "CONFLICT"
                        ? "bg-rose-50 border-rose-300 text-rose-950"
                        : field.status === "VERIFIED"
                          ? "bg-emerald-50/70 border-emerald-200 text-emerald-950"
                          : field.status === "UNVERIFIED"
                            ? "bg-amber-50/70 border-amber-200 text-amber-950"
                            : "bg-rose-50/50 border-rose-200 text-rose-950"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-black truncate" title={field.label}>
                        {field.label}
                      </span>
                      <span className="font-mono font-black text-[9px] px-1.5 py-0.5 rounded bg-white/80 border border-black/10 shrink-0">
                        {field.status}
                      </span>
                    </div>
                    <p
                      className="text-[10px] font-bold truncate"
                      title={field.value || field.possibleCandidate || field.reason}
                    >
                      {field.value
                        ? field.value
                        : field.possibleCandidate
                          ? `מועמד לא מאומת: ${field.possibleCandidate}`
                          : "— חסר ערך מאומת"}
                    </p>
                    <p className="text-[10px] opacity-80 line-clamp-2" title={field.reason}>
                      {field.reason}
                    </p>
                    <div className="text-[9px] opacity-75 flex items-center justify-between gap-1 pt-0.5">
                      <span className="truncate">מקור: {field.source}</span>
                      <span className="shrink-0 tabular-nums">
                        {field.checkedAt.includes("T")
                          ? new Date(field.checkedAt).toLocaleDateString("he-IL")
                          : field.checkedAt}
                      </span>
                    </div>
                    {field.sourceUrl && (
                      <a
                        href={field.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[9px] font-bold text-[#047857] hover:underline inline-flex items-center gap-0.5 truncate max-w-full"
                      >
                        <ExternalLink className="size-2.5 shrink-0" />
                        <span className="truncate">{field.sourceUrl}</span>
                      </a>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-black/5">
                    {field.searchable &&
                      field.status !== "VERIFIED" &&
                      field.status !== "NOT_APPLICABLE" &&
                      onFindMissingSource && (
                        <button
                          type="button"
                          onClick={() => void onFindMissingSource(product.sku, field.key)}
                          disabled={Boolean(searchingFieldKey)}
                          className="px-2 py-0.5 rounded bg-[#0f172a] hover:bg-slate-800 disabled:opacity-50 text-white text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          {isSearching ? (
                            <Loader2 className="size-2.5 animate-spin text-[#f59e0b]" />
                          ) : (
                            <Search className="size-2.5 text-[#f59e0b]" />
                          )}
                          <span>מצא מקור חסר</span>
                        </button>
                      )}

                    {onToggleNotApplicable && !isNa && (
                      <button
                        type="button"
                        onClick={() => {
                          setPendingNaKey(isPromptingNa ? null : field.key);
                          setPendingNaReason("");
                        }}
                        className="text-[10px] font-bold underline opacity-75 hover:opacity-100 cursor-pointer"
                      >
                        לא רלוונטי
                      </button>
                    )}

                    {onToggleNotApplicable && isNa && (
                      <button
                        type="button"
                        onClick={() => onToggleNotApplicable(product.sku, field.key)}
                        className="text-[10px] font-bold underline text-[#047857] cursor-pointer"
                      >
                        החזר לפעיל
                      </button>
                    )}
                  </div>

                  {isPromptingNa && (
                    <div className="space-y-1 pt-1">
                      <input
                        type="text"
                        value={pendingNaReason}
                        onChange={(e) => setPendingNaReason(e.target.value)}
                        placeholder="הצדקה מקצועית (לפחות 5 תווים)..."
                        className="w-full h-7 px-2 rounded border border-slate-300 bg-white text-[10px]"
                      />
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={pendingNaReason.trim().length < 5}
                          onClick={() => handleConfirmNa(field.key)}
                          className="px-2 py-0.5 rounded bg-[#047857] disabled:opacity-40 text-white text-[10px] font-bold cursor-pointer"
                        >
                          אשר הצדקה
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingNaKey(null)}
                          className="px-2 py-0.5 rounded bg-slate-200 text-slate-700 text-[10px] font-bold cursor-pointer"
                        >
                          ביטול
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Preview Switcher: Noa AI Truth-Aware Card vs Sales Engine Card */}
      <div className="rounded-2xl bg-[#0f172a] text-white border border-slate-800 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="size-8 rounded-lg bg-[#f59e0b] text-[#0f172a] flex items-center justify-center">
              {previewMode === "noa_chat" ? (
                <Bot className="size-4" />
              ) : (
                <Briefcase className="size-4" />
              )}
            </span>
            <div>
              <h4 className="text-xs font-black">
                {previewMode === "noa_chat"
                  ? "תצוגת נועה AI — הפרדה מלאה בין מידע מאומת ללא מאומת"
                  : "מנוע ידע מכירתי לנציג דלפק (ללא מחירים)"}
              </h4>
              <p className="text-[11px] text-slate-400">
                מידע מילון_לוגיסט · מידע מאומת יצרן · פערים · מוצרים נדרשים ומשלימים · מדיה
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <div className="inline-flex rounded-lg bg-slate-800 p-0.5 border border-slate-700 text-[11px]">
              <button
                type="button"
                onClick={() => setPreviewMode("noa_chat")}
                className={`px-2.5 py-1 rounded-md font-bold cursor-pointer ${
                  previewMode === "noa_chat" ? "bg-[#f59e0b] text-[#0f172a]" : "text-slate-300"
                }`}
              >
                תצוגת נועה
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode("sales_rep")}
                className={`px-2.5 py-1 rounded-md font-bold cursor-pointer ${
                  previewMode === "sales_rep" ? "bg-[#047857] text-white" : "text-slate-300"
                }`}
              >
                כרטיס מכירתי לנציג
              </button>
            </div>
          </div>
        </div>

        {previewMode === "noa_chat" ? (
          <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3.5 space-y-3 text-xs">
            {/* 1. Identified from Catalog */}
            <div className="rounded-xl bg-slate-800/70 border border-slate-700 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-black text-[#f59e0b]">
                  1. מידע מזוהה מהמילון (מילון_לוגיסט)
                </span>
                <span className="text-[10px] text-slate-400 tabular-nums">
                  שלמות מילון: {metrics.CATALOG_COMPLETENESS}%
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                {catalogIdentifiedFields.map((f) => (
                  <div key={f.key} className="rounded-lg bg-slate-900/80 px-2.5 py-1.5">
                    <span className="text-[10px] text-slate-400 block">
                      {f.label.replace(/^\d+\.\s*/, "")}
                    </span>
                    <strong className="text-slate-100">{f.value || "חסר"}</strong>
                  </div>
                ))}
                <div className="rounded-lg bg-slate-900/80 px-2.5 py-1.5">
                  <span className="text-[10px] text-slate-400 flex items-center gap-1">
                    <MapPin className="size-3 text-[#f59e0b]" /> סניף איסוף
                  </span>
                  <strong className="text-slate-100">{noaPreview.branchLabel}</strong>
                </div>
              </div>
              <div className="rounded-lg bg-amber-500/10 border border-amber-500/30 p-2 text-[11px] text-amber-200 flex items-start gap-2">
                <Truck className="size-4 text-[#f59e0b] shrink-0 mt-0.5" />
                <span>{noaPreview.fiveTonRule}</span>
              </div>
            </div>

            {/* 2. Verified Manufacturer Info vs 3. Unverified / Missing Info */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <div className="rounded-xl bg-emerald-950/35 border border-emerald-500/30 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-black text-emerald-300 flex items-center gap-1">
                    <ShieldCheck className="size-3.5" />
                    2. מידע מאומת מהיצרן ({manufacturerVerifiedFields.length})
                  </span>
                  <span className="text-[10px] text-emerald-200/80 tabular-nums">
                    {metrics.verifiedFieldsCount}/{metrics.totalAuditFields} שדות מאומתים
                  </span>
                </div>
                {manufacturerVerifiedFields.length > 0 ? (
                  <div className="space-y-1.5 text-[11px]">
                    {manufacturerVerifiedFields.map((f) => (
                      <div
                        key={f.key}
                        className="rounded-lg bg-slate-900/80 border border-emerald-500/20 p-2 space-y-0.5"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <strong className="text-emerald-200">
                            {f.label.replace(/^\d+\.\s*/, "")}
                          </strong>
                          <span className="text-[10px] text-emerald-300/80">{f.source}</span>
                        </div>
                        <p className="text-slate-100">{f.value}</p>
                        {f.sourceUrl && (
                          <a
                            href={f.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] text-emerald-300 hover:underline inline-flex items-center gap-1"
                          >
                            <ExternalLink className="size-2.5" /> מקור יצרן רשמי
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-lg bg-slate-900/70 p-2.5 text-[11px] text-slate-300">
                    טרם אומתו נתוני יצרן רשמיים למוצר זה. טקסט חופשי או קישורי משווקים אינם מוצגים
                    כמידע יצרן מאומת.
                  </div>
                )}
              </div>

              <div className="rounded-xl bg-amber-950/30 border border-amber-500/30 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-black text-amber-300 flex items-center gap-1">
                    <ShieldAlert className="size-3.5" />
                    3. מידע שטרם אומת / חסר ({unverifiedOrMissingFields.length})
                  </span>
                </div>
                <div className="space-y-1.5 max-h-60 overflow-y-auto pr-0.5 text-[11px]">
                  {unverifiedOrMissingFields.map((f) => (
                    <div
                      key={f.key}
                      className="rounded-lg bg-slate-900/80 border border-slate-700 p-2 flex items-start justify-between gap-2"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <strong className="text-slate-100">
                            {f.label.replace(/^\d+\.\s*/, "")}
                          </strong>
                          <span
                            className={`text-[9px] px-1.5 py-0.5 rounded border font-black ${getAuditBadgeStyle(f.status)}`}
                          >
                            {f.status}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-300">{f.reason}</p>
                        {f.possibleCandidate && (
                          <p className="text-[10px] text-amber-300/90 truncate">
                            רמז לא מאומת: {f.possibleCandidate}
                          </p>
                        )}
                      </div>
                      {f.searchable && f.status !== "NOT_APPLICABLE" && onFindMissingSource && (
                        <button
                          type="button"
                          onClick={() => void onFindMissingSource(product.sku, f.key)}
                          disabled={Boolean(searchingFieldKey)}
                          className="shrink-0 px-2 py-1 rounded bg-[#f59e0b] hover:bg-amber-400 disabled:opacity-50 text-[#0f172a] text-[10px] font-black inline-flex items-center gap-1 cursor-pointer"
                        >
                          {isFieldSearching(f.key) ? (
                            <Loader2 className="size-2.5 animate-spin" />
                          ) : (
                            <Search className="size-2.5" />
                          )}
                          <span>מצא מקור חסר</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 4. Separate Required vs Complementary Products */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="rounded-xl bg-rose-950/35 border border-rose-500/30 p-3 space-y-1.5">
                <span className="text-[11px] font-black text-rose-300 block">
                  4א. מוצרים נדרשים (REQUIRED)
                </span>
                {metrics.requiredRelationships.length > 0 ? (
                  <div className="space-y-1.5">
                    {metrics.requiredRelationships.map((rel) => (
                      <div
                        key={`req-${rel.related_sku}`}
                        className="rounded-lg bg-slate-900/80 p-2 flex items-center justify-between gap-2"
                      >
                        <button
                          type="button"
                          onClick={() => onInspectRelatedSku(rel.related_sku, product.sku)}
                          className="text-right font-bold text-rose-200 hover:underline cursor-pointer text-[11px]"
                        >
                          [{rel.related_sku}] {rel.related_name}
                        </button>
                        <span
                          className={`text-[9px] px-1.5 py-0.5 rounded font-black shrink-0 ${
                            rel.verification_status === "VERIFIED"
                              ? "bg-emerald-500/20 text-emerald-300"
                              : "bg-amber-500/20 text-amber-200"
                          }`}
                        >
                          {rel.verification_status}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400">
                    אין מוצר חובה מאומת ממקור יצרן עבור מק״ט זה.
                  </p>
                )}
              </div>

              <div className="rounded-xl bg-emerald-950/30 border border-emerald-500/30 p-3 space-y-1.5">
                <span className="text-[11px] font-black text-emerald-300 block">
                  4ב. מוצרים משלימים (COMPLEMENTARY)
                </span>
                {metrics.complementaryRelationships.length > 0 ? (
                  <div className="space-y-1.5">
                    {metrics.complementaryRelationships.map((rel) => (
                      <div
                        key={`comp-${rel.related_sku}`}
                        className="rounded-lg bg-slate-900/80 p-2 flex items-center justify-between gap-2"
                      >
                        <button
                          type="button"
                          onClick={() => onInspectRelatedSku(rel.related_sku, product.sku)}
                          className="text-right font-bold text-emerald-200 hover:underline cursor-pointer text-[11px]"
                        >
                          [{rel.related_sku}] {rel.related_name}
                        </button>
                        <span
                          className={`text-[9px] px-1.5 py-0.5 rounded font-black shrink-0 ${
                            rel.verification_status === "VERIFIED"
                              ? "bg-emerald-500/20 text-emerald-300"
                              : "bg-amber-500/20 text-amber-200"
                          }`}
                        >
                          {rel.verification_status}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400">
                    טרם שויכו מוצרים משלימים מאומתים מתוך מילון_לוגיסט.
                  </p>
                )}
              </div>
            </div>

            {/* 5. Matched Product Image & Video Verification */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl bg-slate-800/70 border border-slate-700 p-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  {metrics.mediaVerification.image.url ? (
                    <img
                      src={metrics.mediaVerification.image.url}
                      alt={product.name}
                      className="size-12 rounded-lg object-cover bg-white shrink-0 border border-slate-600"
                    />
                  ) : (
                    <div className="size-12 rounded-lg bg-slate-900 flex items-center justify-center shrink-0">
                      <ImageIcon className="size-5 text-slate-500" />
                    </div>
                  )}
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="font-black text-[11px]">תמונת מוצר</span>
                      <span
                        className={`text-[9px] px-1.5 py-0.5 rounded font-black ${
                          metrics.mediaVerification.image.status === "VERIFIED"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : metrics.mediaVerification.image.status === "UNVERIFIED"
                              ? "bg-amber-500/20 text-amber-200"
                              : "bg-slate-700 text-slate-300"
                        }`}
                      >
                        {metrics.mediaVerification.image.status}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-300 line-clamp-2">
                      {metrics.mediaVerification.image.reason}
                    </p>
                  </div>
                </div>
                {metrics.mediaVerification.image.status !== "VERIFIED" && onFindMissingSource && (
                  <button
                    type="button"
                    onClick={() => void onFindMissingSource(product.sku, "product_image")}
                    disabled={Boolean(searchingFieldKey)}
                    className="shrink-0 px-2 py-1 rounded bg-slate-700 hover:bg-slate-600 text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    {isFieldSearching("product_image") ? (
                      <Loader2 className="size-2.5 animate-spin text-[#f59e0b]" />
                    ) : (
                      <Search className="size-2.5 text-[#f59e0b]" />
                    )}
                    <span>מצא מקור חסר</span>
                  </button>
                )}
              </div>

              <div className="rounded-xl bg-slate-800/70 border border-slate-700 p-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="size-12 rounded-lg bg-slate-900 flex items-center justify-center shrink-0">
                    <Film className="size-5 text-[#f59e0b]" />
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="font-black text-[11px]">סרטון הדרכה</span>
                      <span
                        className={`text-[9px] px-1.5 py-0.5 rounded font-black ${
                          metrics.mediaVerification.video.status === "VERIFIED"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : metrics.mediaVerification.video.status === "UNVERIFIED"
                              ? "bg-amber-500/20 text-amber-200"
                              : "bg-slate-700 text-slate-300"
                        }`}
                      >
                        {metrics.mediaVerification.video.status}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-300 line-clamp-2">
                      {metrics.mediaVerification.video.reason}
                    </p>
                    {metrics.mediaVerification.video.url && (
                      <a
                        href={metrics.mediaVerification.video.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[10px] text-[#f59e0b] hover:underline inline-flex items-center gap-1"
                      >
                        <ExternalLink className="size-2.5" /> פתח סרטון לבדיקה
                      </a>
                    )}
                  </div>
                </div>
                {metrics.mediaVerification.video.status !== "VERIFIED" && onFindMissingSource && (
                  <button
                    type="button"
                    onClick={() => void onFindMissingSource(product.sku, "instructional_video")}
                    disabled={Boolean(searchingFieldKey)}
                    className="shrink-0 px-2 py-1 rounded bg-slate-700 hover:bg-slate-600 text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    {isFieldSearching("instructional_video") ? (
                      <Loader2 className="size-2.5 animate-spin text-[#f59e0b]" />
                    ) : (
                      <Search className="size-2.5 text-[#f59e0b]" />
                    )}
                    <span>מצא מקור חסר</span>
                  </button>
                )}
              </div>
            </div>

            {noaPreview.arabicTerms.length > 0 && (
              <p className="text-[11px] text-slate-400">
                מילות חיפוש בערבית (מהמילון): {noaPreview.arabicTerms.join(" · ")}
              </p>
            )}
          </div>
        ) : (
          <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3.5 space-y-2.5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="rounded-lg bg-slate-800/70 p-2.5 space-y-1">
                <span className="text-[10px] font-bold text-[#f59e0b] block">מה המוצר עושה</span>
                <p className="text-slate-100 leading-relaxed">
                  {noaPreview.salesEngine.whatItDoes}
                </p>
              </div>
              <div className="rounded-lg bg-slate-800/70 p-2.5 space-y-1">
                <span className="text-[10px] font-bold text-emerald-400 block">למי הוא מתאים</span>
                <p className="text-slate-100 leading-relaxed">
                  {noaPreview.salesEngine.targetCustomer}
                </p>
              </div>
            </div>

            <div className="rounded-lg bg-slate-800/70 p-2.5 space-y-1">
              <span className="text-[10px] font-bold text-slate-300 block">
                שאלות לנציג לפני המלצה:
              </span>
              <ul className="list-disc list-inside space-y-0.5 text-[11px] text-slate-200">
                {noaPreview.salesEngine.questionsToAsk.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
              <div className="rounded-lg bg-rose-950/50 border border-rose-500/30 p-2.5 space-y-1">
                <span className="font-bold text-rose-300 flex items-center gap-1">
                  <Ban className="size-3.5" /> מתי אסור להשתמש
                </span>
                {noaPreview.salesEngine.contraindications.map((c) => (
                  <p key={c} className="text-rose-100">
                    • {c}
                  </p>
                ))}
              </div>
              <div className="rounded-lg bg-amber-950/40 border border-amber-500/30 p-2.5 space-y-1">
                <span className="font-bold text-amber-300 flex items-center gap-1">
                  <AlertTriangle className="size-3.5" /> טעויות נפוצות בשטח
                </span>
                {noaPreview.salesEngine.commonMistakes.map((m) => (
                  <p key={m} className="text-amber-100">
                    • {m}
                  </p>
                ))}
              </div>
            </div>

            <div className="rounded-lg bg-emerald-950/50 border border-emerald-500/30 p-2.5 space-y-1 text-[11px]">
              <span className="font-bold text-emerald-300 flex items-center gap-1">
                <BookOpen className="size-3.5" /> ניסוח פתרון שלם ללקוח (ללא מחירים)
              </span>
              <p className="text-emerald-50 leading-relaxed">
                {noaPreview.salesEngine.solutionPitch}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Inline Quick Editor & Controlled Save / Approve Workflow */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h4 className="text-xs font-black text-[#0f172a]">
            עריכת נתונים, מקורות אימות ואישור לשמירה ב-מילון_לוגיסט
          </h4>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => void handleSave("PENDING_APPROVAL")}
              disabled={savingMode !== null || !enrichedText.trim()}
              className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-[#0f172a] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {savingMode === "draft" ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Save className="size-3.5" />
              )}
              <span>שמור טיוטה לענן</span>
            </button>
            <button
              type="button"
              onClick={() => void handleSave("APPROVED")}
              disabled={savingMode !== null || !enrichedText.trim()}
              className="min-h-[36px] px-4 py-1.5 rounded-xl bg-[#047857] hover:bg-emerald-800 disabled:opacity-50 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              {savingMode === "approve" ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="size-3.5" />
              )}
              <span>אשר ושמור למילון_לוגיסט</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
          <div>
            <label
              htmlFor="direct-manufacturer"
              className="text-[11px] font-bold text-slate-600 block mb-1"
            >
              יצרן מאומת
            </label>
            <input
              id="direct-manufacturer"
              type="text"
              value={manufacturer}
              onChange={(e) => setManufacturer(e.target.value)}
              placeholder="Sika / תרמוקיר / כרמית..."
              className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs font-bold"
            />
          </div>
          <div>
            <label
              htmlFor="direct-alt-name"
              className="text-[11px] font-bold text-slate-600 block mb-1"
            >
              שם מסחרי חלופי / קוד דגם
            </label>
            <input
              id="direct-alt-name"
              type="text"
              value={commercialAltName}
              onChange={(e) => setCommercialAltName(e.target.value)}
              placeholder="לדוגמה: PL130 / SK-107..."
              className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs font-bold"
            />
          </div>
          <div>
            <label
              htmlFor="direct-weight-kg"
              className="text-[11px] font-bold text-slate-600 block mb-1"
            >
              משקל יח׳ (ק״ג)
            </label>
            <input
              id="direct-weight-kg"
              type="number"
              step="0.1"
              min="0"
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value) || 0)}
              className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs font-bold tabular-nums"
            />
          </div>
          <div>
            <label
              htmlFor="direct-official-page"
              className="text-[11px] font-bold text-slate-600 block mb-1"
            >
              דף מוצר רשמי (אתר יצרן)
            </label>
            <input
              id="direct-official-page"
              type="url"
              dir="ltr"
              value={officialProductPageUrl}
              onChange={(e) => setOfficialProductPageUrl(e.target.value)}
              placeholder="https://manufacturer.co.il/..."
              className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
          <div>
            <label
              htmlFor="direct-tds-url"
              className="text-[11px] font-bold text-slate-600 block mb-1 flex items-center justify-between"
            >
              <span>מפרט טכני PDF (TDS)</span>
              {technicalSheetUrl && (
                <a
                  href={technicalSheetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#047857] inline-flex items-center gap-0.5 hover:underline"
                >
                  פתח <ExternalLink className="size-2.5" />
                </a>
              )}
            </label>
            <input
              id="direct-tds-url"
              type="url"
              dir="ltr"
              value={technicalSheetUrl}
              onChange={(e) => setTechnicalSheetUrl(e.target.value)}
              placeholder="https://.../tds.pdf"
              className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs"
            />
          </div>
          <div>
            <label
              htmlFor="direct-guide-url"
              className="text-[11px] font-bold text-slate-600 block mb-1"
            >
              installationGuideUrl (הוראות יישום)
            </label>
            <input
              id="direct-guide-url"
              type="url"
              dir="ltr"
              value={installationGuideUrl}
              onChange={(e) => setInstallationGuideUrl(e.target.value)}
              placeholder="https://..."
              className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs"
            />
          </div>
          <div>
            <label
              htmlFor="direct-image-url"
              className="text-[11px] font-bold text-slate-600 block mb-1"
            >
              imageUrl (תמונת יצרן)
            </label>
            <input
              id="direct-image-url"
              type="url"
              dir="ltr"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://..."
              className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs"
            />
          </div>
          <div>
            <label
              htmlFor="direct-video-url"
              className="text-[11px] font-bold text-slate-600 block mb-1"
            >
              videoUrl (סרטון הדרכה)
            </label>
            <input
              id="direct-video-url"
              type="url"
              dir="ltr"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://..."
              className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="direct-enriched-text"
            className="text-[11px] font-bold text-slate-600 block mb-1"
          >
            סלנג ומילות מפתח לנרמול AI + מידע טכני (עמודה E)
          </label>
          <textarea
            id="direct-enriched-text"
            rows={4}
            value={enrichedText}
            onChange={(e) => setEnrichedText(e.target.value)}
            placeholder="סלנג עברית וערבית | מידע טכני: תקן, כיסוי, יישום, משלימים [שם | מק״ט: XXXX]..."
            className="w-full rounded-xl border border-slate-200 p-2.5 text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#047857]"
          />
        </div>

        {metrics.isEnrichedSuccess && (
          <p className="text-[11px] font-bold text-[#047857] flex items-center gap-1">
            <CheckCircle2 className="size-3.5" />
            <span>פריט זה מאומת ועומד בכל קריטריוני הידע במילון_לוגיסט</span>
          </p>
        )}
      </div>
    </div>
  );
}
