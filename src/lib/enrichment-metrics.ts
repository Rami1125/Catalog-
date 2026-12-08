// ============================================================================
// Client-Safe Real-Time Weighted Scoring, Category Monitor, Noa AI Preview & Parser
// Scoped to מילון_לוגסטי (1FsLseQrKbIj_AvlE6-dW4J12Gr88P3uaoFVBjEcUjsw)
// ============================================================================

import { normalizeMediaUrl } from "./media-repo";
import {
  buildCatalogIndex,
  detectPreferredManufacturer,
  extractDomainFromUrl,
  resolveProductRelationships,
  type CatalogIndex,
} from "./product-relationships";
import { normalizeSku, skusMatch, type Product } from "./sku";
import type {
  EnrichmentScoreComponentKey,
  EnrichmentWorkflowStatus,
  ProductCloudEnrichmentDoc,
  ProductMediaAndDocs,
  ProductRelationship,
  SalesEngineLayer,
  VerificationStatus,
  WeightedKnowledgeBreakdown,
  WeightedScoreComponent,
} from "@/types/enrichment";

export const SABAN_CATALOG_CACHE_KEY = "SABAN_CATALOG_DATA_V1";

export type GapType = "weight" | "application" | "slang" | "image" | "video" | "spec";

export type SmartEnrichmentFilter =
  | "all"
  | GapType
  | "ready_to_save"
  | "no_knowledge"
  | "no_manufacturer_source"
  | "no_spec"
  | "no_image"
  | "no_video"
  | "missing_complements"
  | "unverified_required"
  | "ready_for_approval";

export const WEIGHTED_SCORE_PILLARS: ReadonlyArray<{
  key: EnrichmentScoreComponentKey;
  label: string;
  weightPct: number;
}> = [
  { key: "identity", label: "1. זיהוי מוצר ויצרן", weightPct: 10 },
  { key: "weight_unit", label: "2. משקל, יחידה ומידות", weightPct: 10 },
  { key: "technical_std", label: "3. מפרט טכני ותקנים", weightPct: 20 },
  { key: "surface_application", label: "4. הכנת תשתית ויישום", weightPct: 15 },
  { key: "safety_limits", label: "5. בטיחות והגבלות", weightPct: 10 },
  { key: "relationships", label: "6. מוצרים משלימים וחובה", weightPct: 15 },
  { key: "sources_verification", label: "7. מקורות ואימות", weightPct: 10 },
  { key: "media", label: "8. תמונה וסרטון הדרכה", weightPct: 5 },
  { key: "sales_slang", label: "9. ידע מכירתי וסלנג", weightPct: 5 },
];

export interface ProductMetricsResult {
  score: number; // Weighted Total Score 0 - 100
  weighted: WeightedKnowledgeBreakdown;
  breakdown: {
    weightScore: number; // Legacy compat 0-20 view
    applicationScore: number; // Legacy compat 0-20 view
    slangAndCompScore: number; // Legacy compat 0-20 view
    mediaScore: number; // Legacy compat 0-20 view
    specScore: number; // Legacy compat 0-20 view
  };
  flags: {
    hasWeight: boolean;
    hasApplication: boolean;
    hasSafetyOrStandard: boolean;
    hasHebrewSlang: boolean;
    hasArabicKeywords: boolean;
    hasImage: boolean;
    hasVideo: boolean;
    hasSpec: boolean;
    hasManufacturerSource: boolean;
    hasRelationships: boolean;
    hasUnverifiedRequired: boolean;
    hasNoKnowledge: boolean;
  };
  missingGaps: GapType[];
  gapLabels: string[];
  unitsToFiveTons: number | null;
  fiveTonNote: string;
  verifiedComplementary: Array<{ sku: string; name: string; tag: string }>;
  requiredRelationships: ProductRelationship[];
  complementaryRelationships: ProductRelationship[];
  unverifiedSkus: string[];
  mediaAndDocs: ProductMediaAndDocs;
  verificationStatus: VerificationStatus;
  workflowStatus: EnrichmentWorkflowStatus;
  isEnrichedSuccess: boolean;
}

export interface CategoryMetricsSummary {
  category: string;
  totalSkus: number;
  avgScore: number;
  enrichedSuccessCount: number;
  enrichmentSuccessRate: number;
  verifiedFullKnowledgeCount: number;
  withGapsCount: number;
  verifiedManufacturerSourcesCount: number;
  missingWeight: number;
  missingApplication: number;
  missingSlang: number;
  missingImage: number;
  missingVideo: number;
  missingSpec: number;
  missingRelationshipsCount: number;
  enrichmentProgressPct: number;
}

export interface NoaAiPreviewData {
  sku: string;
  productName: string;
  branchLabel: string;
  weightLabel: string;
  fiveTonRule: string;
  applicationSummary: string;
  safetySummary: string;
  coverageSummary: string;
  complementaryTags: string[];
  arabicTerms: string[];
  salesEngine: SalesEngineLayer;
}

export interface ParsedExternalItem {
  sku: string;
  officialName: string;
  existsInCatalog: boolean;
  manufacturer: string;
  weightKg: number;
  slangAndArabic: string;
  techSpec: string;
  enrichedText: string;
  imageUrl: string;
  videoUrl: string;
  technicalSheetUrl: string;
  installationGuideUrl: string;
  sourceDomain: string;
  verifiedComplementary: Array<{ sku: string; name: string; tag: string }>;
  requiredSkus: Array<{ sku: string; name: string; reason: string }>;
  unverifiedSkus: string[];
  beforeScore: number;
  afterScore: number;
  rawSnippet: string;
}

const ARABIC_RE = /[\u0600-\u06FF]/;
const APPLICATION_RE = /יישום|הכנה|תשתית|ערבוב|מריחה|שכבה|הדבקה|דילול|פריימר|זמן פתיחה|ייבוש/;
const SAFETY_OR_STD_RE = /אזהרה|אסור|חובה_לפני|סיכון|תקן|ת["״']?י|EN\s*\d|ISO|בטיחות/i;
const SPEC_RE = /מידע טכני|מפרט|כיסוי|צריכה|מ["״']?ר|עובי|חוזק|C\d|CEM|MP\d|SBR/i;

function getCombinedText(p: Product, cloudDoc?: ProductCloudEnrichmentDoc): string {
  return [
    p.slangKeywords || "",
    p.techSpec || "",
    p.applicationMethod || "",
    p.coverageNote || "",
    cloudDoc?.enrichedText || "",
  ]
    .filter(Boolean)
    .join(" | ");
}

function cleanLookupSku(raw: string): string {
  const trimmed = raw
    .replace(/[\u200E\u200F\u202A-\u202E]/g, "")
    .trim()
    .replace(/^[\s"'`*_[\](){}<>:;.,!?#\\/-]+|[\s"'`*_[\](){}<>:;.,!?#\\/-]+$/g, "")
    .trim();
  return normalizeSku(trimmed);
}

const SKU_CAPTURE_RE_SOURCE =
  "(?:\\[[^\\]]*\\|\\s*מק[\"״']?ט\\s*[:#-]?\\s*(\\d{3,12})\\s*\\]|(?:מק[\"״']?ט|SKU)(?:\\*\\*)?\\s*[:#-]?\\s*(?:[*_`\"'«»\\[\\]()\\s]*)?(\\d{3,12}))";

function extractPrimarySkuFromText(raw: string): string {
  const re = new RegExp(SKU_CAPTURE_RE_SOURCE, "i");
  const m = raw.match(re);
  if (m) {
    return cleanLookupSku(m[1] || m[2] || "");
  }
  const bareDigits = raw.match(/\b(\d{3,12})\b/);
  return bareDigits?.[1] ? cleanLookupSku(bareDigits[1]) : cleanLookupSku(raw);
}

export function extractCatalogSkuReferences(
  text: string,
  ownSku: string,
  catalog: Product[],
): {
  verified: Array<{ sku: string; name: string; tag: string }>;
  unverified: string[];
} {
  const verified: Array<{ sku: string; name: string; tag: string }> = [];
  const unverified: string[] = [];
  const seenVerified = new Set<string>();
  const seenUnverified = new Set<string>();

  const explicitRe = new RegExp(SKU_CAPTURE_RE_SOURCE, "gi");
  let match: RegExpExecArray | null;
  while ((match = explicitRe.exec(text)) !== null) {
    const candidate = cleanLookupSku(match[1] || match[2] || "");
    if (!candidate || skusMatch(candidate, ownSku)) continue;
    const found = catalog.find((p) => skusMatch(p.sku, candidate));
    if (found) {
      if (!seenVerified.has(found.sku)) {
        seenVerified.add(found.sku);
        verified.push({
          sku: found.sku,
          name: found.name,
          tag: `[${found.name} | מק"ט: ${found.sku}]`,
        });
      }
    } else if (!seenUnverified.has(candidate)) {
      seenUnverified.add(candidate);
      unverified.push(candidate);
    }
  }

  return { verified, unverified };
}

export function computeProductMetrics(
  product: Product,
  catalog: Product[],
  options?: {
    catalogIndex?: CatalogIndex;
    cloudDoc?: ProductCloudEnrichmentDoc;
    storedRelationships?: ProductRelationship[];
  },
): ProductMetricsResult {
  const cloudDoc = options?.cloudDoc;
  const catalogIndex = options?.catalogIndex ?? buildCatalogIndex(catalog);
  const combined = getCombinedText(product, cloudDoc);

  const effectiveWeight =
    cloudDoc && cloudDoc.weightKg > 0
      ? cloudDoc.weightKg
      : typeof product.unitWeightKg === "number"
        ? product.unitWeightKg
        : 0;
  const hasWeight = effectiveWeight > 0;
  const hasUnit = Boolean(product.unitLabel && product.unitLabel.trim().length > 0);

  const detectedBrand = detectPreferredManufacturer(
    `${cloudDoc?.manufacturer || ""} ${product.brand || ""} ${product.name} ${combined}`,
  );
  const hasManufacturer = Boolean(
    cloudDoc?.manufacturer?.trim() || product.brand?.trim() || detectedBrand.manufacturer,
  );

  const techDocUrl = (
    cloudDoc?.mediaAndDocs.technicalSheetUrl ||
    product.tdsUrl ||
    product.manufacturerUrl ||
    ""
  ).trim();
  const guideUrl = (cloudDoc?.mediaAndDocs.installationGuideUrl || "").trim();
  const img = (cloudDoc?.mediaAndDocs.imageUrl || product.image || "").trim();
  const hasImage =
    Boolean(cloudDoc?.mediaAndDocs.imageUrl) ||
    Boolean(product.hasRealImage) ||
    (Boolean(img) &&
      !img.includes("/assets/product-adhesive-bag.jpg") &&
      !img.includes("undefined"));
  const video = (
    cloudDoc?.mediaAndDocs.videoUrl ||
    product.videoUrl ||
    product.mediaUrl ||
    ""
  ).trim();
  const hasVideo = Boolean(video);

  const manufacturerSourceUrl =
    techDocUrl ||
    guideUrl ||
    (cloudDoc?.groundingSources?.[0]?.uri || "").trim() ||
    (product.manufacturerUrl || "").trim();
  const sourceDomain =
    cloudDoc?.mediaAndDocs.sourceDomain || extractDomainFromUrl(manufacturerSourceUrl);
  const hasManufacturerSource = Boolean(
    manufacturerSourceUrl.startsWith("http") || /דף יצרן\s*:\s*https?:\/\//i.test(combined),
  );

  const hasApplication =
    APPLICATION_RE.test(combined) || Boolean(product.applicationMethod?.trim());
  const hasSafetyOrStandard = SAFETY_OR_STD_RE.test(combined) || Boolean(product.standard?.trim());
  const hasCriticalSafety =
    /אזהרה|אסור|חובה_לפני|סיכון|הגבלה/i.test(combined) ||
    (cloudDoc?.salesEngine?.contraindications?.length ?? 0) > 0;
  const hasHebrewSlang = Boolean(
    (product.slangKeywords && product.slangKeywords.trim().length >= 3) ||
    (cloudDoc?.enrichedText && cloudDoc.enrichedText.split("|")[0]?.trim().length),
  );
  const hasArabicKeywords = ARABIC_RE.test(combined);
  const hasSpec =
    (Boolean(product.techSpec && product.techSpec.trim().length >= 15) ||
      Boolean(cloudDoc?.enrichedText && cloudDoc.enrichedText.trim().length >= 25)) &&
    SPEC_RE.test(combined);
  const hasCoverageOrRatio =
    /כיסוי|צריכה|מ["״']?ר/.test(combined) ||
    /עובי|דילול|ערבוב|יחס|ייבוש/.test(combined) ||
    Boolean(product.coverageNote?.trim() || product.mixRatio?.trim());

  const resolvedRels = resolveProductRelationships({
    product,
    catalogIndex,
    ...(options?.storedRelationships ? { storedRelationships: options.storedRelationships } : {}),
    ...(cloudDoc ? { cloudDoc } : {}),
  });

  const verificationStatus: VerificationStatus =
    cloudDoc?.verificationStatus ||
    (hasManufacturerSource && (hasSpec || resolvedRels.all.length > 0) ? "VERIFIED" : "UNVERIFIED");

  const workflowStatus: EnrichmentWorkflowStatus = cloudDoc?.workflowStatus || "DRAFT";
  const naSet = new Set<EnrichmentScoreComponentKey>(cloudDoc?.notApplicableFields || []);

  // Build exact 9-pillar Weighted Score Breakdown
  const isVerifiedSource =
    verificationStatus === "VERIFIED" &&
    (hasManufacturerSource || (cloudDoc?.groundingSources?.length ?? 0) > 0);

  const rawEvaluations: Array<{
    key: EnrichmentScoreComponentKey;
    label: string;
    weightPct: number;
    completenessRatio: number; // 0..1
    verified: boolean;
    reason: string;
  }> = [
    {
      key: "identity",
      label: "1. זיהוי מוצר ויצרן",
      weightPct: 10,
      completenessRatio: (product.sku && product.name ? 0.5 : 0) + (hasManufacturer ? 0.5 : 0),
      verified: Boolean(
        product.sku &&
        product.name &&
        hasManufacturer &&
        (detectedBrand.isPreferred || verificationStatus === "VERIFIED"),
      ),
      reason: hasManufacturer
        ? `זוהה יצרן (${cloudDoc?.manufacturer || detectedBrand.manufacturer || product.brand})`
        : "חסר זיהוי יצרן מאומת",
    },
    {
      key: "weight_unit",
      label: "2. משקל, יחידה ומידות",
      weightPct: 10,
      completenessRatio: (hasWeight ? 0.7 : 0) + (hasUnit ? 0.3 : 0),
      verified: hasWeight && hasUnit && (verificationStatus === "VERIFIED" || hasWeight),
      reason: hasWeight
        ? `${effectiveWeight} ק״ג ליחידת ${product.unitLabel || "מידה"}`
        : "חסר משקל יח׳ בק״ג",
    },
    {
      key: "technical_std",
      label: "3. מפרט טכני ותקנים",
      weightPct: 20,
      completenessRatio:
        (hasSpec ? 0.5 : 0) + (hasSafetyOrStandard ? 0.25 : 0) + (hasCoverageOrRatio ? 0.25 : 0),
      verified: hasSpec && isVerifiedSource,
      reason: hasSpec
        ? isVerifiedSource
          ? "מפרט ותקן מלאים ומאומתים"
          : "מפרט קיים — ממתין לאימות מקור יצרן"
        : "חסר מפרט טכני / תקן ישראלי",
    },
    {
      key: "surface_application",
      label: "4. הכנת תשתית ויישום",
      weightPct: 15,
      completenessRatio:
        (hasApplication ? 0.65 : 0) + (/הכנה|תשתית|חובה_לפני|פריימר/.test(combined) ? 0.35 : 0),
      verified: hasApplication && isVerifiedSource,
      reason: hasApplication ? "כולל הכנת תשתית והוראות יישום" : "חסרות הוראות הכנת תשתית ויישום",
    },
    {
      key: "safety_limits",
      label: "5. בטיחות והגבלות",
      weightPct: 10,
      completenessRatio: (hasCriticalSafety ? 0.7 : 0) + (hasSafetyOrStandard ? 0.3 : 0),
      verified: hasCriticalSafety && (isVerifiedSource || verificationStatus === "VERIFIED"),
      reason: hasCriticalSafety
        ? "קיימות אזהרות והגבלות שימוש"
        : "חסרות אזהרות בטיחות והגבלות יישום",
    },
    {
      key: "relationships",
      label: "6. מוצרים משלימים וחובה",
      weightPct: 15,
      completenessRatio:
        resolvedRels.all.length === 0 ? 0 : resolvedRels.unverifiedSkus.length > 0 ? 0.5 : 1,
      verified:
        resolvedRels.all.length > 0 &&
        resolvedRels.unverifiedSkus.length === 0 &&
        resolvedRels.all.some((r) => r.verification_status === "VERIFIED"),
      reason:
        resolvedRels.all.length > 0
          ? `${resolvedRels.required.length} חובה · ${resolvedRels.complementary.length} משלימים באינדקס`
          : "חסר שיוך מוצרים משלימים/חובה מאומתים",
    },
    {
      key: "sources_verification",
      label: "7. מקורות ואימות",
      weightPct: 10,
      completenessRatio:
        (hasManufacturerSource ? 0.6 : 0) +
        ((cloudDoc?.groundingSources?.length ?? 0) > 0 ? 0.2 : 0) +
        (verificationStatus === "VERIFIED" ? 0.2 : 0),
      verified: verificationStatus === "VERIFIED" && hasManufacturerSource,
      reason: hasManufacturerSource
        ? verificationStatus === "VERIFIED"
          ? `מקור מאומת (${sourceDomain || "יצרן"})`
          : "קיים קישור — טרם אומת"
        : "חסר מקור יצרן רשמי",
    },
    {
      key: "media",
      label: "8. תמונה וסרטון הדרכה",
      weightPct: 5,
      completenessRatio: (hasImage ? 0.5 : 0) + (hasVideo ? 0.5 : 0),
      verified: hasImage && hasVideo,
      reason:
        hasImage && hasVideo
          ? "תמונה וסרטון קיימים"
          : hasImage
            ? "קיימת תמונה · חסר סרטון הדרכה"
            : "חסרים תמונה וסרטון הדרכה",
    },
    {
      key: "sales_slang",
      label: "9. ידע מכירתי וסלנג",
      weightPct: 5,
      completenessRatio:
        (hasHebrewSlang ? 0.4 : 0) +
        (hasArabicKeywords ? 0.3 : 0) +
        (cloudDoc?.salesEngine?.solutionPitch ? 0.3 : hasSpec ? 0.2 : 0),
      verified:
        hasHebrewSlang &&
        hasArabicKeywords &&
        Boolean(cloudDoc?.salesEngine?.solutionPitch || verificationStatus === "VERIFIED"),
      reason:
        hasHebrewSlang && hasArabicKeywords
          ? "כולל סלנג עברית, ערבית וידע נציג"
          : "חסר סלנג / ערבית / ידע מכירתי",
    },
  ];

  let applicableWeightTotal = 0;
  let earnedWeightTotal = 0;
  let completenessWeightSum = 0;
  let allApplicableVerified = true;
  let allApplicableComplete = true;

  const components: WeightedScoreComponent[] = rawEvaluations.map((ev) => {
    const applicable = !naSet.has(ev.key);
    const completenessPct = Math.round(ev.completenessRatio * 100);
    if (!applicable) {
      return {
        key: ev.key,
        label: ev.label,
        weightPct: ev.weightPct,
        earnedPct: ev.weightPct, // non-applicable does not penalize score
        completenessPct: 100,
        verified: true,
        applicable: false,
        reason: "סומן כ-NOT_APPLICABLE (לא רלוונטי למוצר)",
      };
    }

    applicableWeightTotal += ev.weightPct;
    // Unverified content cannot receive the full verified credit when verification is missing:
    // Complete content earns up to 85% of component weight, remaining 15% requires VERIFIED status.
    const effectiveRatio =
      ev.completenessRatio <= 0
        ? 0
        : ev.verified
          ? ev.completenessRatio
          : ev.completenessRatio * 0.85;

    const earnedPct = Number((ev.weightPct * effectiveRatio).toFixed(2));
    earnedWeightTotal += earnedPct;
    completenessWeightSum += ev.weightPct * ev.completenessRatio;

    if (completenessPct < 100) allApplicableComplete = false;
    if (!ev.verified) allApplicableVerified = false;

    return {
      key: ev.key,
      label: ev.label,
      weightPct: ev.weightPct,
      earnedPct,
      completenessPct,
      verified: ev.verified,
      applicable: true,
      reason: ev.reason,
    };
  });

  const completenessScore =
    applicableWeightTotal > 0
      ? Math.round((completenessWeightSum / applicableWeightTotal) * 100)
      : 100;

  const sourceReliabilityScore = Math.round(
    (hasManufacturerSource ? 45 : 0) +
      ((cloudDoc?.groundingSources?.length ?? 0) > 0 ? 20 : 0) +
      (techDocUrl ? 15 : 0) +
      (verificationStatus === "VERIFIED" ? 20 : 0),
  );

  const relationshipMatchScore = naSet.has("relationships")
    ? 100
    : resolvedRels.all.length === 0
      ? 0
      : Math.max(
          0,
          Math.min(
            100,
            Math.round(
              (resolvedRels.all.reduce((acc, r) => acc + (r.confidence_score || 70), 0) /
                resolvedRels.all.length) *
                (resolvedRels.unverifiedSkus.length > 0 ? 0.6 : 1),
            ),
          ),
        );

  let totalScore =
    applicableWeightTotal > 0 ? Math.round((earnedWeightTotal / applicableWeightTotal) * 100) : 0;

  // Hard rule: 100% ONLY when all applicable criteria are complete AND verified!
  if (
    (!allApplicableComplete || !allApplicableVerified || verificationStatus !== "VERIFIED") &&
    totalScore >= 100
  ) {
    totalScore = 95;
  }

  // Legacy 5x20 compatibility breakdown
  const weightScore = hasWeight ? 20 : 0;
  let applicationScore = 0;
  if (hasApplication) applicationScore += 10;
  if (hasSafetyOrStandard) applicationScore += 10;
  let slangAndCompScore = 0;
  if (hasHebrewSlang) slangAndCompScore += 7;
  if (hasArabicKeywords) slangAndCompScore += 6;
  if (resolvedRels.all.length > 0) slangAndCompScore += 7;
  let mediaScore = 0;
  if (hasImage) mediaScore += 12;
  if (hasVideo) mediaScore += 8;
  let specScore = 0;
  if (hasSpec) specScore += 10;
  if (/כיסוי|צריכה|מ["״']?ר/.test(combined)) specScore += 5;
  if (/עובי|דילול|ערבוב|יחס|ייבוש|תקן|ת["״']?י/.test(combined)) specScore += 5;

  const missingGaps: GapType[] = [];
  if (!hasWeight && !naSet.has("weight_unit")) missingGaps.push("weight");
  if (!hasApplication && !naSet.has("surface_application")) missingGaps.push("application");
  if ((!hasHebrewSlang || !hasArabicKeywords) && !naSet.has("sales_slang"))
    missingGaps.push("slang");
  if (!hasImage && !naSet.has("media")) missingGaps.push("image");
  if (!hasVideo && !naSet.has("media")) missingGaps.push("video");
  if (!hasSpec && !naSet.has("technical_std")) missingGaps.push("spec");

  const gapLabels: string[] = [];
  if (!hasManufacturerSource && !naSet.has("sources_verification")) gapLabels.push("חסר מקור יצרן");
  if (!hasSpec && !naSet.has("technical_std")) gapLabels.push("חסר מפרט טכני");
  if (!hasApplication && !naSet.has("surface_application")) gapLabels.push("חסר יישום");
  if (!hasWeight && !naSet.has("weight_unit")) gapLabels.push("חסר משקל");
  if (resolvedRels.all.length === 0 && !naSet.has("relationships")) gapLabels.push("חסרים משלימים");
  if (!hasImage && !naSet.has("media")) gapLabels.push("חסרה תמונה");
  if (!hasVideo && !naSet.has("media")) gapLabels.push("חסר סרטון");

  const unitsToFiveTons = hasWeight ? Math.ceil(5000 / effectiveWeight) : null;
  const fiveTonNote = unitsToFiveTons
    ? `משקל יח׳ ${effectiveWeight} ק״ג · עד ${(unitsToFiveTons - 1).toLocaleString()} יח׳ (עד 5 טון): משאית פלטה "עלי" · מ-${unitsToFiveTons.toLocaleString()} יח׳ (מעל 5 טון): חובת מנוף "חכמת"`
    : `חסר משקל יח׳ לקביעת סף 5 טון (פלטה "עלי" עד 5 טון / מנוף "חכמת" מעל 5 טון)`;

  const verifiedComplementary = resolvedRels.all.map((rel) => ({
    sku: rel.related_sku,
    name: rel.related_name,
    tag: `[${rel.related_name} | מק"ט: ${rel.related_sku}]`,
  }));

  const hasUnverifiedRequired = resolvedRels.required.some(
    (r) => r.verification_status !== "VERIFIED",
  );
  const hasNoKnowledge = !hasSpec && !hasApplication && !hasHebrewSlang && !hasManufacturerSource;

  const isEnrichedSuccess =
    totalScore >= 85 &&
    verificationStatus === "VERIFIED" &&
    resolvedRels.unverifiedSkus.length === 0;

  return {
    score: totalScore,
    weighted: {
      completenessScore,
      sourceReliabilityScore,
      relationshipMatchScore,
      totalScore,
      allApplicableVerified,
      components,
    },
    breakdown: {
      weightScore,
      applicationScore,
      slangAndCompScore,
      mediaScore,
      specScore,
    },
    flags: {
      hasWeight,
      hasApplication,
      hasSafetyOrStandard,
      hasHebrewSlang,
      hasArabicKeywords,
      hasImage,
      hasVideo,
      hasSpec,
      hasManufacturerSource,
      hasRelationships: resolvedRels.all.length > 0,
      hasUnverifiedRequired,
      hasNoKnowledge,
    },
    missingGaps,
    gapLabels,
    unitsToFiveTons,
    fiveTonNote,
    verifiedComplementary,
    requiredRelationships: resolvedRels.required,
    complementaryRelationships: resolvedRels.complementary,
    unverifiedSkus: resolvedRels.unverifiedSkus,
    mediaAndDocs: {
      imageUrl: hasImage ? img : "",
      videoUrl: video,
      technicalSheetUrl: techDocUrl,
      installationGuideUrl: guideUrl,
      sourceDomain,
      verifiedAt: cloudDoc?.mediaAndDocs.verifiedAt || cloudDoc?.lastVerifiedAt || "",
    },
    verificationStatus,
    workflowStatus,
    isEnrichedSuccess,
  };
}

export function computeCategoryMetrics(
  products: Product[],
  catalog: Product[],
  options?: {
    cloudDocsBySku?: Record<string, ProductCloudEnrichmentDoc>;
    relationshipsByBaseSku?: Record<string, ProductRelationship[]>;
  },
): {
  overall: CategoryMetricsSummary;
  byCategory: CategoryMetricsSummary[];
} {
  const catalogIndex = buildCatalogIndex(catalog);
  const groups = new Map<string, Product[]>();
  for (const p of products) {
    const cat = (p.category || "כללי").trim();
    const list = groups.get(cat) || [];
    list.push(p);
    groups.set(cat, list);
  }

  const summarize = (name: string, list: Product[]): CategoryMetricsSummary => {
    let totalScore = 0;
    let enrichedSuccessCount = 0;
    let verifiedFullKnowledgeCount = 0;
    let withGapsCount = 0;
    let verifiedManufacturerSourcesCount = 0;
    let missingWeight = 0;
    let missingApplication = 0;
    let missingSlang = 0;
    let missingImage = 0;
    let missingVideo = 0;
    let missingSpec = 0;
    let missingRelationshipsCount = 0;

    for (const p of list) {
      const norm = normalizeSku(p.sku);
      const cloudDoc = options?.cloudDocsBySku?.[norm];
      const storedRelationships = options?.relationshipsByBaseSku?.[norm];
      const m = computeProductMetrics(p, catalog, {
        catalogIndex,
        ...(cloudDoc ? { cloudDoc } : {}),
        ...(storedRelationships ? { storedRelationships } : {}),
      });
      totalScore += m.score;
      if (m.isEnrichedSuccess) {
        enrichedSuccessCount++;
        verifiedFullKnowledgeCount++;
      }
      if (
        m.missingGaps.length > 0 ||
        !m.flags.hasRelationships ||
        m.verificationStatus !== "VERIFIED"
      ) {
        withGapsCount++;
      }
      if (m.flags.hasManufacturerSource && m.verificationStatus === "VERIFIED") {
        verifiedManufacturerSourcesCount++;
      }
      if (!m.flags.hasWeight) missingWeight++;
      if (!m.flags.hasApplication) missingApplication++;
      if (!m.flags.hasHebrewSlang || !m.flags.hasArabicKeywords) missingSlang++;
      if (!m.flags.hasImage) missingImage++;
      if (!m.flags.hasVideo) missingVideo++;
      if (!m.flags.hasSpec) missingSpec++;
      if (!m.flags.hasRelationships) missingRelationshipsCount++;
    }

    const totalSkus = list.length;
    const avgScore = totalSkus > 0 ? Math.round(totalScore / totalSkus) : 0;
    const enrichmentSuccessRate =
      totalSkus > 0 ? Math.round((verifiedFullKnowledgeCount / totalSkus) * 100) : 0;

    return {
      category: name,
      totalSkus,
      avgScore,
      enrichedSuccessCount,
      enrichmentSuccessRate,
      verifiedFullKnowledgeCount,
      withGapsCount,
      verifiedManufacturerSourcesCount,
      missingWeight,
      missingApplication,
      missingSlang,
      missingImage,
      missingVideo,
      missingSpec,
      missingRelationshipsCount,
      enrichmentProgressPct: avgScore,
    };
  };

  const overall = summarize("כל הקטלוג", products);
  const byCategory = Array.from(groups.entries())
    .map(([cat, list]) => summarize(cat, list))
    .sort((a, b) => b.totalSkus - a.totalSkus);

  return { overall, byCategory };
}

export function buildNoaAiPreviewData(
  product: Product,
  catalog: Product[],
  options?: {
    cloudDoc?: ProductCloudEnrichmentDoc;
    storedRelationships?: ProductRelationship[];
  },
): NoaAiPreviewData {
  const metrics = computeProductMetrics(product, catalog, options);
  const tech = options?.cloudDoc?.enrichedText || product.techSpec || "";

  const appMatch = tech.match(/(?:יישום והכנה|יישום)\s*:\s*([^|]+)/i);
  const warnMatch = tech.match(/(?:אזהרות|חובה_לפני)\s*:\s*([^|]+)/i);
  const covMatch = tech.match(/כיסוי\s*:\s*([^|]+)/i);

  const arabicTerms = (product.slangKeywords || "")
    .split(/[,،]+/)
    .map((s) => s.trim())
    .filter((s) => ARABIC_RE.test(s));

  const storedSales = options?.cloudDoc?.salesEngine;
  const requiredNames = metrics.requiredRelationships
    .map((r) => `[${r.related_name} | מק"ט: ${r.related_sku}]`)
    .join(", ");
  const compNames = metrics.complementaryRelationships
    .map((r) => `[${r.related_name} | מק"ט: ${r.related_sku}]`)
    .join(", ");

  const appText =
    appMatch?.[1]?.trim() ||
    product.applicationMethod ||
    "נדרש לנקות תשתית מאבק ושומנים וליישם לפי הוראות היצרן.";
  const safetyText =
    warnMatch?.[1]?.trim() ||
    (product.standard
      ? `עומד ב${product.standard} · בדוק תאימות תשתית לפני יישום.`
      : "יש להקפיד על התאמת תשתית, הוראות יצרן ואחסון יבש.");

  const salesEngine: SalesEngineLayer = storedSales || {
    whatItDoes: `${product.name} (${product.category}) — פתרון מקצועי לעבודות שטח ותקן ב${
      product.branchType === "hatalmid" ? "אולם התלמיד 6" : "מגרש החרש 10"
    }.`,
    targetCustomer: "קבלני ביצוע, שיפוצניקים, רצפים ואנשי מקצוע באתר",
    questionsToAsk: [
      "מה סוג התשתית הקיימת (בטון חלק / בלוק / גבס / תשתית סופגת)?",
      "האם היישום מיועד לפנים או לחוץ / חדר רטוב?",
      "מה השטח במ״ר הנדרש לכיסוי (נחשב יחד +10% פחת)?",
    ],
    contraindications: [safetyText],
    commonMistakes: [
      "דילוג על ניקוי אבק ושומנים מהתשתית",
      "שינוי יחס המים/ערבוב מעבר להוראות היצרן",
    ],
    mandatorySummary: requiredNames || "אין מוצר חובה מוגדר — פעל לפי תנאי התשתית במפרט",
    complementarySummary: compNames || "טרם שויכו מוצרים משלימים מהאינדקס",
    solutionPitch: `עבור ${product.name} מומלץ לוודא הכנת תשתית תקינה (${appText})${
      requiredNames ? ` ולשלב חובה: ${requiredNames}` : ""
    }${compNames ? `. להשלמת המערכת בקנה אחד כדאי להוסיף: ${compNames}.` : "."}`,
  };

  return {
    sku: product.sku,
    productName: product.name,
    branchLabel:
      product.branchType === "hatalmid"
        ? "סניף התלמיד 6 (מחסן 1 — אולם גבס, צבע ופרזול)"
        : "סניף החרש 10 (מחסן 4 — מגרש ראשי לחומרים כבדים)",
    weightLabel: metrics.flags.hasWeight
      ? `${options?.cloudDoc?.weightKg || product.unitWeightKg} ק״ג ל${product.unitLabel || "יח׳"}`
      : "טרם הוזן משקל יחידה",
    fiveTonRule: metrics.fiveTonNote,
    applicationSummary: appText,
    safetySummary: safetyText,
    coverageSummary:
      covMatch?.[1]?.trim() ||
      product.coverageNote ||
      "נדרשת השלמת כושר כיסוי למ״ר כולל 10% פחת תקני.",
    complementaryTags:
      metrics.verifiedComplementary.length > 0
        ? metrics.verifiedComplementary.map((v) => v.tag)
        : ["טרם שויכו מק״טים משלימים מאומתים מתוך מילון_לוגיסט"],
    arabicTerms,
    salesEngine,
  };
}

export function getCategoryFocusDirective(
  categoryName?: string,
  focusedGap?: GapType | "all",
): string {
  const cat = (categoryName || "").trim();
  let catNote =
    'אמת מול דפי יצרן רשמיים ותקנים ישראליים (ת"י / EN). שלב מילות סלנג לקבלנים ומונחים בערבית.';

  if (/איטום|זיפות|יריעות/i.test(cat)) {
    catNote =
      'מיקוד איטום: בדוק תקן ת"י 4518 / EN 1504 / EN 14891, יצרנים (סיקה, פזקר, ביטום, כרמית, וינקלר), מתי נדרש פריימר/סופר-יסוד לפי תשתית, רשת אינטרגלס בפינות ורולקות, עובי שכבה וצריכה לק"ג/מ"ר.';
  } else if (/דבק|קרמיקה|ריצוף/i.test(cat)) {
    catNote =
      'מיקוד דבקים וריצוף: בדוק תקן ת"י 4004 / EN 12004 (סיווג C1 / C2TE / S1 / S2), גודל אריח מותר, שיני מלג׳ (6/8/10 מ"מ), זמן פתיחה (Open Time), ודרישת רובה וספייסרים משלימים.';
  } else if (/גבס|תקרה|מחיצות|פרופיל/i.test(cat)) {
    catNote =
      'מיקוד מערכות גבס: בדוק תקן ת"י 1490 / EN 520, מידות לוח מדויקות (לרוב 3.12 מ"ר ללוח 1.20×2.60), משקל לוח/שק, פרופילים תואמים (מסלול/ניצב 50/70/100), ברגי פח/גבס (25 מ"מ), סרט שריון ושפכטל.';
  } else if (/מלט|טיט|בטון|טיח|מליטה|אגרגט|חול|סומסום/i.test(cat)) {
    catNote =
      'מיקוד מליטה, מלט ואגרגטים: בדוק תקן ת"י 1 / ת"י 1920, חוזק (CEM II 42.5N / B30), חובת הרבצה צמנטית או פריימר בטונקונטקט על בטון, פיקדון בלה (מק"ט 60002) או פיקדון משטח עץ סבן (מק"ט 60060).';
  } else if (/צבע|שפכטל|שליכט/i.test(cat)) {
    catNote =
      'מיקוד צבע וגמר: בדוק יצרנים (טמבור, נירלט), תקן ת"י 1945, יחס דילול במים/טרפנטין, כושר כיסוי למ"ר לשתי שכבות, זמן המתנה בין שכבות ופריימר יסוד מקשר נדרש.';
  } else if (/בלוק|ברזל|שלד/i.test(cat)) {
    catNote =
      'מיקוד שלד ובלוקים: בדוק תקן ת"י 268 / ת"י 5, מידות מדויקות בס"מ, משקל יחידה וכמות יחידות במשטח, אזהרת מנוף מעל 5 טון (חכמת) ופקדון משטח עץ סבן (מק"ט 60060).';
  }

  const gapNoteMap: Record<GapType, string> = {
    weight:
      'דגש חובה בשאילתה זו: איתור משקל יחידה מדויק בק"ג (weightKg) לכל יחידת מכירה לצורך חישוב רף 5 טון (פלטה עלי עד 5,000 ק"ג / מנוף חכמת מעל 5,000 ק"ג).',
    application:
      "דגש חובה בשאילתה זו: פירוט שיטת יישום, הכנת תשתית, חובה_לפני, יחס דילול/מים ואזהרות אי-תאימות קריטיות.",
    slang:
      "דגש חובה בשאילתה זו: הרחבת סלנג קבלנים בשטח בעברית ומונחי חיפוש מדויקים בערבית (اسمنت, طينة, غراء, جبس, روبة, عزل, دهان) לזיהוי מיידי בצ׳אט נועה AI.",
    image:
      "דגש חובה בשאילתה זו: איתור קישור ישיר לתמונת מוצר רשמית של היצרן (imageUrl) מאתר היצרן או מפיץ מורשה.",
    video:
      "דגש חובה בשאילתה זו: איתור קישור לסרטון הדרכת יישום רשמי של היצרן (videoUrl) עבור המוצר או שיטת היישום.",
    spec: 'דגש חובה בשאילתה זו: מפרט טכני מלא הכולל תקן ישראלי (ת"י), דרגת חוזק, כושר כיסוי למ"ר, עובי יישום, יחס ערבוב וקישור TDS (technicalSheetUrl).',
  };

  if (focusedGap && focusedGap !== "all") {
    return `${catNote}\n${gapNoteMap[focusedGap]}`;
  }
  return catNote;
}

export function buildExternalSearchPrompt(params: {
  targetProducts: Product[];
  catalog: Product[];
  targetFields: GapType[];
  customInstructions: string;
  categoryName?: string;
  focusedGap?: GapType | "all";
}): string {
  const { targetProducts, catalog, targetFields, customInstructions, categoryName, focusedGap } =
    params;

  const fieldLabelMap: Record<GapType, string> = {
    weight: 'משקל יחידה מדויק בק"ג (ליחידת המכירה המצוינת)',
    application: "שיטת יישום, הכנת תשתית, חובה_לפני ואזהרות בטיחות",
    slang: "סלנג קבלנים בעברית + מילות חיפוש בערבית (למשל اسمنت, طينة, غراء, جبس, روبة)",
    image: "imageUrl — קישור ישיר לתמונת מוצר רשמית של היצרן (אם נמצא)",
    video: "videoUrl — קישור ישיר לסרטון הדרכה/יישום רשמי (אם נמצא)",
    spec: 'מפרט טכני מלא: תקן ישראלי (ת"י), דרגת חוזק, כושר כיסוי למ"ר, יחס ערבוב ודף מפרט רשמי (technicalSheetUrl)',
  };

  const selectedFieldLabels = targetFields.map((f) => `- ${fieldLabelMap[f]}`).join("\n");

  const productLines = targetProducts
    .map((p, idx) => {
      const m = computeProductMetrics(p, catalog);
      const missingText = m.missingGaps.length > 0 ? m.missingGaps.join(", ") : "שיפור והשלמת דיוק";
      return `${idx + 1}. מק"ט: ${p.sku} | שם: ${p.name} | קטגוריה: ${p.category} | יחידה: ${p.unitLabel} | משקל נוכחי: ${p.unitWeightKg ?? 0} ק"ג | מדד נוכחי: ${m.score}% | חוסרים: ${missingText}`;
    })
    .join("\n");

  const compKeywordRe =
    /פריימר|יסוד|בונד|לטקס|sbr|רשת|ספייסר|רובה|איטום|דבק|מלט|טיח|בורג|מסלול|ניצב|סרט|בלה|משטח|פקדון|שפכטל|פיבר|מקשר|סיקה/i;
  const catalogRef = catalog
    .filter(
      (p) =>
        p.sku &&
        p.name &&
        (compKeywordRe.test(`${p.name} ${p.category}`) ||
          (categoryName && categoryName !== "הכל" && p.category === categoryName)),
    )
    .slice(0, 80)
    .map((p) => `${p.sku} = ${p.name}`)
    .join(" | ");

  const categoryDirective = getCategoryFocusDirective(categoryName, focusedGap);
  const scopeLabel =
    categoryName && categoryName !== "הכל" ? `קטגוריה: ${categoryName}` : "כל הקטלוג";

  return `אתה מומחה חומרי בניין ותקנים ישראליים עבור "ח. סבן חומרי בניין (1994) בע״מ".
בצע מחקר רשת ואימות דפי יצרן (Sika/סיקה, תרמוקיר, כרמית מיסטר פיקס, טמבור, נירלט, Knauf/קנאוף, נשר, איטונג) עבור ${targetProducts.length} פריטים מתוך טאב "מילון_לוגיסט" (${scopeLabel}).

### הנחיה מקצועית ממוקדת לקטגוריה ולנתון החסר:
${categoryDirective}

### שדות נדרשים להשלמה:
${selectedFieldLabels}

### הנחיות עבודה נוספות:
${customInstructions.trim() || 'אמת כל נתון מול דפי יצרן ותקנים ישראליים (ת"י). אין לכלול מחירים בשום שדה. ציין כלל 5 טון: עד 5,000 ק"ג משאית פלטה (עלי), מעל 5,000 ק"ג משאית מנוף (חכמת). אל תמציא מק"טים, מפרטים או סרטונים.'}

### כלל ברזל למק״טים משלימים ומוצרי חובה:
1. בכל המלצה על מוצרי חובה (REQUIRED) או מוצרים משלימים (COMPLEMENTARY), חובה להתאים אך ורק למק״טים שקיימים בפועל באינדקס מילון_לוגיסט בפורמט: [שם מוצר רשמי | מק"ט: XXXX].
2. פריימר מוגדר כחובה רק אם הוראות היצרן מחייבות אותו במפורש לתשתית/מצב היישום.

אינדקס מק״טים קיימים במילון_לוגיסט:
${catalogRef}

### רשימת ${targetProducts.length} הפריטים להשלמה:
${productLines}

### פורמט פלט נדרש להדבקה חזרה למערכת (חזור בדיוק על בלוק זה לכל מק״ט):
---
מק"ט: <מספר מק"ט>
יצרן: <שם יצרן מאומת>
משקל_יח_קג: <מספר בלבד>
סלנג_וערבית: <מונחי שטח בעברית + מילות חיפוש בערבית מופרדים בפסיק>
תקן_ומפרט: <תקן ישראלי, דרגה, כיסוי למ"ר, יחס ערבוב>
יישום_ובטיחות: <הכנת תשתית, שלבי יישום, חובה_לפני ואזהרות>
מוצרי_חובה: <[שם מוצר רשמי | מק"ט: XXXX] (תנאי יישום), ... או ללא>
משלימים_מאומתים: <[שם מוצר רשמי | מק"ט: XXXX], ...>
technicalSheetUrl: <קישור ישיר למפרט טכני רשמי של היצרן או ריק>
installationGuideUrl: <קישור ישיר להוראות יישום או ריק>
imageUrl: <קישור ישיר לתמונה רשמית או השאר ריק>
videoUrl: <קישור ישיר לסרטון הדרכת יישום רלוונטי או השאר ריק>
---`;
}

function splitMarkdownTableRows(raw: string): string[][] {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.startsWith("|") && l.endsWith("|"));
  if (lines.length < 3) return [];
  const rows: string[][] = [];
  for (const line of lines) {
    if (
      /^\|[\s:-]+\|/.test(line.replace(/\|/g, "|").replace(/[^|\s:-]/g, "x")) &&
      !/[a-zA-Z0-9\u0590-\u05FF]/.test(line)
    ) {
      continue;
    }
    const cells = line
      .slice(1, -1)
      .split("|")
      .map((c) => c.trim());
    rows.push(cells);
  }
  return rows;
}

function extractFieldFromBlock(block: string, labels: string[]): string {
  for (const label of labels) {
    const re = new RegExp(`(?:^|\\n)\\s*(?:\\*\\*|#+|-)?\\s*${label}\\s*[:\\-]\\s*(.+)`, "i");
    const m = block.match(re);
    if (m?.[1]) {
      return m[1].replace(/\*\*/g, "").trim();
    }
  }
  return "";
}

function extractUrlValue(raw: string): string {
  const m = raw.match(/https?:\/\/[^\s)>"'|]+/);
  return m ? normalizeMediaUrl(m[0]) : "";
}

export function parseExternalEnrichmentOutput(
  rawText: string,
  targetProducts: Product[],
  liveCatalog: Product[],
): ParsedExternalItem[] {
  const trimmed = rawText.trim();
  if (!trimmed) return [];

  const results: ParsedExternalItem[] = [];
  const seenSkus = new Set<string>();

  const buildItem = (params: {
    sku: string;
    manufacturerRaw: string;
    weightRaw: string;
    slangRaw: string;
    specRaw: string;
    appRaw: string;
    reqRaw: string;
    compRaw: string;
    tdsRaw: string;
    guideRaw: string;
    imageRaw: string;
    videoRaw: string;
    snippet: string;
  }) => {
    const cleanSku = cleanLookupSku(params.sku);
    if (!cleanSku || seenSkus.has(cleanSku)) return;
    seenSkus.add(cleanSku);

    const catalogProduct =
      liveCatalog.find((p) => skusMatch(p.sku, cleanSku)) ||
      targetProducts.find((p) => skusMatch(p.sku, cleanSku));

    const parsedWeight = Number(params.weightRaw.replace(/[^\d.]/g, ""));
    const weightKg =
      Number.isFinite(parsedWeight) && parsedWeight > 0 && parsedWeight <= 25000
        ? Math.round(parsedWeight * 100) / 100
        : catalogProduct?.unitWeightKg || 0;

    const manufacturer =
      params.manufacturerRaw.trim() ||
      detectPreferredManufacturer(`${catalogProduct?.name || ""} ${params.snippet}`).manufacturer ||
      catalogProduct?.brand ||
      "";
    const slangClean = params.slangRaw.trim();
    const specClean = params.specRaw.trim();
    const appClean = params.appRaw.trim();
    const reqClean = params.reqRaw.trim();
    const compClean = params.compRaw.trim();

    const requiredExtracted = extractCatalogSkuReferences(reqClean, cleanSku, liveCatalog);
    const compExtracted = extractCatalogSkuReferences(
      `${compClean} ${specClean} ${appClean} ${params.snippet}`,
      cleanSku,
      liveCatalog,
    );

    const verifiedMap = new Map<string, { sku: string; name: string; tag: string }>();
    for (const v of [...requiredExtracted.verified, ...compExtracted.verified]) {
      if (!verifiedMap.has(v.sku)) verifiedMap.set(v.sku, v);
    }
    const verified = Array.from(verifiedMap.values());
    const unverified = Array.from(
      new Set([...requiredExtracted.unverified, ...compExtracted.unverified]),
    );

    const technicalSheetUrl = extractUrlValue(params.tdsRaw);
    const installationGuideUrl = extractUrlValue(params.guideRaw);
    const imageUrl = extractUrlValue(params.imageRaw);
    const videoUrl = extractUrlValue(params.videoRaw);
    const sourceDomain = extractDomainFromUrl(technicalSheetUrl || installationGuideUrl);

    const techSegments: string[] = [];
    if (manufacturer) techSegments.push(`יצרן: ${manufacturer}`);
    if (specClean) techSegments.push(`מפרט: ${specClean}`);
    if (appClean) techSegments.push(`יישום והכנה: ${appClean}`);
    if (requiredExtracted.verified.length > 0) {
      techSegments.push(`חובה_לפני: ${requiredExtracted.verified.map((v) => v.tag).join(", ")}`);
    }
    if (verified.length > 0) {
      techSegments.push(`משלימים: ${verified.map((v) => v.tag).join(", ")}`);
    } else if (compClean) {
      techSegments.push(`משלימים: ${compClean}`);
    }
    if (weightKg > 0) {
      const unitsToFiveTons = Math.ceil(5000 / weightKg);
      techSegments.push(
        `לוגיסטיקה: משקל יח׳ ${weightKg} ק״ג (עד 5 טון פלטה עלי; מ-${unitsToFiveTons} יח׳ מנוף חכמת)`,
      );
    }
    if (technicalSheetUrl) {
      techSegments.push(`דף יצרן: ${technicalSheetUrl}`);
    }

    const enrichedText = `${slangClean || catalogProduct?.slangKeywords || ""} | מידע טכני: ${
      techSegments.join(" | ") || params.snippet.replace(/\s+/g, " ").slice(0, 260)
    }`.trim();

    const beforeMetrics = catalogProduct
      ? computeProductMetrics(catalogProduct, liveCatalog)
      : { score: 0 };

    const simulatedUpdated: Product = {
      sku: cleanSku,
      name: catalogProduct?.name || `מק"ט ${cleanSku}`,
      category: catalogProduct?.category || "כללי",
      unitLabel: catalogProduct?.unitLabel || "יחידה",
      ...(manufacturer ? { brand: manufacturer } : {}),
      ...(technicalSheetUrl
        ? { manufacturerUrl: technicalSheetUrl, tdsUrl: technicalSheetUrl }
        : {}),
      ...(weightKg > 0 ? { unitWeightKg: weightKg } : {}),
      slangKeywords: slangClean || catalogProduct?.slangKeywords || "",
      techSpec: techSegments.join(" | ") || specClean || appClean || catalogProduct?.techSpec || "",
      ...(imageUrl
        ? { image: imageUrl, hasRealImage: true }
        : catalogProduct?.image
          ? { image: catalogProduct.image, hasRealImage: Boolean(catalogProduct.hasRealImage) }
          : {}),
      ...(videoUrl
        ? { videoUrl }
        : catalogProduct?.videoUrl
          ? { videoUrl: catalogProduct.videoUrl }
          : {}),
    };

    const afterMetrics = computeProductMetrics(simulatedUpdated, liveCatalog);

    results.push({
      sku: cleanSku,
      officialName: catalogProduct?.name || `מק״ט ${cleanSku} (לא נמצא ב-מילון_לוגיסט)`,
      existsInCatalog: Boolean(catalogProduct),
      manufacturer,
      weightKg,
      slangAndArabic: slangClean,
      techSpec: techSegments.join(" | "),
      enrichedText,
      imageUrl,
      videoUrl,
      technicalSheetUrl,
      installationGuideUrl,
      sourceDomain,
      verifiedComplementary: verified,
      requiredSkus: requiredExtracted.verified.map((r) => ({
        sku: r.sku,
        name: r.name,
        reason: "חובה על פי קלט מאומת",
      })),
      unverifiedSkus: unverified,
      beforeScore: beforeMetrics.score,
      afterScore: afterMetrics.score,
      rawSnippet: params.snippet.slice(0, 400),
    });
  };

  // 1. Try JSON array / object paste
  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    try {
      const parsedJson = JSON.parse(trimmed) as unknown;
      const list = Array.isArray(parsedJson) ? parsedJson : [parsedJson];
      for (const item of list) {
        if (!item || typeof item !== "object") continue;
        const rec = item as Record<string, unknown>;
        const rawSkuVal = String(rec["sku"] ?? rec['מק"ט'] ?? rec["מקט"] ?? "").trim();
        const skuVal = extractPrimarySkuFromText(rawSkuVal);
        if (!skuVal) continue;
        buildItem({
          sku: skuVal,
          manufacturerRaw: String(rec["manufacturer"] ?? rec["יצרן"] ?? ""),
          weightRaw: String(rec["weightKg"] ?? rec["משקל"] ?? ""),
          slangRaw: String(rec["slang"] ?? rec["סלנג"] ?? rec["slang_arabic"] ?? ""),
          specRaw: String(rec["techSpec"] ?? rec["מפרט"] ?? rec["standard"] ?? ""),
          appRaw: String(rec["application"] ?? rec["יישום"] ?? ""),
          reqRaw: String(rec["required"] ?? rec["חובה"] ?? ""),
          compRaw: String(rec["complementary"] ?? rec["משלימים"] ?? ""),
          tdsRaw: String(rec["technicalSheetUrl"] ?? rec["manufacturerUrl"] ?? ""),
          guideRaw: String(rec["installationGuideUrl"] ?? ""),
          imageRaw: String(rec["imageUrl"] ?? ""),
          videoRaw: String(rec["videoUrl"] ?? ""),
          snippet: JSON.stringify(rec),
        });
      }
      if (results.length > 0) return results;
    } catch {
      // Fall through to structured text & table parsers
    }
  }

  // 2. Try Markdown Table paste
  const tableRows = splitMarkdownTableRows(trimmed);
  if (tableRows.length >= 2) {
    const headers = tableRows[0]!.map((h) => h.toLowerCase());
    const skuCol = headers.findIndex((h) => h.includes("מק") || h.includes("sku"));
    if (skuCol !== -1) {
      const mfgCol = headers.findIndex((h) => h.includes("יצרן") || h.includes("manufacturer"));
      const weightCol = headers.findIndex((h) => h.includes("משקל") || h.includes("weight"));
      const slangCol = headers.findIndex((h) => h.includes("סלנג") || h.includes("ערבית"));
      const specCol = headers.findIndex((h) => h.includes("מפרט") || h.includes("תקן"));
      const appCol = headers.findIndex((h) => h.includes("יישום") || h.includes("הכנה"));
      const reqCol = headers.findIndex((h) => h.includes("חובה"));
      const compCol = headers.findIndex((h) => h.includes("משלימ"));
      const tdsCol = headers.findIndex((h) => h.includes("technicalsheet") || h.includes("tds"));
      const guideCol = headers.findIndex((h) => h.includes("installationguide"));
      const imgCol = headers.findIndex((h) => h.includes("image") || h.includes("תמונה"));
      const vidCol = headers.findIndex((h) => h.includes("video") || h.includes("סרטון"));

      for (let i = 1; i < tableRows.length; i++) {
        const row = tableRows[i]!;
        const skuCell = row[skuCol] || "";
        if (!/\d{3,12}/.test(skuCell)) continue;
        const extractedCellSku = extractPrimarySkuFromText(skuCell);
        if (!extractedCellSku) continue;
        buildItem({
          sku: extractedCellSku,
          manufacturerRaw: mfgCol >= 0 ? row[mfgCol] || "" : "",
          weightRaw: weightCol >= 0 ? row[weightCol] || "" : "",
          slangRaw: slangCol >= 0 ? row[slangCol] || "" : "",
          specRaw: specCol >= 0 ? row[specCol] || "" : "",
          appRaw: appCol >= 0 ? row[appCol] || "" : "",
          reqRaw: reqCol >= 0 ? row[reqCol] || "" : "",
          compRaw: compCol >= 0 ? row[compCol] || "" : "",
          tdsRaw: tdsCol >= 0 ? row[tdsCol] || "" : "",
          guideRaw: guideCol >= 0 ? row[guideCol] || "" : "",
          imageRaw: imgCol >= 0 ? row[imgCol] || "" : "",
          videoRaw: vidCol >= 0 ? row[vidCol] || "" : "",
          snippet: row.join(" | "),
        });
      }
      if (results.length > 0) return results;
    }
  }

  // 3. Structured blocks
  const blockSplitRe =
    /(?:^|\n)(?=---+|(?:[*#>\-\s]*(?:\d+[.)]\s*)?)(?:\[[^\]]*\|\s*מק["״']?ט\s*[:#-]?\s*\d{3,12}|(?:\*\*)?(?:מק["״']?ט|SKU)(?:\*\*)?\s*[:#-]\s*(?:[*_`"'«»[\]()\s]*)?\d{3,12}))/i;
  const blockDetectRe = new RegExp(SKU_CAPTURE_RE_SOURCE, "i");
  const blocks = trimmed
    .split(blockSplitRe)
    .map((b) => b.replace(/^---+/g, "").trim())
    .filter((b) => blockDetectRe.test(b));

  for (const block of blocks) {
    const skuMatch = block.match(blockDetectRe);
    const matchedSku = cleanLookupSku(skuMatch?.[1] || skuMatch?.[2] || "");
    if (!matchedSku) continue;
    buildItem({
      sku: matchedSku,
      manufacturerRaw: extractFieldFromBlock(block, ["יצרן", "manufacturer"]),
      weightRaw: extractFieldFromBlock(block, ["משקל_יח_קג", "משקל יח׳", "משקל", "weightKg"]),
      slangRaw: extractFieldFromBlock(block, ["סלנג_וערבית", "סלנג ומילות מפתח", "סלנג", "ערבית"]),
      specRaw: extractFieldFromBlock(block, ["תקן_ומפרט", "מפרט טכני", "מפרט", "תקן"]),
      appRaw: extractFieldFromBlock(block, ["יישום_ובטיחות", "שיטת יישום", "יישום", "הכנת תשתית"]),
      reqRaw: extractFieldFromBlock(block, ["מוצרי_חובה", "מוצר חובה"]),
      compRaw: extractFieldFromBlock(block, ["משלימים_מאומתים", "מוצרים משלימים", "משלימים"]),
      tdsRaw: extractFieldFromBlock(block, ["technicalSheetUrl", "manufacturerUrl", "דף יצרן"]),
      guideRaw: extractFieldFromBlock(block, ["installationGuideUrl"]),
      imageRaw: extractFieldFromBlock(block, ["imageUrl", "תמונה"]),
      videoRaw: extractFieldFromBlock(block, ["videoUrl", "סרטון"]),
      snippet: block,
    });
  }

  // 4. Single-product fallback
  if (results.length === 0 && targetProducts.length === 1 && targetProducts[0]) {
    const single = targetProducts[0];
    buildItem({
      sku: single.sku,
      manufacturerRaw: extractFieldFromBlock(trimmed, ["יצרן", "manufacturer"]),
      weightRaw: extractFieldFromBlock(trimmed, ["משקל_יח_קג", "משקל", "weightKg"]),
      slangRaw: extractFieldFromBlock(trimmed, ["סלנג_וערבית", "סלנג", "ערבית"]),
      specRaw: extractFieldFromBlock(trimmed, ["תקן_ומפרט", "מפרט טכני", "מפרט"]) || trimmed,
      appRaw: extractFieldFromBlock(trimmed, ["יישום_ובטיחות", "יישום"]),
      reqRaw: extractFieldFromBlock(trimmed, ["מוצרי_חובה", "מוצר חובה"]),
      compRaw: extractFieldFromBlock(trimmed, ["משלימים_מאומתים", "משלימים"]),
      tdsRaw: extractFieldFromBlock(trimmed, ["technicalSheetUrl", "manufacturerUrl"]),
      guideRaw: extractFieldFromBlock(trimmed, ["installationGuideUrl"]),
      imageRaw: extractFieldFromBlock(trimmed, ["imageUrl", "תמונה"]),
      videoRaw: extractFieldFromBlock(trimmed, ["videoUrl", "סרטון"]),
      snippet: trimmed,
    });
  }

  return results;
}
