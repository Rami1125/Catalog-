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
  ShieldCheck,
  Truck,
  Weight,
  Wrench,
} from "lucide-react";
import { useEffect, useState } from "react";
import { buildNoaAiPreviewData, computeProductMetrics } from "@/lib/enrichment-metrics";
import type { Product } from "@/lib/sku";
import type {
  EnrichmentScoreComponentKey,
  EnrichmentWorkflowStatus,
  ProductCloudEnrichmentDoc,
  ProductRelationship,
} from "@/types/enrichment";

interface NoaAiPreviewCardProps {
  product: Product;
  catalog: Product[];
  cloudDoc?: ProductCloudEnrichmentDoc;
  storedRelationships?: ProductRelationship[];
  onSaveDirect: (payload: {
    sku: string;
    weightKg: number;
    enrichedText: string;
    complementarySkus: string[];
    imageUrl: string;
    videoUrl: string;
    manufacturer?: string;
    technicalSheetUrl?: string;
    installationGuideUrl?: string;
    workflowStatus?: EnrichmentWorkflowStatus;
  }) => Promise<boolean>;
  onToggleNotApplicable?: (sku: string, key: EnrichmentScoreComponentKey) => void;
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

export function NoaAiPreviewCard({
  product,
  catalog,
  cloudDoc,
  storedRelationships,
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
    cloudDoc?.manufacturer || product.brand || "",
  );
  const [technicalSheetUrl, setTechnicalSheetUrl] = useState<string>(
    cloudDoc?.mediaAndDocs.technicalSheetUrl || product.tdsUrl || product.manufacturerUrl || "",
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

  useEffect(() => {
    setWeightKg(cloudDoc?.weightKg ?? product.unitWeightKg ?? 0);
    setManufacturer(cloudDoc?.manufacturer || product.brand || "");
    setTechnicalSheetUrl(
      cloudDoc?.mediaAndDocs.technicalSheetUrl || product.tdsUrl || product.manufacturerUrl || "",
    );
    setInstallationGuideUrl(cloudDoc?.mediaAndDocs.installationGuideUrl || "");
    setImageUrl(
      cloudDoc?.mediaAndDocs.imageUrl ||
        (product.hasRealImage && product.image ? product.image : ""),
    );
    setVideoUrl(cloudDoc?.mediaAndDocs.videoUrl || product.videoUrl || product.mediaUrl || "");
    setEnrichedText(getCombinedEditableText(product, cloudDoc));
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
      technicalSheetUrl,
      installationGuideUrl,
      workflowStatus,
    });
    setSavingMode(null);
  };

  const scoreTone =
    metrics.score >= 85
      ? "bg-[#047857] text-white"
      : metrics.score >= 50
        ? "bg-[#f59e0b] text-[#0f172a]"
        : "bg-rose-600 text-white";

  return (
    <div className="space-y-4">
      {/* 9-Pillar Weighted Knowledge Score & Sub-Scores */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <span className="text-[11px] font-bold text-slate-500 block">
              מדד ידע משוקלל ואימות מקורות (מילון_לוגיסט)
            </span>
            <h3 className="text-base font-black text-[#0f172a]">
              {product.name}{" "}
              <span className="font-mono text-xs text-slate-500">({product.sku})</span>
            </h3>
            <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-600 tabular-nums flex-wrap">
              <span>
                שלמות מידע: <strong className="text-[#0f172a]">{metrics.completenessScore}%</strong>
              </span>
              <span>·</span>
              <span>
                אימות מקורות:{" "}
                <strong className="text-[#0f172a]">{metrics.sourceVerificationScore}%</strong>
              </span>
              <span>·</span>
              <span>
                קשרי מוצרים:{" "}
                <strong className="text-[#0f172a]">{metrics.productRelationshipScore}%</strong>
              </span>
              <span>·</span>
              <span
                className={`font-bold ${
                  metrics.verificationStatus === "VERIFIED" ? "text-[#047857]" : "text-amber-700"
                }`}
              >
                {metrics.verificationStatus === "VERIFIED"
                  ? "מאומת מקור יצרן"
                  : "UNVERIFIED — ממתין לאימות יצרן רשמי"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onOpenSmartComplement && (
              <button
                type="button"
                onClick={() => onOpenSmartComplement(product)}
                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0f172a] text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Layers className="size-3.5 text-[#047857]" />
                <span>הצג פתרון משלים</span>
              </button>
            )}
            <span className={`px-3 py-1.5 rounded-xl text-sm font-black tabular-nums ${scoreTone}`}>
              {metrics.finalKnowledgeScore}% ציון סופי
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

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
          {metrics.weighted.components.map((comp) => (
            <div
              key={comp.key}
              className={`rounded-xl border p-2.5 flex flex-col justify-between gap-1.5 ${
                comp.status === "NOT_APPLICABLE" || !comp.applicable
                  ? "bg-slate-50 border-slate-200 text-slate-500"
                  : comp.status === "CONFLICT"
                    ? "bg-rose-50 border-rose-300 text-rose-950"
                    : comp.status === "VERIFIED"
                      ? "bg-emerald-50/60 border-emerald-200 text-emerald-950"
                      : comp.status === "UNVERIFIED"
                        ? "bg-amber-50/60 border-amber-200 text-amber-950"
                        : "bg-rose-50/50 border-rose-200 text-rose-950"
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-bold truncate">{comp.label}</span>
                <span className="font-mono font-black tabular-nums shrink-0 text-[10px]">
                  {comp.applicable
                    ? `${comp.earnedPct}/${comp.weightPct}% · ${comp.status || "MISSING"}`
                    : "NOT_APPLICABLE"}
                </span>
              </div>
              <p className="text-[10px] opacity-80 line-clamp-2" title={comp.reason}>
                {comp.reason}
              </p>
              {onToggleNotApplicable && (
                <button
                  type="button"
                  onClick={() => onToggleNotApplicable(product.sku, comp.key)}
                  className="self-start text-[10px] font-bold underline opacity-80 hover:opacity-100 cursor-pointer"
                >
                  {comp.applicable ? "סמן כ-לא רלוונטי (NOT_APPLICABLE)" : "החזר לחישוב פעיל"}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Live Preview Switcher: Noa AI Chat vs Sales Engine Card */}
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
                  ? 'תצוגה מקדימה חיה — איך "נועה AI" תציג מוצר זה'
                  : "מנוע ידע מכירתי לנציג דלפק (ללא מחירים)"}
              </h4>
              <p className="text-[11px] text-slate-400">
                מענה מקצועי, בטיחות ומוצרים נלווים מתוך מילון_לוגיסט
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
                תצוגת נועה AI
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

            <span
              className={`px-2 py-1 rounded-lg inline-flex items-center gap-1 text-[11px] font-bold ${
                metrics.mediaVerification.image.status === "VERIFIED"
                  ? "bg-emerald-500/20 text-emerald-300"
                  : metrics.mediaVerification.image.status === "UNVERIFIED"
                    ? "bg-amber-500/20 text-amber-300"
                    : "bg-slate-800 text-slate-400"
              }`}
              title={metrics.mediaVerification.image.reason}
            >
              <ImageIcon className="size-3" />
              <span>
                {metrics.mediaVerification.image.status === "VERIFIED"
                  ? "תמונה מאומתת"
                  : metrics.mediaVerification.image.status === "UNVERIFIED"
                    ? "תמונה UNVERIFIED"
                    : "ללא תמונה"}
              </span>
            </span>
            <span
              className={`px-2 py-1 rounded-lg inline-flex items-center gap-1 text-[11px] font-bold ${
                metrics.mediaVerification.video.status === "VERIFIED"
                  ? "bg-emerald-500/20 text-emerald-300"
                  : metrics.mediaVerification.video.status === "UNVERIFIED"
                    ? "bg-amber-500/20 text-amber-300"
                    : "bg-slate-800 text-slate-400"
              }`}
              title={metrics.mediaVerification.video.reason}
            >
              <Film className="size-3" />
              <span>
                {metrics.mediaVerification.video.status === "VERIFIED"
                  ? "סרטון מאומת"
                  : metrics.mediaVerification.video.status === "UNVERIFIED"
                    ? "סרטון UNVERIFIED"
                    : "ללא סרטון"}
              </span>
            </span>
          </div>
        </div>

        {previewMode === "noa_chat" ? (
          <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3.5 space-y-2.5 text-xs">
            <p className="text-slate-200 leading-relaxed">
              שלום! עבור <strong className="text-white">{noaPreview.productName}</strong> (מק״ט{" "}
              <span className="font-mono text-[#f59e0b]">{noaPreview.sku}</span>):
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="rounded-lg bg-slate-800/70 p-2.5 space-y-0.5">
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <MapPin className="size-3 text-[#f59e0b]" /> סניף איסוף
                </span>
                <p className="font-bold text-slate-100">{noaPreview.branchLabel}</p>
              </div>
              <div className="rounded-lg bg-slate-800/70 p-2.5 space-y-0.5">
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <Weight className="size-3 text-emerald-400" /> משקל ליחידה
                </span>
                <p className="font-bold text-slate-100">{noaPreview.weightLabel}</p>
              </div>
            </div>

            <div className="rounded-lg bg-amber-500/10 border border-amber-500/30 p-2.5 text-[11px] text-amber-200 flex items-start gap-2">
              <Truck className="size-4 text-[#f59e0b] shrink-0 mt-0.5" />
              <span>{noaPreview.fiveTonRule}</span>
            </div>

            <div className="space-y-1.5 text-[11px] text-slate-300">
              <p className="flex items-start gap-1.5">
                <Wrench className="size-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white">יישום והכנת תשתית:</strong>{" "}
                  {noaPreview.applicationSummary}
                </span>
              </p>
              <p className="flex items-start gap-1.5">
                <ShieldCheck className="size-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white">בטיחות ותקן:</strong> {noaPreview.safetySummary}
                </span>
              </p>
            </div>

            <div className="pt-2 border-t border-slate-800 space-y-2">
              <span className="text-[11px] font-bold text-slate-400 block">
                קשרי מוצר מאומתים באינדקס (לחיצה פותחת תוך שמירת מוצר הבסיס):
              </span>
              <div className="flex flex-wrap gap-1.5">
                {metrics.requiredRelationships.map((rel) => (
                  <button
                    key={`req-${rel.related_sku}`}
                    type="button"
                    onClick={() => onInspectRelatedSku(rel.related_sku, product.sku)}
                    className="px-2 py-1 rounded-lg bg-rose-500/20 border border-rose-400/40 text-rose-200 text-[11px] font-bold hover:bg-rose-500/35 cursor-pointer"
                    title={rel.application_condition}
                  >
                    חובה: [{rel.related_name} | {rel.related_sku}]
                  </button>
                ))}
                {metrics.complementaryRelationships.map((rel) => (
                  <button
                    key={`comp-${rel.related_sku}`}
                    type="button"
                    onClick={() => onInspectRelatedSku(rel.related_sku, product.sku)}
                    className="px-2 py-1 rounded-lg bg-[#047857]/30 border border-emerald-500/40 text-emerald-200 text-[11px] font-bold hover:bg-[#047857]/50 cursor-pointer"
                    title={rel.relationship_reason}
                  >
                    משלים: [{rel.related_name} | {rel.related_sku}]
                  </button>
                ))}
                {metrics.requiredRelationships.length === 0 &&
                  metrics.complementaryRelationships.length === 0 && (
                    <span className="text-[11px] text-amber-300">
                      טרם הוגדרו מק״טים קשורים מתוך מילון_לוגיסט
                    </span>
                  )}
              </div>

              {noaPreview.arabicTerms.length > 0 && (
                <p className="text-[11px] text-slate-400">
                  מילות חיפוש בערבית: {noaPreview.arabicTerms.join(" · ")}
                </p>
              )}
            </div>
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

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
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
              htmlFor="direct-tds-url"
              className="text-[11px] font-bold text-slate-600 block mb-1 flex items-center justify-between"
            >
              <span>technicalSheetUrl (מפרט יצרן)</span>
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
              placeholder="https://..."
              className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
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
