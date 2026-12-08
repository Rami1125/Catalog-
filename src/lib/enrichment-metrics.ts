// ============================================================================
// Client-Safe Real-Time Weighted Scoring, Category Monitor, Noa AI Preview & Parser
// Scoped to מילון_לוגסטי (1FsLseQrKbIj_AvlE6-dW4J12Gr88P3uaoFVBjEcUjsw)
// ============================================================================

import { normalizeMediaUrl } from "./media-repo";
import {
  buildCatalogIndex,
  detectPreferredManufacturer,
  extractDomainFromUrl,
  isOfficialManufacturerSource,
  resolveProductRelationships,
  type CatalogIndex,
} from "./product-relationships";
import { normalizeSku, skusMatch, type Product } from "./sku";
import type {
  AuditSourceType,
  BaseProductInfo,
  CanonicalAuditFieldKey,
  CanonicalFieldAuditRecord,
  EnrichmentScoreComponentKey,
  EnrichmentWorkflowStatus,
  FieldAuditStatus,
  FieldStatusRecord,
  FiveTonLogisticsResult,
  MediaVerificationDetail,
  ProductCloudEnrichmentDoc,
  ProductMediaAndDocs,
  ProductMediaVerification,
  ProductRelationship,
  SalesEngineLayer,
  UnverifiedProductItem,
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
  score: number; // Weighted Total Score 0 - 100 (alias for FINAL_KNOWLEDGE_SCORE)
  CATALOG_COMPLETENESS: number; // 0 - 100: Google Sheets מילון_לוגיסט fill rate
  MANUFACTURER_VERIFICATION: number; // 0 - 100: verified official fields / 16
  FINAL_KNOWLEDGE_SCORE: number; // 0 - 100: weighted score never inflated by unverified catalog text
  catalogCompletenessScore: number; // 0 - 100
  manufacturerVerificationScore: number; // 0 - 100
  verifiedFieldsCount: number;
  totalAuditFields: number;
  completenessScore: number; // 0 - 100 (back-compat alias for CATALOG_COMPLETENESS)
  sourceVerificationScore: number; // 0 - 100
  productRelationshipScore: number; // 0 - 100
  finalKnowledgeScore: number; // 0 - 100
  possibleManufacturer?: string;
  verifiedManufacturer?: string;
  commercialAltName?: string;
  auditFields: CanonicalFieldAuditRecord[];
  auditFieldsMap: Record<CanonicalAuditFieldKey, CanonicalFieldAuditRecord>;
  weighted: WeightedKnowledgeBreakdown;
  fieldStatuses: Record<EnrichmentScoreComponentKey, FieldStatusRecord>;
  conflicts: string[];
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
    hasImageVerified: boolean;
    hasVideoVerified: boolean;
    hasSpec: boolean;
    hasManufacturerSource: boolean;
    hasOfficialManufacturerSource: boolean;
    hasRelationships: boolean;
    hasUnverifiedRequired: boolean;
    hasNoKnowledge: boolean;
  };
  missingGaps: GapType[];
  gapLabels: string[];
  unitsToFiveTons: number | null;
  palletMaxUnits: number | null;
  firstCraneUnit: number | null;
  fiveTonLogistics: FiveTonLogisticsResult;
  fiveTonNote: string;
  baseProduct: BaseProductInfo;
  requiredProducts: ProductRelationship[];
  complementaryProducts: ProductRelationship[];
  unverifiedProducts: UnverifiedProductItem[];
  verifiedComplementary: Array<{ sku: string; name: string; tag: string }>;
  requiredRelationships: ProductRelationship[];
  complementaryRelationships: ProductRelationship[];
  unverifiedSkus: string[];
  mediaAndDocs: ProductMediaAndDocs;
  mediaVerification: ProductMediaVerification;
  verificationStatus: VerificationStatus;
  workflowStatus: EnrichmentWorkflowStatus;
  isEnrichedSuccess: boolean;
}

export interface CategoryMetricsSummary {
  category: string;
  totalSkus: number;
  avgScore: number;
  categoryKnowledgeScore: number;
  categorySourceScore: number;
  enrichedSuccessCount: number;
  enrichmentSuccessRate: number;
  verifiedFullKnowledgeCount: number;
  verifiedProducts: number;
  unverifiedProducts: number;
  productsAt100Percent: number;
  withGapsCount: number;
  verifiedManufacturerSourcesCount: number;
  missingWeight: number;
  missingApplication: number;
  missingSlang: number;
  missingImage: number;
  missingVideo: number;
  missingSpec: number;
  missingRelationshipsCount: number;
  missingMandatoryRelationships: number;
  missingComplementaryRelationships: number;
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
  nameMatchesCatalog: boolean;
  nameMismatchNote?: string;
  manufacturer: string;
  weightKg: number;
  weightValid: boolean;
  slangAndArabic: string;
  techSpec: string;
  enrichedText: string;
  imageUrl: string;
  videoUrl: string;
  technicalSheetUrl: string;
  installationGuideUrl: string;
  sourceDomain: string;
  verificationSources: {
    technicalSheetUrl: string;
    installationGuideUrl: string;
    manufacturerUrl: string;
    sourceDomain: string;
    isOfficialSource: boolean;
  };
  verifiedComplementary: Array<{ sku: string; name: string; tag: string }>;
  requiredSkus: Array<{
    sku: string;
    name: string;
    reason: string;
    verificationStatus: VerificationStatus;
  }>;
  unverifiedSkus: string[];
  unverifiedProducts: UnverifiedProductItem[];
  autoWriteBlocked: boolean;
  blockReasons: string[];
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
  options?: { allowBareSkus?: boolean },
): {
  verified: Array<{ sku: string; name: string; tag: string }>;
  unverified: string[];
} {
  const verified: Array<{ sku: string; name: string; tag: string }> = [];
  const unverified: string[] = [];
  const seenVerified = new Set<string>();
  const seenUnverified = new Set<string>();

  const pushCandidate = (rawCandidate: string) => {
    const candidate = cleanLookupSku(rawCandidate);
    if (!candidate || skusMatch(candidate, ownSku)) return;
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
  };

  const explicitRe = new RegExp(SKU_CAPTURE_RE_SOURCE, "gi");
  let match: RegExpExecArray | null;
  while ((match = explicitRe.exec(text)) !== null) {
    pushCandidate(match[1] || match[2] || "");
  }

  if (options?.allowBareSkus) {
    const strippedUrls = text.replace(/https?:\/\/\S+/gi, " ");
    const bareRe = /(?:^|[\s,;:|/()[\]])(\d{4,12})(?=$|[\s,;:|/()[\]])/g;
    let bareMatch: RegExpExecArray | null;
    while ((bareMatch = bareRe.exec(strippedUrls)) !== null) {
      pushCandidate(bareMatch[1] || "");
    }
  }

  return { verified, unverified };
}

/**
 * Fix 1 — Exact 5-Ton Logistics Rule:
 * - Up to 5,000 kg inclusive -> פלטה "עלי": floor(5000 / unitWeightKg)
 * - Above 5,000 kg -> מנוף "חכמת": floor(5000 / unitWeightKg) + 1
 * - Zero, missing, negative, or non-numeric weights produce NO logistics calculation.
 */
export function computeFiveTonLogistics(rawWeight: unknown): FiveTonLogisticsResult {
  const numeric =
    typeof rawWeight === "number"
      ? rawWeight
      : typeof rawWeight === "string" && rawWeight.trim() !== ""
        ? Number(rawWeight.trim())
        : NaN;

  if (
    rawWeight === null ||
    rawWeight === undefined ||
    rawWeight === "" ||
    typeof rawWeight === "boolean" ||
    !Number.isFinite(numeric) ||
    numeric <= 0 ||
    numeric > 25000
  ) {
    const errorReason =
      typeof rawWeight === "number" && rawWeight < 0
        ? "משקל שלילי אינו תקין"
        : rawWeight === 0 || rawWeight === "0"
          ? "משקל אפס — חסר משקל יחידה"
          : typeof rawWeight === "string" && rawWeight.trim() !== "" && !Number.isFinite(numeric)
            ? "משקל אינו מספר תקין"
            : Number.isNaN(rawWeight)
              ? "משקל אינו מספר תקין (NaN)"
              : "חסר משקל יחידה בק״ג";
    return {
      isValidWeight: false,
      weightKg: null,
      palletMaxUnits: null,
      firstCraneUnit: null,
      truckTypeUnder5Tons: 'פלטה "עלי"',
      truckTypeOver5Tons: 'מנוף "חכמת"',
      note: `${errorReason} — לא בוצע חישוב סף 5 טון (פלטה "עלי" עד 5,000 ק״ג / מנוף "חכמת" מעל 5,000 ק״ג)`,
      errorReason,
    };
  }

  const palletMaxUnits = Math.floor(5000 / numeric);
  const firstCraneUnit = palletMaxUnits + 1;
  const note =
    palletMaxUnits >= 1
      ? `משקל יח׳ ${numeric} ק״ג · עד ${palletMaxUnits.toLocaleString()} יח׳ (עד 5,000 ק״ג כולל): משאית פלטה "עלי" · מ-${firstCraneUnit.toLocaleString()} יח׳ (מעל 5,000 ק״ג): מנוף "חכמת"`
      : `משקל יח׳ ${numeric} ק״ג (חורג מ-5,000 ק״ג ליחידה): מ-1 יח׳ נדרש מנוף "חכמת"`;

  return {
    isValidWeight: true,
    weightKg: numeric,
    palletMaxUnits,
    firstCraneUnit,
    truckTypeUnder5Tons: 'פלטה "עלי"',
    truckTypeOver5Tons: 'מנוף "חכמת"',
    note,
  };
}

function isDistributorName(name: string): boolean {
  return /ח\.?\s*סבן|saban/i.test((name || "").trim());
}

function hasValidNaJustification(
  justifications: Record<string, string> | undefined,
  key: string,
): string {
  const j = (justifications?.[key] || "").trim();
  return j.length >= 5 ? j : "";
}

function getEffectiveCloudAuditRecord(
  cloudDoc: ProductCloudEnrichmentDoc | undefined,
  key: CanonicalAuditFieldKey,
): Partial<CanonicalFieldAuditRecord> | undefined {
  return cloudDoc?.fieldAuditRecords?.[key] ?? cloudDoc?.mediaAndDocs?.fieldAuditRecords?.[key];
}

function isFieldOfficiallyVerifiedInCloud(
  rec: Partial<CanonicalFieldAuditRecord> | undefined,
  brandHint: string,
): boolean {
  if (!rec || rec.status !== "VERIFIED") return false;
  if (!rec.checkedAt || !rec.checkedAt.trim()) return false;
  if (rec.sourceUrl && rec.sourceUrl.trim()) {
    const check = isOfficialManufacturerSource(rec.sourceUrl, brandHint);
    return check.isOfficial;
  }
  return rec.sourceType === "official_manufacturer" || rec.sourceType === "catalog_erp";
}

/**
 * Fix 4 — Strict Media Verification:
 * Never marks an image or video VERIFIED based solely on the existence of a URL.
 * Checks direct valid HTTP(S) format, official manufacturer source (never distributor/search),
 * and requires verified manufacturer/product evidence (not inferred from raw catalog text).
 */
export function verifyProductMedia(params: {
  product: Product;
  imageUrl?: string;
  videoUrl?: string;
  detectedBrand?: string;
  manufacturer?: string;
  commercialAltName?: string;
  officialTechUrl?: string;
  hasVerifiedManufacturerEvidence?: boolean;
  groundingSources?: Array<{ title: string; uri: string }>;
}): ProductMediaVerification {
  const {
    product,
    detectedBrand = params.manufacturer || "",
    commercialAltName = "",
    officialTechUrl = "",
    hasVerifiedManufacturerEvidence,
    groundingSources = [],
  } = params;
  const safeBrand = !isDistributorName(detectedBrand) ? detectedBrand.trim() : "";
  const safeProductBrand = !isDistributorName(product.brand || "")
    ? (product.brand || "").trim()
    : "";
  const rawImg = (params.imageUrl || "").trim();
  const rawVid = (params.videoUrl || "").trim();
  const brandHint = `${safeBrand} ${safeProductBrand} ${commercialAltName} ${product.name}`.trim();

  const evaluateImage = (): MediaVerificationDetail => {
    if (
      !rawImg ||
      rawImg.includes("/assets/product-adhesive-bag.jpg") ||
      rawImg.includes("undefined")
    ) {
      return {
        status: "MISSING",
        url: "",
        isDirectValidUrl: false,
        matchesProduct: false,
        isOfficialSource: false,
        sourceDomain: "",
        reason: "חסרה תמונת מוצר ישירה",
      };
    }

    const isHttp = /^https?:\/\//i.test(rawImg);
    const looksLikeHtmlOrVideoPage =
      /\.(html?|php|asp|pdf)(\?|$)/i.test(rawImg) ||
      /youtube\.com\/watch|youtu\.be\/|vimeo\.com/i.test(rawImg);
    const hasImageSignal =
      /\.(jpg|jpeg|png|webp|avif|gif)(\?|$)/i.test(rawImg) ||
      /\/(images|img|media|uploads|wp-content|cloudinary|storage|product|catalog)\b/i.test(rawImg);

    const isDirectValidUrl =
      isHttp &&
      !looksLikeHtmlOrVideoPage &&
      (hasImageSignal || rawImg.includes("drive.google.com/uc"));
    const sourceCheck = isOfficialManufacturerSource(rawImg, brandHint);
    const officialTechDomain = extractDomainFromUrl(officialTechUrl);
    const sameOfficialDomain =
      Boolean(officialTechDomain) &&
      sourceCheck.domain === officialTechDomain &&
      isOfficialManufacturerSource(officialTechUrl, brandHint).isOfficial;
    const isOfficialSource = sourceCheck.isOfficial || sameOfficialDomain;

    const urlLower = rawImg.toLowerCase();
    const skuNorm = normalizeSku(product.sku).toLowerCase();
    const altTokens = commercialAltName
      .toLowerCase()
      .split(/[\s\-_/]+/)
      .filter((t) => t.length >= 3);
    const nameTokens = product.name
      .toLowerCase()
      .split(/[\s\-_/]+/)
      .filter((t) => t.length >= 3);
    const matchesProduct =
      (skuNorm.length >= 3 && urlLower.includes(skuNorm)) ||
      altTokens.some((tok) => urlLower.includes(tok)) ||
      nameTokens.some((tok) => urlLower.includes(tok)) ||
      (isOfficialSource && hasImageSignal && hasVerifiedManufacturerEvidence !== false);

    const evidenceOk =
      hasVerifiedManufacturerEvidence !== undefined ? hasVerifiedManufacturerEvidence : true;
    const verified = isDirectValidUrl && isOfficialSource && matchesProduct && evidenceOk;

    return {
      status: verified ? "VERIFIED" : "UNVERIFIED",
      url: rawImg,
      isDirectValidUrl,
      matchesProduct,
      isOfficialSource,
      sourceDomain: sourceCheck.domain,
      reason: verified
        ? `תמונה ישירה מאומתת מדומיין יצרן (${sourceCheck.domain})`
        : !isDirectValidUrl
          ? "קישור תמונה אינו קובץ תמונה ישיר ותקין"
          : !isOfficialSource
            ? sourceCheck.reason
            : !evidenceOk
              ? `תמונה בדומיין (${sourceCheck.domain}) טרם אומתה התאמתה למוצר מול מקור יצרן רשמי`
              : "קישור תמונה קיים אך התאמתו למוצר טרם אומתה",
    };
  };

  const evaluateVideo = (): MediaVerificationDetail => {
    if (!rawVid || rawVid.includes("undefined")) {
      return {
        status: "MISSING",
        url: "",
        isDirectValidUrl: false,
        matchesProduct: false,
        isOfficialSource: false,
        sourceDomain: "",
        reason: "חסר סרטון הדרכת יישום",
      };
    }

    const isHttp = /^https?:\/\//i.test(rawVid);
    const domain = extractDomainFromUrl(rawVid);
    const isDirectVideoFile = /\.(mp4|webm|mov|m3u8)(\?|$)/i.test(rawVid);
    const isVideoHost =
      /(?:youtube\.com\/(?:watch|embed|shorts)|youtu\.be\/|vimeo\.com\/|drive\.google\.com\/)/i.test(
        rawVid,
      );
    const isDirectValidUrl = isHttp && (isDirectVideoFile || isVideoHost);

    const domainCheck = isOfficialManufacturerSource(rawVid, brandHint);
    const groundedOfficialMatch = groundingSources.some((g) => {
      if (!g.uri) return false;
      const gLower = `${g.title} ${g.uri}`.toLowerCase();
      return (
        g.uri === rawVid ||
        (gLower.includes(rawVid.toLowerCase()) &&
          (/sika|סיקה|טמבור|tambour|נירלט|nirlat|תרמוקיר|thermokir|termokir|כרמית|carmit|knauf|קנאוף|נשר|איטונג/.test(
            gLower,
          ) ||
            Boolean(safeBrand && gLower.includes(safeBrand.toLowerCase()))))
      );
    });

    const isOfficialSource = domainCheck.isOfficial || groundedOfficialMatch;
    const urlLower = rawVid.toLowerCase();
    const matchesProduct =
      groundedOfficialMatch ||
      domainCheck.isOfficial ||
      (safeBrand.length >= 2 && urlLower.includes(safeBrand.toLowerCase()));

    const evidenceOk =
      hasVerifiedManufacturerEvidence !== undefined ? hasVerifiedManufacturerEvidence : true;
    const verified = isDirectValidUrl && isOfficialSource && matchesProduct && evidenceOk;

    return {
      status: verified ? "VERIFIED" : "UNVERIFIED",
      url: rawVid,
      isDirectValidUrl,
      matchesProduct,
      isOfficialSource,
      sourceDomain: domain,
      reason: verified
        ? `סרטון הדרכה מאומת ממקור רשמי (${domain})`
        : !isDirectValidUrl
          ? "קישור סרטון אינו בפורמט וידאו תקין"
          : !evidenceOk
            ? "קישור סרטון קיים — טרם אומת כשייך רשמית ליצרן ולמוצר"
            : "קישור סרטון קיים אך ללא אימות ערוץ/מקור יצרן רשמי — מסומן UNVERIFIED",
    };
  };

  return {
    image: evaluateImage(),
    video: evaluateVideo(),
  };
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
  const naJustifications =
    cloudDoc?.notApplicableJustifications ||
    cloudDoc?.mediaAndDocs?.notApplicableJustifications ||
    {};

  // Validate weight strictly (Fix 1)
  const rawPreferredWeight =
    cloudDoc && cloudDoc.weightKg !== undefined && cloudDoc.weightKg > 0
      ? cloudDoc.weightKg
      : product.unitWeightKg;
  const fiveTonLogistics = computeFiveTonLogistics(rawPreferredWeight);
  const effectiveWeight = fiveTonLogistics.weightKg ?? 0;
  const hasWeight = fiveTonLogistics.isValidWeight;
  const hasUnit = Boolean(product.unitLabel && product.unitLabel.trim().length > 0);

  const conflicts: string[] = [];
  if (
    typeof product.unitWeightKg === "number" &&
    (product.unitWeightKg < 0 || Number.isNaN(product.unitWeightKg))
  ) {
    conflicts.push("ערך משקל שלילי או שגוי בגליון");
  }
  if (
    cloudDoc &&
    cloudDoc.weightKg > 0 &&
    typeof product.unitWeightKg === "number" &&
    product.unitWeightKg > 0 &&
    Math.abs(cloudDoc.weightKg - product.unitWeightKg) > 0.25 &&
    cloudDoc.workflowStatus !== "APPROVED"
  ) {
    conflicts.push(
      `סתירה במשקל בין הגליון (${product.unitWeightKg} ק״ג) להצעה (${cloudDoc.weightKg} ק״ג)`,
    );
  }
  if (catalogIndex.duplicateSkus.has(normalizeSku(product.sku))) {
    conflicts.push(`מק״ט כפול (${product.sku}) ב-מילון_לוגיסט`);
  }

  const weightConflict = conflicts.some((c) => c.includes("משקל"));
  const identityConflict = conflicts.some((c) => c.includes("מק״ט כפול"));

  // Anti-inference rule: commercial name / slang NEVER verifies manufacturer on its own
  const rawCatalogBrand = !isDistributorName(product.brand || "")
    ? (product.brand || "").trim()
    : "";
  const rawCloudManufacturer = !isDistributorName(cloudDoc?.manufacturer || "")
    ? (cloudDoc?.manufacturer || "").trim()
    : "";
  const detectedBrandCandidate = detectPreferredManufacturer(
    `${rawCloudManufacturer} ${rawCatalogBrand} ${product.name} ${combined}`,
  );
  const possibleManufacturer =
    rawCloudManufacturer || rawCatalogBrand || detectedBrandCandidate.manufacturer || "";

  // Extract candidate commercial alternative code/name from raw text (e.g. PL130)
  const cloudAltName = (
    cloudDoc?.commercialAltName ||
    cloudDoc?.mediaAndDocs?.commercialAltName ||
    ""
  ).trim();
  const altCodeMatch = combined.match(/\b([A-Z]{1,4}[- ]?\d{2,4}[A-Z]?)\b/);
  const candidateAltName = cloudAltName || altCodeMatch?.[1]?.trim() || "";

  // Official URLs verified in Cloud / targeted audit (raw spreadsheet URLs alone do NOT count as verified)
  const cloudTechUrl = (cloudDoc?.mediaAndDocs?.technicalSheetUrl || "").trim();
  const cloudGuideUrl = (cloudDoc?.mediaAndDocs?.installationGuideUrl || "").trim();
  const cloudOfficialPageUrl = (
    cloudDoc?.officialProductPageUrl ||
    cloudDoc?.mediaAndDocs?.officialProductPageUrl ||
    ""
  ).trim();
  const rawSheetTechUrl = (product.tdsUrl || "").trim();
  const rawSheetMfgUrl = (product.manufacturerUrl || "").trim();
  const techDocUrl = cloudTechUrl || rawSheetTechUrl;
  const guideUrl = cloudGuideUrl;
  const officialProductPageCandidate =
    cloudOfficialPageUrl || rawSheetMfgUrl || cloudTechUrl || rawSheetTechUrl;

  const imgRaw = (cloudDoc?.mediaAndDocs?.imageUrl || product.image || "").trim();
  const videoRaw = (
    cloudDoc?.mediaAndDocs?.videoUrl ||
    product.videoUrl ||
    product.mediaUrl ||
    ""
  ).trim();

  const brandHintForUrls = `${possibleManufacturer} ${product.name}`.trim();
  const groundingSources = cloudDoc?.groundingSources || [];
  const cloudVerifiedOfficialUrls = [
    cloudOfficialPageUrl,
    cloudTechUrl,
    cloudGuideUrl,
    ...groundingSources.map((g) => g.uri),
  ]
    .map((u) => (u || "").trim())
    .filter(
      (u) =>
        /^https?:\/\//i.test(u) && isOfficialManufacturerSource(u, brandHintForUrls).isOfficial,
    );

  const rawAllCandidateUrls = [
    cloudOfficialPageUrl,
    cloudTechUrl,
    cloudGuideUrl,
    rawSheetMfgUrl,
    rawSheetTechUrl,
    ...groundingSources.map((g) => g.uri),
  ]
    .map((u) => (u || "").trim())
    .filter((u) => /^https?:\/\//i.test(u));

  const globalCheckedAt = (
    cloudDoc?.lastVerifiedAt ||
    cloudDoc?.mediaAndDocs?.verifiedAt ||
    ""
  ).trim();

  // Per-field cloud audit records (from targeted search or cloud verification)
  const mfgAuditRec = getEffectiveCloudAuditRecord(cloudDoc, "manufacturer");
  const pageAuditRec = getEffectiveCloudAuditRecord(cloudDoc, "official_product_page");
  const tdsAuditRec = getEffectiveCloudAuditRecord(cloudDoc, "technical_sheet_pdf");
  const stdAuditRec = getEffectiveCloudAuditRecord(cloudDoc, "israeli_standard");
  const covAuditRec = getEffectiveCloudAuditRecord(cloudDoc, "coverage_and_mix");
  const appAuditRec = getEffectiveCloudAuditRecord(cloudDoc, "application_guide");
  const safAuditRec = getEffectiveCloudAuditRecord(cloudDoc, "safety_and_limits");
  const altAuditRec = getEffectiveCloudAuditRecord(cloudDoc, "commercial_alt_name");
  const relAuditRec = getEffectiveCloudAuditRecord(cloudDoc, "product_relationships");
  const imgAuditRec = getEffectiveCloudAuditRecord(cloudDoc, "product_image");
  const vidAuditRec = getEffectiveCloudAuditRecord(cloudDoc, "instructional_video");

  const hasVerifiedCloudDoc = Boolean(
    cloudDoc &&
    cloudDoc.verificationStatus === "VERIFIED" &&
    globalCheckedAt &&
    cloudVerifiedOfficialUrls.length > 0 &&
    Boolean(rawCloudManufacturer || rawCatalogBrand),
  );

  const hasVerifiedManufacturerField =
    (hasVerifiedCloudDoc && Boolean(rawCloudManufacturer || rawCatalogBrand)) ||
    (isFieldOfficiallyVerifiedInCloud(mfgAuditRec, brandHintForUrls) &&
      Boolean(mfgAuditRec?.value || rawCloudManufacturer));

  const verifiedManufacturer = hasVerifiedManufacturerField
    ? (mfgAuditRec?.value || rawCloudManufacturer || rawCatalogBrand || "").trim()
    : "";
  const verifiedSourceDomain =
    (cloudDoc?.mediaAndDocs?.sourceDomain || "").trim() ||
    extractDomainFromUrl(cloudVerifiedOfficialUrls[0] || "") ||
    extractDomainFromUrl(rawAllCandidateUrls[0] || "");

  // Strict media verification — requires verified manufacturer/product evidence (not inferred from sheet text)
  const imageFieldVerified = isFieldOfficiallyVerifiedInCloud(imgAuditRec, brandHintForUrls);
  const videoFieldVerified = isFieldOfficiallyVerifiedInCloud(vidAuditRec, brandHintForUrls);

  const mediaVerification = verifyProductMedia({
    product,
    imageUrl: imgRaw,
    videoUrl: videoRaw,
    detectedBrand: verifiedManufacturer || possibleManufacturer,
    commercialAltName: candidateAltName,
    officialTechUrl: cloudTechUrl || cloudOfficialPageUrl,
    hasVerifiedManufacturerEvidence: hasVerifiedCloudDoc || imageFieldVerified,
    groundingSources,
  });

  // For video specifically, allow dedicated video targeted verification if verified in fieldAuditRecords
  if (
    !hasVerifiedCloudDoc &&
    videoFieldVerified &&
    mediaVerification.video.status !== "VERIFIED" &&
    vidAuditRec?.value
  ) {
    const vidReCheck = verifyProductMedia({
      product,
      imageUrl: "",
      videoUrl: vidAuditRec.value,
      detectedBrand: verifiedManufacturer || possibleManufacturer,
      commercialAltName: candidateAltName,
      officialTechUrl: cloudTechUrl || cloudOfficialPageUrl,
      hasVerifiedManufacturerEvidence: true,
      groundingSources,
    });
    mediaVerification.video = vidReCheck.video;
  }

  const hasImage = mediaVerification.image.status !== "MISSING";
  const hasVideo = mediaVerification.video.status !== "MISSING";
  const hasImageVerified = mediaVerification.image.status === "VERIFIED";
  const hasVideoVerified = mediaVerification.video.status === "VERIFIED";

  const hasApplication =
    APPLICATION_RE.test(combined) || Boolean(product.applicationMethod?.trim());
  const hasSafetyOrStandard = SAFETY_OR_STD_RE.test(combined) || Boolean(product.standard?.trim());
  const stdExtractMatch = (product.standard || combined).match(
    /ת["״']?י\s*\d[\d,\sו-]*|EN\s*\d{3,5}[^\s|,]*/i,
  );
  const candidateStandard = (product.standard || stdExtractMatch?.[0] || "").trim();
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

  if (resolvedRels.unverifiedSkus.length > 0) {
    conflicts.push(
      `מק״טים משלימים שלא נמצאו בקטלוג החי: ${resolvedRels.unverifiedSkus.join(", ")}`,
    );
  }

  const verificationStatus: VerificationStatus = hasVerifiedCloudDoc
    ? "VERIFIED"
    : conflicts.length > 0
      ? "NEEDS_REVIEW"
      : "UNVERIFIED";

  const workflowStatus: EnrichmentWorkflowStatus = cloudDoc?.workflowStatus || "DRAFT";
  const isVerifiedSource = hasVerifiedCloudDoc;
  const hasManufacturerSource = rawAllCandidateUrls.length > 0;
  const hasOfficialManufacturerSource = cloudVerifiedOfficialUrls.length > 0;

  const verifiedRels = resolvedRels.all.filter((r) => r.verification_status === "VERIFIED");
  const hasUnverifiedRels =
    resolvedRels.unverifiedSkus.length > 0 ||
    resolvedRels.all.some((r) => r.verification_status !== "VERIFIED");

  const catalogCheckedAt = globalCheckedAt || "קטלוג מילון_לוגיסט חי";

  // Helper for building canonical field records with full provenance & anti-inflation NA rules
  const applyAuditOverride = (base: CanonicalFieldAuditRecord): CanonicalFieldAuditRecord => {
    const naJustification = hasValidNaJustification(naJustifications, base.key);
    if (naJustification) {
      return {
        ...base,
        status: "NOT_APPLICABLE",
        justification: naJustification,
        reason: `לא רלוונטי (מוצדק): ${naJustification}`,
      };
    }
    const cloudRec = getEffectiveCloudAuditRecord(cloudDoc, base.key);
    if (
      base.status !== "VERIFIED" &&
      cloudRec &&
      isFieldOfficiallyVerifiedInCloud(cloudRec, brandHintForUrls)
    ) {
      return {
        ...base,
        value: (cloudRec.value || base.value || base.possibleCandidate || "").trim(),
        status: "VERIFIED",
        source: cloudRec.source || verifiedSourceDomain || "מקור יצרן רשמי",
        ...(cloudRec.sourceUrl ? { sourceUrl: cloudRec.sourceUrl } : {}),
        sourceType: cloudRec.sourceType || "official_manufacturer",
        checkedAt: cloudRec.checkedAt || globalCheckedAt,
        reason: cloudRec.reason || "אומת בחיפוש ממוקד מול מקור יצרן רשמי",
      };
    }
    return base;
  };

  const officialPageCheck = isOfficialManufacturerSource(
    officialProductPageCandidate,
    brandHintForUrls,
  );
  const officialTdsCheck = isOfficialManufacturerSource(techDocUrl, brandHintForUrls);
  const isPdfUrl = /\.pdf(\?|$)/i.test(techDocUrl) || /tds|datasheet|מפרט/i.test(techDocUrl);

  const auditFields: CanonicalFieldAuditRecord[] = [
    applyAuditOverride({
      key: "full_product_name",
      label: "1. שם מוצר מלא",
      group: "catalog",
      value: (product.name || "").trim(),
      status: product.name && product.name.trim() ? "VERIFIED" : "MISSING",
      source: "מילון_לוגיסט (Google Sheets)",
      sourceType: product.name?.trim() ? "catalog_erp" : "none",
      checkedAt: catalogCheckedAt,
      reason: product.name?.trim() ? "שם מוצר רשמי מזוהה מתוך מילון_לוגיסט" : "חסר שם מוצר בקטלוג",
      searchable: true,
    }),
    applyAuditOverride({
      key: "internal_sku",
      label: '2. מק"ט פנימי',
      group: "catalog",
      value: (product.sku || "").trim(),
      status: identityConflict ? "CONFLICT" : product.sku?.trim() ? "VERIFIED" : "MISSING",
      source: "מילון_לוגיסט (Google Sheets)",
      sourceType: product.sku?.trim() ? "catalog_erp" : "none",
      checkedAt: catalogCheckedAt,
      reason: identityConflict
        ? `מק"ט כפול בקטלוג (${product.sku})`
        : product.sku?.trim()
          ? 'מק"ט פנימי מאומת במילון_לוגיסט'
          : 'חסר מק"ט',
      searchable: false,
    }),
    applyAuditOverride({
      key: "logistic_category",
      label: "3. קטגוריה לוגיסטית",
      group: "catalog",
      value: (product.category || "").trim(),
      status: product.category && product.category.trim() ? "VERIFIED" : "MISSING",
      source: "מילון_לוגיסט (Google Sheets)",
      sourceType: product.category?.trim() ? "catalog_erp" : "none",
      checkedAt: catalogCheckedAt,
      reason: product.category?.trim() ? "קטגוריה מוגדרת במילון_לוגיסט" : "חסרה קטגוריה לוגיסטית",
      searchable: false,
    }),
    applyAuditOverride({
      key: "unit_of_measure",
      label: "4. יחידת מידה",
      group: "catalog",
      value: (product.unitLabel || "").trim(),
      status: hasUnit ? "VERIFIED" : "MISSING",
      source: "מילון_לוגיסט (Google Sheets)",
      sourceType: hasUnit ? "catalog_erp" : "none",
      checkedAt: catalogCheckedAt,
      reason: hasUnit ? `יחידת מכירה: ${product.unitLabel}` : "חסרה יחידת מידה",
      searchable: false,
    }),
    applyAuditOverride({
      key: "unit_weight_logistics",
      label: "5. משקל יחידה וחישוב 5 טון",
      group: "catalog",
      value: hasWeight ? `${effectiveWeight} ק"ג` : "",
      status: weightConflict ? "CONFLICT" : hasWeight ? "VERIFIED" : "MISSING",
      source: "מילון_לוגיסט (Google Sheets)",
      sourceType: hasWeight ? "catalog_erp" : "none",
      checkedAt: catalogCheckedAt,
      reason: weightConflict
        ? "קיימת סתירה או ערך שגוי במשקל"
        : hasWeight
          ? fiveTonLogistics.note
          : fiveTonLogistics.errorReason || 'חסר משקל יחידה בק"ג',
      searchable: true,
    }),
    applyAuditOverride({
      key: "commercial_alt_name",
      label: "6. שם מוצר מסחרי חלופי / קוד דגם",
      group: "manufacturer",
      value: verifiedManufacturer && cloudAltName ? cloudAltName : "",
      ...(candidateAltName ? { possibleCandidate: candidateAltName } : {}),
      status:
        hasVerifiedManufacturerField && Boolean(cloudAltName)
          ? "VERIFIED"
          : candidateAltName
            ? "UNVERIFIED"
            : "MISSING",
      source:
        hasVerifiedManufacturerField && cloudAltName
          ? verifiedSourceDomain || "דף יצרן רשמי"
          : candidateAltName
            ? "טקסט מילון_לוגיסט (לא מאומת)"
            : "טרם אותר",
      sourceType:
        hasVerifiedManufacturerField && cloudAltName
          ? "official_manufacturer"
          : candidateAltName
            ? "unverified_text"
            : "none",
      checkedAt: altAuditRec?.checkedAt || globalCheckedAt || "טרם נבדק מול יצרן",
      reason:
        hasVerifiedManufacturerField && cloudAltName
          ? `שם/דגם מסחרי מאומת: ${cloudAltName}`
          : candidateAltName
            ? `מופיע שם/קוד מסחרי משוער ("${candidateAltName}") — טרם אומת רשמית`
            : "חסר שם מסחרי חלופי או קוד יצרן מאומת",
      searchable: true,
    }),
    applyAuditOverride({
      key: "manufacturer",
      label: "7. יצרן מאומת",
      group: "manufacturer",
      value: verifiedManufacturer,
      ...(possibleManufacturer ? { possibleCandidate: possibleManufacturer } : {}),
      status: verifiedManufacturer ? "VERIFIED" : possibleManufacturer ? "UNVERIFIED" : "MISSING",
      source: verifiedManufacturer
        ? mfgAuditRec?.source || verifiedSourceDomain || "אתר יצרן רשמי"
        : possibleManufacturer
          ? "התאמת שם/טקסט בקטלוג (לא מאומת)"
          : "חסר מקור",
      ...(mfgAuditRec?.sourceUrl
        ? { sourceUrl: mfgAuditRec.sourceUrl }
        : cloudOfficialPageUrl
          ? { sourceUrl: cloudOfficialPageUrl }
          : {}),
      sourceType: verifiedManufacturer
        ? "official_manufacturer"
        : possibleManufacturer
          ? "unverified_text"
          : "none",
      checkedAt: mfgAuditRec?.checkedAt || globalCheckedAt || "טרם אומת מול יצרן",
      reason: verifiedManufacturer
        ? `יצרן מאומת (${verifiedManufacturer}) עם מקור רשמי`
        : possibleManufacturer
          ? `זוהה יצרן אפשרי "${possibleManufacturer}" — אין להסיק יצרן ללא אימות רשמי`
          : "חסר זיהוי יצרן ומקור יצרן רשמי",
      searchable: true,
    }),
    applyAuditOverride({
      key: "official_product_page",
      label: "8. דף מוצר רשמי",
      group: "manufacturer",
      value:
        hasVerifiedCloudDoc && cloudOfficialPageUrl
          ? cloudOfficialPageUrl
          : isFieldOfficiallyVerifiedInCloud(pageAuditRec, brandHintForUrls)
            ? pageAuditRec?.value || ""
            : "",
      ...(officialProductPageCandidate ? { possibleCandidate: officialProductPageCandidate } : {}),
      status:
        (hasVerifiedCloudDoc && officialPageCheck.isOfficial) ||
        isFieldOfficiallyVerifiedInCloud(pageAuditRec, brandHintForUrls)
          ? "VERIFIED"
          : officialProductPageCandidate
            ? "UNVERIFIED"
            : "MISSING",
      source:
        hasVerifiedCloudDoc && officialPageCheck.isOfficial
          ? officialPageCheck.domain
          : officialProductPageCandidate
            ? officialPageCheck.domain || "קישור לא מאומת"
            : "חסר קישור",
      ...(officialProductPageCandidate ? { sourceUrl: officialProductPageCandidate } : {}),
      sourceType:
        hasVerifiedCloudDoc && officialPageCheck.isOfficial
          ? "official_manufacturer"
          : officialProductPageCandidate
            ? officialPageCheck.sourceType
            : "none",
      checkedAt: pageAuditRec?.checkedAt || globalCheckedAt || "טרם אומת",
      reason:
        hasVerifiedCloudDoc && officialPageCheck.isOfficial
          ? `דף מוצר רשמי מאומת (${officialPageCheck.domain})`
          : officialProductPageCandidate
            ? `${officialPageCheck.reason} — ממתין לאימות יצרן מלא`
            : "חסר קישור לדף מוצר רשמי באתר היצרן",
      searchable: true,
    }),
    applyAuditOverride({
      key: "technical_sheet_pdf",
      label: "9. מפרט טכני PDF (TDS)",
      group: "technical",
      value:
        (hasVerifiedCloudDoc && officialTdsCheck.isOfficial && isPdfUrl ? techDocUrl : "") ||
        (isFieldOfficiallyVerifiedInCloud(tdsAuditRec, brandHintForUrls)
          ? tdsAuditRec?.value || ""
          : ""),
      ...(techDocUrl ? { possibleCandidate: techDocUrl } : {}),
      status:
        (hasVerifiedCloudDoc && officialTdsCheck.isOfficial && isPdfUrl) ||
        isFieldOfficiallyVerifiedInCloud(tdsAuditRec, brandHintForUrls)
          ? "VERIFIED"
          : techDocUrl
            ? "UNVERIFIED"
            : "MISSING",
      source:
        hasVerifiedCloudDoc && officialTdsCheck.isOfficial
          ? officialTdsCheck.domain
          : techDocUrl
            ? officialTdsCheck.domain || "קישור לא מאומת"
            : "חסר PDF",
      ...(techDocUrl ? { sourceUrl: techDocUrl } : {}),
      sourceType:
        hasVerifiedCloudDoc && officialTdsCheck.isOfficial && isPdfUrl
          ? "official_manufacturer"
          : techDocUrl
            ? officialTdsCheck.sourceType
            : "none",
      checkedAt: tdsAuditRec?.checkedAt || globalCheckedAt || "טרם אומת",
      reason:
        hasVerifiedCloudDoc && officialTdsCheck.isOfficial && isPdfUrl
          ? `קובץ מפרט טכני רשמי מאומת (${officialTdsCheck.domain})`
          : techDocUrl
            ? "קיים קישור טכני — אינו מאומת כ-PDF רשמי של היצרן עבור מק״ט זה"
            : "חסר דף נתונים טכניים PDF מאומת",
      searchable: true,
    }),
    applyAuditOverride({
      key: "israeli_standard",
      label: "10. תקן ישראלי / בינלאומי",
      group: "technical",
      value:
        isVerifiedSource && candidateStandard
          ? candidateStandard
          : isFieldOfficiallyVerifiedInCloud(stdAuditRec, brandHintForUrls)
            ? stdAuditRec?.value || ""
            : "",
      ...(candidateStandard ? { possibleCandidate: candidateStandard } : {}),
      status:
        (isVerifiedSource && Boolean(candidateStandard)) ||
        isFieldOfficiallyVerifiedInCloud(stdAuditRec, brandHintForUrls)
          ? "VERIFIED"
          : candidateStandard
            ? "UNVERIFIED"
            : "MISSING",
      source:
        isVerifiedSource && candidateStandard
          ? verifiedSourceDomain || "דף יצרן רשמי"
          : candidateStandard
            ? "טקסט מילון_לוגיסט (לא מאומת)"
            : "חסר תקן",
      sourceType:
        isVerifiedSource && candidateStandard
          ? "official_manufacturer"
          : candidateStandard
            ? "unverified_text"
            : "none",
      checkedAt: stdAuditRec?.checkedAt || globalCheckedAt || "טרם אומת",
      reason:
        isVerifiedSource && candidateStandard
          ? `תקן מאומת מול מקור יצרן: ${candidateStandard}`
          : candidateStandard
            ? `מוזכר תקן בטקסט ("${candidateStandard}") — אסור להציג תקן ללא התאמה רשמית למוצר`
            : "חסר תקן ישראלי מאומת למוצר",
      searchable: true,
    }),
    applyAuditOverride({
      key: "coverage_and_mix",
      label: "11. כושר כיסוי, עובי ויחס ערבוב",
      group: "technical",
      value:
        isVerifiedSource && hasCoverageOrRatio
          ? (product.coverageNote || product.mixRatio || "קיים מפרט כיסוי וערבוב מאומת").trim()
          : isFieldOfficiallyVerifiedInCloud(covAuditRec, brandHintForUrls)
            ? covAuditRec?.value || ""
            : "",
      ...(hasCoverageOrRatio
        ? { possibleCandidate: product.coverageNote || product.mixRatio || "קיים בטקסט הקטלוג" }
        : {}),
      status:
        (isVerifiedSource && hasCoverageOrRatio) ||
        isFieldOfficiallyVerifiedInCloud(covAuditRec, brandHintForUrls)
          ? "VERIFIED"
          : hasCoverageOrRatio
            ? "UNVERIFIED"
            : "MISSING",
      source:
        isVerifiedSource && hasCoverageOrRatio
          ? verifiedSourceDomain || "דף יצרן רשמי"
          : hasCoverageOrRatio
            ? "טקסט מילון_לוגיסט (לא מאומת)"
            : "חסר נתון",
      sourceType:
        isVerifiedSource && hasCoverageOrRatio
          ? "official_manufacturer"
          : hasCoverageOrRatio
            ? "unverified_text"
            : "none",
      checkedAt: covAuditRec?.checkedAt || globalCheckedAt || "טרם אומת",
      reason:
        isVerifiedSource && hasCoverageOrRatio
          ? "נתוני כיסוי, עובי וערבוב אומתו מול היצרן"
          : hasCoverageOrRatio
            ? "נתוני כיסוי/ערבוב קיימים בטקסט — טרם אומתו מדף יצרן רשמי"
            : "חסרים נתוני כושר כיסוי ויחס ערבוב",
      searchable: true,
    }),
    applyAuditOverride({
      key: "application_guide",
      label: "12. הוראות יישום והכנת תשתית",
      group: "technical",
      value:
        isVerifiedSource && hasApplication
          ? (product.applicationMethod || "הוראות יישום והכנת תשתית מאומתות").trim()
          : isFieldOfficiallyVerifiedInCloud(appAuditRec, brandHintForUrls)
            ? appAuditRec?.value || ""
            : "",
      ...(hasApplication
        ? { possibleCandidate: product.applicationMethod || "טקסט יישום קיים במילון" }
        : {}),
      status:
        (isVerifiedSource && hasApplication) ||
        isFieldOfficiallyVerifiedInCloud(appAuditRec, brandHintForUrls)
          ? "VERIFIED"
          : hasApplication
            ? "UNVERIFIED"
            : "MISSING",
      source:
        isVerifiedSource && hasApplication
          ? verifiedSourceDomain || "דף יצרן רשמי"
          : hasApplication
            ? "טקסט מילון_לוגיסט (לא מאומת)"
            : "חסר מידע",
      sourceType:
        isVerifiedSource && hasApplication
          ? "official_manufacturer"
          : hasApplication
            ? "unverified_text"
            : "none",
      checkedAt: appAuditRec?.checkedAt || globalCheckedAt || "טרם אומת",
      reason:
        isVerifiedSource && hasApplication
          ? "הוראות יישום והכנת תשתית מאומתות"
          : hasApplication
            ? "טקסט יישום קיים ללא מקור יצרן רשמי מאומת"
            : "חסרות הוראות יישום והכנת תשתית",
      searchable: true,
    }),
    applyAuditOverride({
      key: "safety_and_limits",
      label: "13. אזהרות בטיחות והגבלות שימוש",
      group: "technical",
      value:
        isVerifiedSource && hasCriticalSafety
          ? cloudDoc?.salesEngine?.contraindications?.join(" · ") || "אזהרות והגבלות מאומתות"
          : isFieldOfficiallyVerifiedInCloud(safAuditRec, brandHintForUrls)
            ? safAuditRec?.value || ""
            : "",
      ...(hasCriticalSafety ? { possibleCandidate: "אזהרות קיימות בטקסט הקטלוג" } : {}),
      status:
        (isVerifiedSource && hasCriticalSafety) ||
        isFieldOfficiallyVerifiedInCloud(safAuditRec, brandHintForUrls)
          ? "VERIFIED"
          : hasCriticalSafety
            ? "UNVERIFIED"
            : "MISSING",
      source:
        isVerifiedSource && hasCriticalSafety
          ? verifiedSourceDomain || "דף יצרן רשמי"
          : hasCriticalSafety
            ? "טקסט מילון_לוגיסט (לא מאומת)"
            : "חסר מידע",
      sourceType:
        isVerifiedSource && hasCriticalSafety
          ? "official_manufacturer"
          : hasCriticalSafety
            ? "unverified_text"
            : "none",
      checkedAt: safAuditRec?.checkedAt || globalCheckedAt || "טרם אומת",
      reason:
        isVerifiedSource && hasCriticalSafety
          ? "אזהרות בטיחות והגבלות אומתו מול מקור יצרן"
          : hasCriticalSafety
            ? "קיימות אזהרות בטקסט — טרם אומתו מול הוראות יצרן"
            : "חסרות אזהרות בטיחות והגבלות יישום",
      searchable: true,
    }),
    applyAuditOverride({
      key: "product_relationships",
      label: "14. מוצרי חובה ומשלימים",
      group: "relationships",
      value:
        resolvedRels.all.length > 0 && !hasUnverifiedRels && verifiedRels.length > 0
          ? `${resolvedRels.required.length} חובה · ${resolvedRels.complementary.length} משלימים`
          : isFieldOfficiallyVerifiedInCloud(relAuditRec, brandHintForUrls)
            ? relAuditRec?.value || ""
            : "",
      ...(resolvedRels.all.length > 0
        ? {
            possibleCandidate: `${resolvedRels.required.length} חובה · ${resolvedRels.complementary.length} משלימים (ללא מקור יצרן מאומת)`,
          }
        : {}),
      status:
        resolvedRels.unverifiedSkus.length > 0
          ? "CONFLICT"
          : (resolvedRels.all.length > 0 && !hasUnverifiedRels && verifiedRels.length > 0) ||
              isFieldOfficiallyVerifiedInCloud(relAuditRec, brandHintForUrls)
            ? "VERIFIED"
            : resolvedRels.all.length > 0
              ? "UNVERIFIED"
              : "MISSING",
      source:
        verifiedRels.length > 0 && !hasUnverifiedRels
          ? verifiedSourceDomain || "מפרט יצרן מאומת + מילון_לוגיסט"
          : resolvedRels.all.length > 0
            ? "אזכור טקסטואלי ללא אימות יצרן"
            : "חסר שיוך",
      sourceType:
        verifiedRels.length > 0 && !hasUnverifiedRels
          ? "official_manufacturer"
          : resolvedRels.all.length > 0
            ? "unverified_text"
            : "none",
      checkedAt: relAuditRec?.checkedAt || globalCheckedAt || "טרם אומת",
      reason:
        resolvedRels.unverifiedSkus.length > 0
          ? `מק"טים לא מאומתים בקטלוג: ${resolvedRels.unverifiedSkus.join(", ")}`
          : resolvedRels.all.length > 0 && !hasUnverifiedRels && verifiedRels.length > 0
            ? `${verifiedRels.length} קשרי חובה/משלימים מאומתים מול מקור יצרן`
            : resolvedRels.all.length > 0
              ? "זוהו מק״טים בטקסט — חובה להציג מקור יצרן שמוכיח את הקשר"
              : "חסר שיוך מוצרי חובה ומשלימים",
      searchable: true,
    }),
    applyAuditOverride({
      key: "product_image",
      label: "15. תמונת מוצר תואמת",
      group: "media",
      value: hasImageVerified ? imgRaw : "",
      ...(hasImage && !hasImageVerified ? { possibleCandidate: imgRaw } : {}),
      status: hasImageVerified ? "VERIFIED" : hasImage ? "UNVERIFIED" : "MISSING",
      source: hasImageVerified
        ? mediaVerification.image.sourceDomain || "מקור יצרן רשמי"
        : hasImage
          ? mediaVerification.image.sourceDomain || "קישור לא מאומת"
          : "חסרה תמונה",
      ...(imgRaw ? { sourceUrl: imgRaw } : {}),
      sourceType: hasImageVerified
        ? "official_manufacturer"
        : hasImage
          ? isOfficialManufacturerSource(imgRaw, brandHintForUrls).sourceType
          : "none",
      checkedAt: imgAuditRec?.checkedAt || globalCheckedAt || "טרם אומת",
      reason: mediaVerification.image.reason,
      searchable: true,
    }),
    applyAuditOverride({
      key: "instructional_video",
      label: "16. סרטון הדרכה רשמי",
      group: "media",
      value: hasVideoVerified ? videoRaw : "",
      ...(hasVideo && !hasVideoVerified ? { possibleCandidate: videoRaw } : {}),
      status: hasVideoVerified ? "VERIFIED" : hasVideo ? "UNVERIFIED" : "MISSING",
      source: hasVideoVerified
        ? mediaVerification.video.sourceDomain || "ערוץ יצרן רשמי"
        : hasVideo
          ? mediaVerification.video.sourceDomain || "קישור וידאו לא מאומת"
          : "חסר סרטון",
      ...(videoRaw ? { sourceUrl: videoRaw } : {}),
      sourceType: hasVideoVerified
        ? "official_manufacturer"
        : hasVideo
          ? isOfficialManufacturerSource(videoRaw, brandHintForUrls).sourceType
          : "none",
      checkedAt: vidAuditRec?.checkedAt || globalCheckedAt || "טרם אומת",
      reason: mediaVerification.video.reason,
      searchable: true,
    }),
  ];

  const auditFieldsMap = {} as Record<CanonicalAuditFieldKey, CanonicalFieldAuditRecord>;
  for (const rec of auditFields) {
    auditFieldsMap[rec.key] = rec;
  }

  const totalAuditFields = auditFields.length; // Always 16 — NOT_APPLICABLE NEVER shrinks denominator
  const verifiedFieldsCount = auditFields.filter((f) => f.status === "VERIFIED").length;
  const catalogPopulatedCount = auditFields.filter(
    (f) => Boolean(f.value.trim()) || Boolean(f.possibleCandidate?.trim()),
  ).length;

  const CATALOG_COMPLETENESS = Math.round((catalogPopulatedCount / totalAuditFields) * 100);
  const MANUFACTURER_VERIFICATION = Math.round((verifiedFieldsCount / totalAuditFields) * 100);
  let FINAL_KNOWLEDGE_SCORE = Math.round(
    0.8 * MANUFACTURER_VERIFICATION +
      0.2 * Math.min(CATALOG_COMPLETENESS, MANUFACTURER_VERIFICATION),
  );
  if (conflicts.length > 0 && FINAL_KNOWLEDGE_SCORE >= 100) {
    FINAL_KNOWLEDGE_SCORE = 95;
  }

  // Legacy 9-pillar breakdown kept honest and aligned (never marks NA as earned unless justified; never inflates)
  const rawEvaluations: Array<{
    key: EnrichmentScoreComponentKey;
    label: string;
    weightPct: number;
    completenessRatio: number;
    verifiedRatio: number;
    status: FieldAuditStatus;
    verified: boolean;
    reason: string;
  }> = [
    {
      key: "identity",
      label: "1. זיהוי מוצר ויצרן",
      weightPct: 10,
      completenessRatio: (product.sku && product.name ? 0.5 : 0) + (possibleManufacturer ? 0.5 : 0),
      verifiedRatio: identityConflict
        ? 0
        : (product.sku && product.name ? 0.5 : 0) + (verifiedManufacturer ? 0.5 : 0),
      status: identityConflict
        ? "CONFLICT"
        : verifiedManufacturer && product.sku && product.name
          ? "VERIFIED"
          : possibleManufacturer
            ? "UNVERIFIED"
            : "MISSING",
      verified: !identityConflict && Boolean(product.sku && product.name && verifiedManufacturer),
      reason: auditFieldsMap.manufacturer.reason,
    },
    {
      key: "weight_unit",
      label: "2. משקל, יחידה ומידות",
      weightPct: 10,
      completenessRatio: weightConflict ? 0 : (hasWeight ? 0.7 : 0) + (hasUnit ? 0.3 : 0),
      verifiedRatio: weightConflict ? 0 : (hasWeight ? 0.7 : 0) + (hasUnit ? 0.3 : 0),
      status: weightConflict ? "CONFLICT" : !hasWeight || !hasUnit ? "MISSING" : "VERIFIED",
      verified: !weightConflict && hasWeight && hasUnit,
      reason: auditFieldsMap.unit_weight_logistics.reason,
    },
    {
      key: "technical_std",
      label: "3. מפרט טכני ותקנים",
      weightPct: 20,
      completenessRatio:
        (hasSpec ? 0.5 : 0) + (hasSafetyOrStandard ? 0.25 : 0) + (hasCoverageOrRatio ? 0.25 : 0),
      verifiedRatio:
        (auditFieldsMap.technical_sheet_pdf.status === "VERIFIED" ? 0.4 : 0) +
        (auditFieldsMap.israeli_standard.status === "VERIFIED" ? 0.3 : 0) +
        (auditFieldsMap.coverage_and_mix.status === "VERIFIED" ? 0.3 : 0),
      status:
        auditFieldsMap.israeli_standard.status === "VERIFIED" &&
        auditFieldsMap.coverage_and_mix.status === "VERIFIED"
          ? "VERIFIED"
          : hasSpec || candidateStandard || hasCoverageOrRatio
            ? "UNVERIFIED"
            : "MISSING",
      verified:
        auditFieldsMap.israeli_standard.status === "VERIFIED" &&
        auditFieldsMap.coverage_and_mix.status === "VERIFIED",
      reason: auditFieldsMap.israeli_standard.reason,
    },
    {
      key: "surface_application",
      label: "4. הכנת תשתית ויישום",
      weightPct: 15,
      completenessRatio:
        (hasApplication ? 0.65 : 0) + (/הכנה|תשתית|חובה_לפני|פריימר/.test(combined) ? 0.35 : 0),
      verifiedRatio: auditFieldsMap.application_guide.status === "VERIFIED" ? 1 : 0,
      status: auditFieldsMap.application_guide.status,
      verified: auditFieldsMap.application_guide.status === "VERIFIED",
      reason: auditFieldsMap.application_guide.reason,
    },
    {
      key: "safety_limits",
      label: "5. בטיחות והגבלות",
      weightPct: 10,
      completenessRatio: (hasCriticalSafety ? 0.7 : 0) + (hasSafetyOrStandard ? 0.3 : 0),
      verifiedRatio: auditFieldsMap.safety_and_limits.status === "VERIFIED" ? 1 : 0,
      status: auditFieldsMap.safety_and_limits.status,
      verified: auditFieldsMap.safety_and_limits.status === "VERIFIED",
      reason: auditFieldsMap.safety_and_limits.reason,
    },
    {
      key: "relationships",
      label: "6. מוצרים משלימים וחובה",
      weightPct: 15,
      completenessRatio:
        resolvedRels.all.length === 0 ? 0 : resolvedRels.unverifiedSkus.length > 0 ? 0.5 : 1,
      verifiedRatio:
        resolvedRels.all.length === 0 || verifiedRels.length === 0
          ? 0
          : verifiedRels.length / (resolvedRels.all.length + resolvedRels.unverifiedSkus.length),
      status: auditFieldsMap.product_relationships.status,
      verified: auditFieldsMap.product_relationships.status === "VERIFIED",
      reason: auditFieldsMap.product_relationships.reason,
    },
    {
      key: "sources_verification",
      label: "7. מקורות ואימות",
      weightPct: 10,
      completenessRatio:
        (hasOfficialManufacturerSource ? 0.65 : hasManufacturerSource ? 0.3 : 0) +
        (isVerifiedSource ? 0.35 : 0),
      verifiedRatio:
        (auditFieldsMap.official_product_page.status === "VERIFIED" ? 0.5 : 0) +
        (auditFieldsMap.technical_sheet_pdf.status === "VERIFIED" ? 0.3 : 0) +
        (isVerifiedSource ? 0.2 : 0),
      status:
        auditFieldsMap.official_product_page.status === "VERIFIED" && isVerifiedSource
          ? "VERIFIED"
          : hasManufacturerSource
            ? "UNVERIFIED"
            : "MISSING",
      verified: auditFieldsMap.official_product_page.status === "VERIFIED" && isVerifiedSource,
      reason: auditFieldsMap.official_product_page.reason,
    },
    {
      key: "media",
      label: "8. תמונה וסרטון הדרכה",
      weightPct: 5,
      completenessRatio: (hasImage ? 0.5 : 0) + (hasVideo ? 0.5 : 0),
      verifiedRatio: (hasImageVerified ? 0.5 : 0) + (hasVideoVerified ? 0.5 : 0),
      status:
        !hasImage && !hasVideo
          ? "MISSING"
          : hasImageVerified && hasVideoVerified
            ? "VERIFIED"
            : "UNVERIFIED",
      verified: hasImageVerified && hasVideoVerified,
      reason: `${mediaVerification.image.reason} · ${mediaVerification.video.reason}`,
    },
    {
      key: "sales_slang",
      label: "9. ידע מכירתי וסלנג",
      weightPct: 5,
      completenessRatio:
        (hasHebrewSlang ? 0.4 : 0) +
        (hasArabicKeywords ? 0.3 : 0) +
        (cloudDoc?.salesEngine?.solutionPitch ? 0.3 : hasSpec ? 0.2 : 0),
      verifiedRatio: isVerifiedSource
        ? (hasHebrewSlang ? 0.4 : 0) +
          (hasArabicKeywords ? 0.3 : 0) +
          (cloudDoc?.salesEngine?.solutionPitch ? 0.3 : 0)
        : 0,
      status:
        !hasHebrewSlang || !hasArabicKeywords
          ? "MISSING"
          : isVerifiedSource && Boolean(cloudDoc?.salesEngine?.solutionPitch)
            ? "VERIFIED"
            : "UNVERIFIED",
      verified:
        hasHebrewSlang &&
        hasArabicKeywords &&
        Boolean(cloudDoc?.salesEngine?.solutionPitch) &&
        isVerifiedSource,
      reason:
        hasHebrewSlang && hasArabicKeywords
          ? isVerifiedSource
            ? "כולל סלנג עברית, ערבית וידע נציג מאומת"
            : "סלנג וערבית קיימים ללא אימות מקור יצרן"
          : "חסר סלנג / ערבית / ידע מכירתי",
    },
  ];

  const fieldStatuses = {} as Record<EnrichmentScoreComponentKey, FieldStatusRecord>;
  let allApplicableVerified = true;

  const components: WeightedScoreComponent[] = rawEvaluations.map((ev) => {
    const naJustification = hasValidNaJustification(naJustifications, ev.key);
    const completenessPct = Math.round(ev.completenessRatio * 100);
    if (naJustification) {
      fieldStatuses[ev.key] = {
        status: "NOT_APPLICABLE",
        label: ev.label,
        reason: `לא רלוונטי (מוצדק): ${naJustification}`,
        justification: naJustification,
      };
      return {
        key: ev.key,
        label: ev.label,
        weightPct: ev.weightPct,
        earnedPct: 0, // NOT_APPLICABLE never inflates earned score
        completenessPct,
        verified: false,
        applicable: false,
        status: "NOT_APPLICABLE",
        reason: `לא רלוונטי (מוצדק): ${naJustification}`,
        justification: naJustification,
      };
    }

    fieldStatuses[ev.key] = {
      status: ev.status,
      label: ev.label,
      reason: ev.reason,
    };

    const earnedPct = Number(
      (ev.weightPct * Math.min(1, Math.max(0, ev.verifiedRatio))).toFixed(2),
    );
    if (!ev.verified || ev.status !== "VERIFIED") {
      allApplicableVerified = false;
    }

    return {
      key: ev.key,
      label: ev.label,
      weightPct: ev.weightPct,
      earnedPct,
      completenessPct,
      verified: ev.verified,
      applicable: true,
      status: ev.status,
      reason: ev.reason,
    };
  });

  const completenessScore = CATALOG_COMPLETENESS;
  const sourceVerificationScore = Math.round(
    (auditFieldsMap.manufacturer.status === "VERIFIED" ? 30 : 0) +
      (auditFieldsMap.official_product_page.status === "VERIFIED" ? 35 : 0) +
      (auditFieldsMap.technical_sheet_pdf.status === "VERIFIED" ? 20 : 0) +
      (isVerifiedSource ? 15 : 0),
  );

  const productRelationshipScore =
    resolvedRels.all.length === 0 || verifiedRels.length === 0
      ? 0
      : Math.max(
          0,
          Math.min(
            100,
            Math.round(
              (verifiedRels.reduce((acc, r) => acc + (r.confidence_score || 80), 0) /
                verifiedRels.length) *
                (verifiedRels.length /
                  (resolvedRels.all.length + resolvedRels.unverifiedSkus.length)),
            ),
          ),
        );

  const finalKnowledgeScore = FINAL_KNOWLEDGE_SCORE;
  const manufacturerVerificationScore = MANUFACTURER_VERIFICATION;
  const catalogCompletenessScore = CATALOG_COMPLETENESS;

  // Legacy 5x20 compatibility breakdown
  const weightScore = hasWeight ? 20 : 0;
  let applicationScore = 0;
  if (auditFieldsMap.application_guide.status === "VERIFIED") applicationScore += 10;
  if (auditFieldsMap.israeli_standard.status === "VERIFIED") applicationScore += 10;
  let slangAndCompScore = 0;
  if (hasHebrewSlang && isVerifiedSource) slangAndCompScore += 7;
  if (hasArabicKeywords && isVerifiedSource) slangAndCompScore += 6;
  if (verifiedRels.length > 0) slangAndCompScore += 7;
  let mediaScore = 0;
  if (hasImageVerified) mediaScore += 12;
  if (hasVideoVerified) mediaScore += 8;
  let specScore = 0;
  if (auditFieldsMap.technical_sheet_pdf.status === "VERIFIED") specScore += 10;
  if (auditFieldsMap.coverage_and_mix.status === "VERIFIED") specScore += 5;
  if (auditFieldsMap.israeli_standard.status === "VERIFIED") specScore += 5;

  const missingGaps: GapType[] = [];
  if (!hasWeight) missingGaps.push("weight");
  if (auditFieldsMap.application_guide.status !== "VERIFIED") missingGaps.push("application");
  if (!hasHebrewSlang || !hasArabicKeywords) missingGaps.push("slang");
  if (!hasImageVerified) missingGaps.push("image");
  if (!hasVideoVerified) missingGaps.push("video");
  if (
    auditFieldsMap.technical_sheet_pdf.status !== "VERIFIED" ||
    auditFieldsMap.israeli_standard.status !== "VERIFIED"
  ) {
    missingGaps.push("spec");
  }

  const gapLabels: string[] = auditFields
    .filter((f) => f.status === "MISSING" || f.status === "UNVERIFIED" || f.status === "CONFLICT")
    .slice(0, 6)
    .map(
      (f) =>
        `${f.label.replace(/^\d+\.\s*/, "")}: ${f.status === "MISSING" ? "חסר" : f.status === "CONFLICT" ? "סתירה" : "לא מאומת"}`,
    );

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
    finalKnowledgeScore >= 85 &&
    verificationStatus === "VERIFIED" &&
    resolvedRels.unverifiedSkus.length === 0 &&
    conflicts.length === 0;

  const baseProduct: BaseProductInfo = {
    sku: product.sku,
    name: product.name,
    category: product.category || "כללי",
    unitLabel: product.unitLabel || "יחידה",
    weightKg: fiveTonLogistics.weightKg,
    relationship_type: "BASE",
  };

  return {
    score: finalKnowledgeScore,
    CATALOG_COMPLETENESS,
    MANUFACTURER_VERIFICATION,
    FINAL_KNOWLEDGE_SCORE,
    catalogCompletenessScore,
    manufacturerVerificationScore,
    verifiedFieldsCount,
    totalAuditFields,
    completenessScore,
    sourceVerificationScore,
    productRelationshipScore,
    finalKnowledgeScore,
    ...(possibleManufacturer ? { possibleManufacturer } : {}),
    ...(verifiedManufacturer ? { verifiedManufacturer } : {}),
    ...(candidateAltName ? { commercialAltName: candidateAltName } : {}),
    auditFields,
    auditFieldsMap,
    weighted: {
      CATALOG_COMPLETENESS,
      MANUFACTURER_VERIFICATION,
      FINAL_KNOWLEDGE_SCORE,
      verifiedFieldsCount,
      totalAuditFields,
      completenessScore,
      sourceReliabilityScore: sourceVerificationScore,
      sourceVerificationScore,
      relationshipMatchScore: productRelationshipScore,
      productRelationshipScore,
      totalScore: finalKnowledgeScore,
      finalKnowledgeScore,
      allApplicableVerified,
      components,
    },
    fieldStatuses,
    conflicts,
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
      hasImageVerified,
      hasVideoVerified,
      hasSpec,
      hasManufacturerSource,
      hasOfficialManufacturerSource,
      hasRelationships: resolvedRels.all.length > 0,
      hasUnverifiedRequired,
      hasNoKnowledge,
    },
    missingGaps,
    gapLabels,
    unitsToFiveTons: fiveTonLogistics.firstCraneUnit,
    palletMaxUnits: fiveTonLogistics.palletMaxUnits,
    firstCraneUnit: fiveTonLogistics.firstCraneUnit,
    fiveTonLogistics,
    fiveTonNote: fiveTonLogistics.note,
    baseProduct,
    requiredProducts: resolvedRels.required,
    complementaryProducts: resolvedRels.complementary,
    unverifiedProducts: resolvedRels.unverifiedItems,
    verifiedComplementary,
    requiredRelationships: resolvedRels.required,
    complementaryRelationships: resolvedRels.complementary,
    unverifiedSkus: resolvedRels.unverifiedSkus,
    mediaAndDocs: {
      imageUrl: hasImage ? imgRaw : "",
      videoUrl: hasVideo ? videoRaw : "",
      technicalSheetUrl: techDocUrl,
      installationGuideUrl: guideUrl,
      sourceDomain: verifiedSourceDomain,
      verifiedAt: isVerifiedSource ? globalCheckedAt : "",
      ...(officialProductPageCandidate
        ? { officialProductPageUrl: officialProductPageCandidate }
        : {}),
      ...(candidateAltName ? { commercialAltName: candidateAltName } : {}),
      ...(Object.keys(naJustifications).length > 0
        ? { notApplicableJustifications: naJustifications }
        : {}),
    },
    mediaVerification,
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
    let totalSourceScore = 0;
    let enrichedSuccessCount = 0;
    let verifiedFullKnowledgeCount = 0;
    let verifiedProducts = 0;
    let unverifiedProducts = 0;
    let productsAt100Percent = 0;
    let withGapsCount = 0;
    let verifiedManufacturerSourcesCount = 0;
    let missingWeight = 0;
    let missingApplication = 0;
    let missingSlang = 0;
    let missingImage = 0;
    let missingVideo = 0;
    let missingSpec = 0;
    let missingRelationshipsCount = 0;
    let missingMandatoryRelationships = 0;
    let missingComplementaryRelationships = 0;

    for (const p of list) {
      const norm = normalizeSku(p.sku);
      const cloudDoc = options?.cloudDocsBySku?.[norm];
      const storedRelationships = options?.relationshipsByBaseSku?.[norm];
      const m = computeProductMetrics(p, catalog, {
        catalogIndex,
        ...(cloudDoc ? { cloudDoc } : {}),
        ...(storedRelationships ? { storedRelationships } : {}),
      });
      totalScore += m.FINAL_KNOWLEDGE_SCORE;
      totalSourceScore += m.MANUFACTURER_VERIFICATION;

      if (m.verificationStatus === "VERIFIED" && m.conflicts.length === 0) {
        verifiedProducts++;
      } else {
        unverifiedProducts++;
      }
      if (m.FINAL_KNOWLEDGE_SCORE === 100) {
        productsAt100Percent++;
      }
      if (m.isEnrichedSuccess) {
        enrichedSuccessCount++;
        verifiedFullKnowledgeCount++;
      }
      if (
        m.missingGaps.length > 0 ||
        !m.flags.hasRelationships ||
        m.verificationStatus !== "VERIFIED" ||
        m.conflicts.length > 0
      ) {
        withGapsCount++;
      }
      if (m.flags.hasOfficialManufacturerSource && m.verificationStatus === "VERIFIED") {
        verifiedManufacturerSourcesCount++;
      }
      if (!m.flags.hasWeight) missingWeight++;
      if (!m.flags.hasApplication) missingApplication++;
      if (!m.flags.hasHebrewSlang || !m.flags.hasArabicKeywords) missingSlang++;
      if (!m.flags.hasImageVerified) missingImage++;
      if (!m.flags.hasVideoVerified) missingVideo++;
      if (!m.flags.hasSpec) missingSpec++;
      if (!m.flags.hasRelationships) missingRelationshipsCount++;
      if (m.flags.hasUnverifiedRequired || m.requiredProducts.length === 0) {
        missingMandatoryRelationships++;
      }
      if (m.complementaryProducts.length === 0) {
        missingComplementaryRelationships++;
      }
    }

    const totalSkus = list.length;
    const avgScore = totalSkus > 0 ? Math.round(totalScore / totalSkus) : 0;
    const categorySourceScore = totalSkus > 0 ? Math.round(totalSourceScore / totalSkus) : 0;
    const enrichmentSuccessRate =
      totalSkus > 0 ? Math.round((verifiedFullKnowledgeCount / totalSkus) * 100) : 0;

    return {
      category: name,
      totalSkus,
      avgScore,
      categoryKnowledgeScore: avgScore,
      categorySourceScore,
      enrichedSuccessCount,
      enrichmentSuccessRate,
      verifiedFullKnowledgeCount,
      verifiedProducts,
      unverifiedProducts,
      productsAt100Percent,
      withGapsCount,
      verifiedManufacturerSourcesCount,
      missingWeight,
      missingApplication,
      missingSlang,
      missingImage,
      missingVideo,
      missingSpec,
      missingRelationshipsCount,
      missingMandatoryRelationships,
      missingComplementaryRelationships,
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
    metrics.auditFieldsMap.application_guide.status === "VERIFIED"
      ? metrics.auditFieldsMap.application_guide.value
      : appMatch?.[1]?.trim() ||
        product.applicationMethod ||
        "לא אומתו הוראות יישום מול דף יצרן — יש להפנות לדף היצרן הרשמי.";

  const safetyText =
    metrics.auditFieldsMap.safety_and_limits.status === "VERIFIED"
      ? metrics.auditFieldsMap.safety_and_limits.value
      : warnMatch?.[1]?.trim() ||
        (metrics.auditFieldsMap.israeli_standard.status === "VERIFIED"
          ? `עומד ב${metrics.auditFieldsMap.israeli_standard.value} · בדוק תאימות תשתית לפני יישום.`
          : "טרם אומתו תקן ואזהרות יצרן רשמיות למוצר זה.");

  const salesEngine: SalesEngineLayer = storedSales || {
    whatItDoes: `${product.name} (${product.category}) — פתרון מקצועי לעבודות שטח ב${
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
    mandatorySummary: requiredNames || "אין מוצר חובה מאומת — פעל לפי הוראות היצרן",
    complementarySummary: compNames || "טרם שויכו מוצרים משלימים מאומתים מהאינדקס",
    solutionPitch: `עבור ${product.name} מומלץ לוודא הכנת תשתית תקינה (${appText})${
      requiredNames ? ` ולשלב: ${requiredNames}` : ""
    }${compNames ? `. כדאי לבדוק התאמה למשלימים: ${compNames}.` : "."}`,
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
      metrics.auditFieldsMap.coverage_and_mix.status === "VERIFIED"
        ? metrics.auditFieldsMap.coverage_and_mix.value
        : covMatch?.[1]?.trim() ||
          product.coverageNote ||
          "טרם אומת כושר כיסוי למ״ר מול דף יצרן רשמי.",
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
    nameRaw?: string;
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
    const existsInCatalog = Boolean(liveCatalog.find((p) => skusMatch(p.sku, cleanSku)));

    // Fix 6 Check 1: Verify name consistency with catalog if pasted block specifies a name
    const providedName = (params.nameRaw || "").trim();
    let nameMatchesCatalog = true;
    let nameMismatchNote: string | undefined;
    if (catalogProduct && providedName) {
      const catTokens = catalogProduct.name
        .toLowerCase()
        .split(/[\s\-_/,.()]+/)
        .filter((t) => t.length >= 2);
      const provTokens = providedName
        .toLowerCase()
        .split(/[\s\-_/,.()]+/)
        .filter((t) => t.length >= 2);
      const overlap = provTokens.filter((t) => catTokens.includes(t));
      if (provTokens.length >= 2 && overlap.length === 0) {
        nameMatchesCatalog = false;
        nameMismatchNote = `שם שדווח ("${providedName}") סותר את השם בקטלוג ("${catalogProduct.name}")`;
      }
    }

    // Fix 6 Check 2: Parse weight strictly from dedicated weight field (never pull dimensions/spec numbers)
    const rawWeightTrimmed = params.weightRaw.trim();
    const numericWeightMatch = rawWeightTrimmed.match(/^-?\d+(?:\.\d+)?(?:\s*ק["״']?ג|\s*kg)?$/i);
    const parsedStrictWeight = numericWeightMatch
      ? Number(rawWeightTrimmed.replace(/[^\d.-]/g, ""))
      : NaN;
    const weightFromFieldValid =
      Number.isFinite(parsedStrictWeight) && parsedStrictWeight > 0 && parsedStrictWeight <= 25000;
    const weightKg = weightFromFieldValid
      ? Math.round(parsedStrictWeight * 100) / 100
      : !rawWeightTrimmed && catalogProduct?.unitWeightKg && catalogProduct.unitWeightKg > 0
        ? catalogProduct.unitWeightKg
        : 0;
    const weightValid = weightKg > 0;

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

    // Fix 6 Check 3 & 4: Separate Required vs Complementary & isolate unverified SKUs strictly!
    const requiredExtracted = extractCatalogSkuReferences(reqClean, cleanSku, liveCatalog, {
      allowBareSkus: true,
    });
    const compExtracted = extractCatalogSkuReferences(compClean, cleanSku, liveCatalog, {
      allowBareSkus: true,
    });

    const requiredSkuSet = new Set(requiredExtracted.verified.map((r) => normalizeSku(r.sku)));
    const verifiedComplementaryOnly = compExtracted.verified.filter(
      (c) => !requiredSkuSet.has(normalizeSku(c.sku)),
    );

    const technicalSheetUrl = extractUrlValue(params.tdsRaw);
    const installationGuideUrl = extractUrlValue(params.guideRaw);
    const imageUrl = extractUrlValue(params.imageRaw);
    const videoUrl = extractUrlValue(params.videoRaw);

    const officialSheetCheck = isOfficialManufacturerSource(
      technicalSheetUrl || installationGuideUrl,
      `${manufacturer} ${catalogProduct?.name || ""}`,
    );
    const isOfficialSource = officialSheetCheck.isOfficial;
    const sourceDomain =
      officialSheetCheck.domain || extractDomainFromUrl(technicalSheetUrl || installationGuideUrl);

    const unverifiedSkus = Array.from(
      new Set([...requiredExtracted.unverified, ...compExtracted.unverified]),
    );
    const unverifiedProducts: UnverifiedProductItem[] = [
      ...requiredExtracted.unverified.map((badSku) => ({
        sku: badSku,
        rawText: badSku,
        relationship_type: "REQUIRED" as const,
        reason: "מק״ט חובה אינו קיים בקטלוג החי (מילון_לוגיסט)",
        verification_status: "UNVERIFIED" as const,
      })),
      ...compExtracted.unverified.map((badSku) => ({
        sku: badSku,
        rawText: badSku,
        relationship_type: "COMPLEMENTARY" as const,
        reason: "מק״ט משלים אינו קיים בקטלוג החי (מילון_לוגיסט)",
        verification_status: "UNVERIFIED" as const,
      })),
    ];

    const requiredSkus = requiredExtracted.verified.map((r) => {
      const reqVerified = isOfficialSource;
      if (!reqVerified) {
        unverifiedProducts.push({
          sku: r.sku,
          rawText: r.name,
          relationship_type: "REQUIRED",
          reason: "מוצר חובה ללא מקור יצרן רשמי",
          verification_status: "UNVERIFIED",
        });
      }
      return {
        sku: r.sku,
        name: r.name,
        reason: reqVerified
          ? "מוצר חובה מאומת מול מקור יצרן"
          : "מוצר חובה שסומן בקלט — דורש מקור יצרן רשמי",
        verificationStatus: (reqVerified ? "VERIFIED" : "UNVERIFIED") as VerificationStatus,
      };
    });

    // Keep verificationSources SEPARATE from clean techSpec
    const techSegments: string[] = [];
    if (manufacturer) techSegments.push(`יצרן: ${manufacturer}`);
    if (specClean) techSegments.push(`מפרט: ${specClean}`);
    if (appClean) techSegments.push(`יישום והכנה: ${appClean}`);
    if (requiredExtracted.verified.length > 0) {
      techSegments.push(`חובה_לפני: ${requiredExtracted.verified.map((v) => v.tag).join(", ")}`);
    }
    if (verifiedComplementaryOnly.length > 0) {
      techSegments.push(`משלימים: ${verifiedComplementaryOnly.map((v) => v.tag).join(", ")}`);
    }
    const logistics = computeFiveTonLogistics(weightKg);
    if (
      logistics.isValidWeight &&
      logistics.firstCraneUnit !== null &&
      logistics.palletMaxUnits !== null
    ) {
      techSegments.push(
        `לוגיסטיקה: משקל יח׳ ${weightKg} ק״ג (עד ${logistics.palletMaxUnits} יח׳ פלטה עלי; מ-${logistics.firstCraneUnit} יח׳ מנוף חכמת)`,
      );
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
      techSpec: techSegments.join(" | "),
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

    const blockReasons: string[] = [];
    if (!existsInCatalog) blockReasons.push("מק״ט לא קיים ב-מילון_לוגיסט");
    if (!nameMatchesCatalog && nameMismatchNote) blockReasons.push(nameMismatchNote);
    if (unverifiedSkus.length > 0) {
      blockReasons.push(`מק״טים משלימים לא מאומתים: ${unverifiedSkus.join(", ")}`);
    }
    if (!isOfficialSource) {
      blockReasons.push("חסר מקור יצרן רשמי מאומת — חסום לכתיבה אוטומטית");
    }
    const autoWriteBlocked = blockReasons.length > 0;

    results.push({
      sku: cleanSku,
      officialName: catalogProduct?.name || `מק״ט ${cleanSku} (לא נמצא ב-מילון_לוגיסט)`,
      existsInCatalog,
      nameMatchesCatalog,
      ...(nameMismatchNote ? { nameMismatchNote } : {}),
      manufacturer,
      weightKg,
      weightValid,
      slangAndArabic: slangClean,
      techSpec: techSegments.join(" | "),
      enrichedText,
      imageUrl,
      videoUrl,
      technicalSheetUrl,
      installationGuideUrl,
      sourceDomain,
      verificationSources: {
        technicalSheetUrl,
        installationGuideUrl,
        manufacturerUrl: technicalSheetUrl,
        sourceDomain,
        isOfficialSource,
      },
      verifiedComplementary: verifiedComplementaryOnly,
      requiredSkus,
      unverifiedSkus,
      unverifiedProducts,
      autoWriteBlocked,
      blockReasons,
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
          nameRaw: String(rec["name"] ?? rec["officialName"] ?? rec["שם"] ?? rec["שם_מוצר"] ?? ""),
          manufacturerRaw: String(rec["manufacturer"] ?? rec["יצרן"] ?? ""),
          weightRaw: String(rec["weightKg"] ?? rec["משקל"] ?? rec["משקל_יח_קג"] ?? ""),
          slangRaw: String(rec["slang"] ?? rec["סלנג"] ?? rec["slang_arabic"] ?? ""),
          specRaw: String(rec["techSpec"] ?? rec["מפרט"] ?? rec["standard"] ?? ""),
          appRaw: String(rec["application"] ?? rec["יישום"] ?? ""),
          reqRaw: String(rec["required"] ?? rec["חובה"] ?? rec["מוצרי_חובה"] ?? ""),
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
      const nameCol = headers.findIndex(
        (h) => h === "שם" || h.includes("שם מוצר") || h.includes("name"),
      );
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
          nameRaw: nameCol >= 0 ? row[nameCol] || "" : "",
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
      nameRaw: extractFieldFromBlock(block, ["שם_מוצר", "שם מוצר", "שם", "productName"]),
      manufacturerRaw: extractFieldFromBlock(block, ["יצרן", "manufacturer"]),
      weightRaw: extractFieldFromBlock(block, [
        "משקל_יח_קג",
        "משקל יחידה",
        "משקל יח׳",
        "משקל",
        "weightKg",
      ]),
      slangRaw: extractFieldFromBlock(block, ["סלנג_וערבית", "סלנג ומילות מפתח", "סלנג", "ערבית"]),
      specRaw: extractFieldFromBlock(block, [
        "תקן_ומפרט",
        "מפרט טכני ותקן",
        "מפרט טכני",
        "מפרט",
        "תקן",
      ]),
      appRaw: extractFieldFromBlock(block, [
        "יישום_ובטיחות",
        "שיטת יישום ובטיחות",
        "שיטת יישום",
        "יישום",
        "הכנת תשתית",
      ]),
      reqRaw: extractFieldFromBlock(block, ["מוצרי_חובה", "מוצר חובה", "חובה_לפני", "חובה לפני"]),
      compRaw: extractFieldFromBlock(block, ["משלימים_מאומתים", "מוצרים משלימים", "משלימים"]),
      tdsRaw: extractFieldFromBlock(block, [
        "technicalSheetUrl",
        "manufacturerUrl",
        "דף יצרן",
        "דף טכני",
      ]),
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
      nameRaw: extractFieldFromBlock(trimmed, ["שם_מוצר", "שם מוצר", "שם", "productName"]),
      manufacturerRaw: extractFieldFromBlock(trimmed, ["יצרן", "manufacturer"]),
      weightRaw: extractFieldFromBlock(trimmed, [
        "משקל_יח_קג",
        "משקל יחידה",
        "משקל יח׳",
        "משקל",
        "weightKg",
      ]),
      slangRaw: extractFieldFromBlock(trimmed, ["סלנג_וערבית", "סלנג", "ערבית"]),
      specRaw:
        extractFieldFromBlock(trimmed, ["תקן_ומפרט", "מפרט טכני ותקן", "מפרט טכני", "מפרט"]) ||
        trimmed,
      appRaw: extractFieldFromBlock(trimmed, ["יישום_ובטיחות", "שיטת יישום ובטיחות", "יישום"]),
      reqRaw: extractFieldFromBlock(trimmed, ["מוצרי_חובה", "מוצר חובה", "חובה_לפני", "חובה לפני"]),
      compRaw: extractFieldFromBlock(trimmed, ["משלימים_מאומתים", "מוצרים משלימים", "משלימים"]),
      tdsRaw: extractFieldFromBlock(trimmed, [
        "technicalSheetUrl",
        "manufacturerUrl",
        "דף יצרן",
        "דף טכני",
      ]),
      guideRaw: extractFieldFromBlock(trimmed, ["installationGuideUrl"]),
      imageRaw: extractFieldFromBlock(trimmed, ["imageUrl", "תמונה"]),
      videoRaw: extractFieldFromBlock(trimmed, ["videoUrl", "סרטון"]),
      snippet: trimmed,
    });
  }

  return results;
}
