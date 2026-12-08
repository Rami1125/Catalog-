// ============================================================================
// Product Relationship & Smart Complement Engine
// Single Source of Truth: מילון_לוגיסט (Never invents SKUs or unverified matches)
// ============================================================================

import { normalizeSku, skusMatch, type Product } from "./sku";
import { TECHNICAL_RULES_BY_SKU } from "./technicalRules";
import type {
  AuditSourceType,
  CatalogIntegrityAlert,
  ProductCloudEnrichmentDoc,
  ProductRelationship,
  RelationshipType,
  UnverifiedProductItem,
  VerificationStatus,
} from "@/types/enrichment";

export const PREFERRED_MANUFACTURERS = [
  "Sika",
  "סיקה",
  "תרמוקיר",
  "כרמית מיסטר פיקס",
  "טמבור",
  "נירלט",
  "Knauf",
  "קנאוף",
  "נשר",
  "איטונג",
  "פזקר",
  "ביטום",
  "וינקלר",
] as const;

export interface CatalogIndex {
  byNormalizedSku: Map<string, Product>;
  alerts: CatalogIntegrityAlert[];
  duplicateSkus: Set<string>;
}

export interface SmartComplementSolution {
  baseSku: string;
  baseName: string;
  requiredProducts: ProductRelationship[];
  complementaryProducts: ProductRelationship[];
  unverifiedReferences: string[];
  noMatchMessage: string | null;
}

export const OFFICIAL_MANUFACTURER_DOMAINS = [
  "sika.com",
  "isr.sika.com",
  "termokir.co.il",
  "thermokir.co.il",
  "carmit-mrfix.com",
  "carmit.co.il",
  "mrfix.co.il",
  "tambour.co.il",
  "nirlat.com",
  "knauf.co.il",
  "knauf.com",
  "nesher.co.il",
  "ytong.co.il",
  "pazkar.co.il",
  "bitum.co.il",
  "winkler-israel.com",
  "winklerchimica.com",
  "bgbond.co.il",
  "b-gtech.com",
  "makita.co.il",
  "bosch-professional.com",
  "dewalt.co.il",
  "sii.org.il",
  "standards.org.il",
  "mapei.com",
  "weber.co.il",
  "saint-gobain.co.il",
] as const;

export const DISTRIBUTOR_AND_RESELLER_DOMAINS = [
  "h-saban.co.il",
  "ksp.co.il",
  "ace.co.il",
  "homecenter.co.il",
  "zap.co.il",
  "diy.co.il",
  "yad2.co.il",
  "amazon.com",
  "ebay.com",
  "aliexpress.com",
  "facebook.com",
  "instagram.com",
] as const;

export const SEARCH_ENGINE_DOMAINS = [
  "google.com",
  "google.co.il",
  "bing.com",
  "duckduckgo.com",
  "search.yahoo.com",
  "vertexaisearch.cloud.google.com",
] as const;

const BRAND_DOMAIN_HINTS: ReadonlyArray<{ brandRe: RegExp; domainTokens: string[] }> = [
  { brandRe: /\bsika\b|סיקה/i, domainTokens: ["sika"] },
  { brandRe: /תרמוקיר|thermokir|termokir/i, domainTokens: ["termokir", "thermokir"] },
  { brandRe: /כרמית|מיסטר\s*פיקס|mr\.?\s*fix/i, domainTokens: ["carmit", "mrfix"] },
  { brandRe: /טמבור|tambour/i, domainTokens: ["tambour"] },
  { brandRe: /נירלט|nirlat/i, domainTokens: ["nirlat"] },
  { brandRe: /\bknauf\b|קנאוף/i, domainTokens: ["knauf"] },
  { brandRe: /נשר|nesher/i, domainTokens: ["nesher"] },
  { brandRe: /איטונג|ytong/i, domainTokens: ["ytong"] },
  { brandRe: /פזקר|pazkar/i, domainTokens: ["pazkar"] },
  { brandRe: /ביטום|bitum/i, domainTokens: ["bitum"] },
  { brandRe: /וינקלר|winkler/i, domainTokens: ["winkler"] },
  { brandRe: /בי\s*ג['׳]?י|bg\s*bond/i, domainTokens: ["bgbond", "b-gtech"] },
];

export function extractDomainFromUrl(url: string): string {
  const cleaned = (url || "").trim();
  if (!cleaned) return "";
  try {
    return new URL(cleaned).hostname.replace(/^www\./i, "").toLowerCase();
  } catch {
    return "";
  }
}

export function isOfficialManufacturerSource(
  url: string,
  brandHint = "",
): { isOfficial: boolean; sourceType: AuditSourceType; domain: string; reason: string } {
  const cleaned = (url || "").trim();
  if (!/^https?:\/\//i.test(cleaned)) {
    return {
      isOfficial: false,
      sourceType: "none",
      domain: "",
      reason: "חסר קישור HTTP/HTTPS תקני למקור יצרן",
    };
  }
  const domain = extractDomainFromUrl(cleaned);
  if (!domain || !domain.includes(".")) {
    return {
      isOfficial: false,
      sourceType: "none",
      domain: "",
      reason: "כתובת דומיין אינה תקינה",
    };
  }

  if (SEARCH_ENGINE_DOMAINS.some((d) => domain === d || domain.endsWith(`.${d}`))) {
    return {
      isOfficial: false,
      sourceType: "search_result",
      domain,
      reason: `תוצאה ממנוע חיפוש (${domain}) אינה מהווה אימות יצרן`,
    };
  }

  if (DISTRIBUTOR_AND_RESELLER_DOMAINS.some((d) => domain === d || domain.endsWith(`.${d}`))) {
    return {
      isOfficial: false,
      sourceType: "distributor_site",
      domain,
      reason: `אתר משווק/חנות (${domain}) אינו מקור יצרן רשמי`,
    };
  }

  const matchedKnown = OFFICIAL_MANUFACTURER_DOMAINS.some(
    (d) => domain === d || domain.endsWith(`.${d}`),
  );
  if (matchedKnown) {
    return {
      isOfficial: true,
      sourceType: "official_manufacturer",
      domain,
      reason: `מקור יצרן/תקן רשמי (${domain})`,
    };
  }

  if (brandHint.trim()) {
    for (const entry of BRAND_DOMAIN_HINTS) {
      if (entry.brandRe.test(brandHint) && entry.domainTokens.some((tok) => domain.includes(tok))) {
        return {
          isOfficial: true,
          sourceType: "official_manufacturer",
          domain,
          reason: `דומיין תואם יצרן רשמי (${domain})`,
        };
      }
    }
  }

  return {
    isOfficial: false,
    sourceType: "distributor_site",
    domain,
    reason: `הקישור (${domain}) אינו מזוהה כדומיין יצרן או תקן רשמי`,
  };
}

export function detectPreferredManufacturer(text: string): {
  manufacturer: string;
  isPreferred: boolean;
} {
  const normalized = (text || "").trim();
  if (!normalized) return { manufacturer: "", isPreferred: false };

  const patterns: Array<{ re: RegExp; canonical: string }> = [
    { re: /\bsika\b|סיקה/i, canonical: "Sika" },
    { re: /תרמוקיר|thermokir/i, canonical: "תרמוקיר" },
    { re: /כרמית|מיסטר\s*פיקס|mr\.?\s*fix/i, canonical: "כרמית מיסטר פיקס" },
    { re: /טמבור|tambour/i, canonical: "טמבור" },
    { re: /נירלט|nirlat/i, canonical: "נירלט" },
    { re: /\bknauf\b|קנאוף/i, canonical: "Knauf" },
    { re: /נשר|nesher/i, canonical: "נשר" },
    { re: /איטונג|ytong/i, canonical: "איטונג" },
    { re: /פזקר|pazkar/i, canonical: "פזקר" },
    { re: /ביטום|bitum/i, canonical: "ביטום" },
    { re: /וינקלר|winckelmann|winkler/i, canonical: "וינקלר" },
  ];

  for (const entry of patterns) {
    if (entry.re.test(normalized)) {
      return { manufacturer: entry.canonical, isPreferred: true };
    }
  }
  return { manufacturer: "", isPreferred: false };
}

export function normalizeProductNameTokens(name: string): string[] {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\u0590-\u05FF\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !/^\d+$/.test(t));
}

export function buildCatalogIndex(catalog: Product[]): CatalogIndex {
  const byNormalizedSku = new Map<string, Product>();
  const skuCount = new Map<string, number>();
  const alerts: CatalogIntegrityAlert[] = [];
  const duplicateSkus = new Set<string>();
  const nameBuckets = new Map<string, Product[]>();

  for (const product of catalog) {
    const norm = normalizeSku(product.sku);
    if (!norm) {
      alerts.push({
        type: "missing_sku",
        sku: "",
        message: `מוצר "${product.name}" מופיע ללא מק״ט תקין ב-מילון_לוגיסט.`,
      });
      continue;
    }

    const prevCount = skuCount.get(norm) ?? 0;
    skuCount.set(norm, prevCount + 1);
    if (prevCount >= 1) {
      duplicateSkus.add(norm);
    } else {
      byNormalizedSku.set(norm, product);
    }

    const signature = normalizeProductNameTokens(product.name).slice(0, 4).join(" ");
    if (signature.length >= 6) {
      const bucket = nameBuckets.get(signature) ?? [];
      bucket.push(product);
      nameBuckets.set(signature, bucket);
    }
  }

  for (const dupSku of duplicateSkus) {
    alerts.push({
      type: "duplicate_sku",
      sku: dupSku,
      message: `זוהה מק״ט כפול באינדקס מילון_לוגיסט: ${dupSku} — נדרשת בדיקה ידנית לפני אישור.`,
    });
  }

  for (const [, bucket] of nameBuckets) {
    if (bucket.length > 1) {
      const distinctSkus = Array.from(new Set(bucket.map((b) => normalizeSku(b.sku))));
      if (distinctSkus.length > 1) {
        const first = bucket[0]!;
        alerts.push({
          type: "similar_names",
          sku: first.sku,
          message: `שמות דומים במק״טים שונים (${distinctSkus.join(", ")}) עבור "${first.name}" — מניעת מיזוג אוטומטי.`,
          relatedSkus: distinctSkus,
        });
      }
    }
  }

  return { byNormalizedSku, alerts, duplicateSkus };
}

export function lookupCatalogProduct(
  index: CatalogIndex,
  candidateSku: unknown,
): Product | undefined {
  const norm = normalizeSku(candidateSku);
  if (!norm) return undefined;
  const direct = index.byNormalizedSku.get(norm);
  if (direct) return direct;
  if (/^\d+$/.test(norm)) {
    const stripped = norm.replace(/^0+/, "");
    for (const [k, prod] of index.byNormalizedSku.entries()) {
      if (/^\d+$/.test(k) && k.replace(/^0+/, "") === stripped) {
        return prod;
      }
    }
  }
  return undefined;
}

export function makeRelationshipId(baseSku: string, relatedSku: string): string {
  return `${normalizeSku(baseSku)}__${normalizeSku(relatedSku)}`;
}

/**
 * Strict primer rule:
 * Never blindly mark primer as REQUIRED for every sealant.
 * Primer is REQUIRED only when verified manufacturer instructions or explicit substrate condition mandate it.
 */
export function isPrimerMandatedForSubstrate(
  product: Product,
  candidateRelated: Product,
  textCorpus: string,
): { mandated: boolean; condition: string } {
  const relText = `${candidateRelated.name} ${candidateRelated.category}`.toLowerCase();
  const isPrimer = /פריימר|יסוד|בטונקונטקט|מקשר/.test(relText);
  if (!isPrimer) {
    return { mandated: false, condition: "" };
  }

  const normalizedCorpus = textCorpus.toLowerCase();
  const rule = TECHNICAL_RULES_BY_SKU[normalizeSku(product.sku)];
  const ruleNotes = rule ? rule.criticalNotes.join(" ") : "";
  const combined = `${normalizedCorpus} ${ruleNotes.toLowerCase()}`;

  // Require explicit verified instruction linking primer to a concrete substrate condition
  if (
    /חובת\s*(?:מריחת\s*)?פריימר|חובה\s*פריימר|בטונקונטקט\s*על\s*בטון|תשתית\s*בטון\s*חלק|תשתית\s*סופגת/.test(
      combined,
    )
  ) {
    const conditionMatch = combined.match(
      /(?:על\s*(?:גבי\s*)?(?:קירות|תקרות|תשתית)?\s*בטון[^|.,]*|תשתית\s*סופגת[^|.,]*|בטון\s*חלק[^|.,]*)/i,
    );
    return {
      mandated: true,
      condition: conditionMatch?.[0]?.trim() || "נדרש בתשתית בטון חלקה או סופגת לפי הוראת היצרן",
    };
  }

  return {
    mandated: false,
    condition: "נדרש רק בתשתית סופגת / מאובקת / חלקה לפי הוראת יצרן — לא אוטומטי",
  };
}

export function sanitizeStoredRelationships(
  relationships: ProductRelationship[],
  catalogIndex: CatalogIndex,
): ProductRelationship[] {
  const result: ProductRelationship[] = [];
  const seen = new Set<string>();

  for (const rel of relationships) {
    const baseNorm = normalizeSku(rel.base_sku);
    const relNorm = normalizeSku(rel.related_sku);
    if (!baseNorm || !relNorm || skusMatch(baseNorm, relNorm)) continue;

    const targetProduct = lookupCatalogProduct(catalogIndex, relNorm);
    const id = rel.id || makeRelationshipId(baseNorm, relNorm);
    if (seen.has(id)) continue;
    seen.add(id);

    const officialDocCheck = isOfficialManufacturerSource(
      rel.technical_document_source || "",
      rel.manufacturer_source || "",
    );
    const hasVerifiedTimestamp = Boolean(rel.last_verified_at && rel.last_verified_at.trim());
    const hasValidManufacturer = Boolean(
      rel.manufacturer_source &&
      rel.manufacturer_source.trim() &&
      !/ח\.?\s*סבן|saban/i.test(rel.manufacturer_source),
    );

    // Required products or items missing from catalog cannot hold VERIFIED status without official proof
    let verificationStatus: VerificationStatus;
    if (!targetProduct) {
      verificationStatus = "UNVERIFIED";
    } else if (
      rel.relationship_type === "REQUIRED" &&
      (!officialDocCheck.isOfficial || !hasVerifiedTimestamp || !hasValidManufacturer)
    ) {
      verificationStatus = "UNVERIFIED";
    } else if (
      rel.verification_status === "VERIFIED" &&
      (!officialDocCheck.isOfficial || !hasVerifiedTimestamp || !hasValidManufacturer)
    ) {
      verificationStatus = "UNVERIFIED";
    } else {
      verificationStatus = rel.verification_status;
    }

    result.push({
      ...rel,
      id,
      base_sku: baseNorm,
      related_sku: targetProduct ? targetProduct.sku : relNorm,
      related_name: targetProduct
        ? targetProduct.name
        : rel.related_name || `מק״ט ${relNorm} (חסר באינדקס)`,
      verification_status: verificationStatus,
    });
  }

  return result;
}

function resolveOfficialSourceForProduct(
  product: Product,
  cloudDoc?: ProductCloudEnrichmentDoc,
): {
  docUrl: string;
  isOfficialSource: boolean;
  isOfficialCloudSource: boolean;
  domain: string;
} {
  const cloudCandidates = [
    cloudDoc?.officialProductPageUrl || "",
    cloudDoc?.mediaAndDocs?.officialProductPageUrl || "",
    cloudDoc?.mediaAndDocs?.technicalSheetUrl || "",
    cloudDoc?.mediaAndDocs?.installationGuideUrl || "",
    ...(cloudDoc?.groundingSources?.map((g) => g.uri) || []),
  ]
    .map((u) => u.trim())
    .filter((u) => /^https?:\/\//i.test(u));

  const sheetCandidates = [product.tdsUrl || "", product.manufacturerUrl || ""]
    .map((u) => u.trim())
    .filter((u) => /^https?:\/\//i.test(u));

  const rawCloudMfg =
    cloudDoc?.manufacturer && !/ח\.?\s*סבן|saban/i.test(cloudDoc.manufacturer)
      ? cloudDoc.manufacturer
      : "";
  const rawCatalogBrand =
    product.brand && !/ח\.?\s*סבן|saban/i.test(product.brand) ? product.brand : "";
  const brandHint = `${rawCloudMfg} ${rawCatalogBrand} ${product.name}`.trim();

  for (const candidate of cloudCandidates) {
    const check = isOfficialManufacturerSource(candidate, brandHint);
    if (check.isOfficial) {
      return {
        docUrl: candidate,
        isOfficialSource: true,
        isOfficialCloudSource: true,
        domain: check.domain,
      };
    }
  }

  for (const candidate of sheetCandidates) {
    const check = isOfficialManufacturerSource(candidate, brandHint);
    if (check.isOfficial) {
      return {
        docUrl: candidate,
        isOfficialSource: true,
        isOfficialCloudSource: false,
        domain: check.domain,
      };
    }
  }

  const firstHttp = cloudCandidates[0] || sheetCandidates[0] || "";
  return {
    docUrl: firstHttp,
    isOfficialSource: false,
    isOfficialCloudSource: false,
    domain: extractDomainFromUrl(firstHttp),
  };
}

function buildRuleAndTextRelationships(
  product: Product,
  catalogIndex: CatalogIndex,
  cloudDoc?: ProductCloudEnrichmentDoc,
): {
  relationships: ProductRelationship[];
  unverifiedSkus: string[];
  unverifiedItems: UnverifiedProductItem[];
} {
  const baseNorm = normalizeSku(product.sku);
  const corpus = [
    product.techSpec || "",
    product.applicationMethod || "",
    product.coverageNote || "",
    cloudDoc?.enrichedText || "",
  ]
    .filter(Boolean)
    .join(" | ");

  const relationships: ProductRelationship[] = [];
  const seenRelSkus = new Set<string>();
  const unverifiedSkus: string[] = [];
  const unverifiedItems: UnverifiedProductItem[] = [];

  const sourceInfo = resolveOfficialSourceForProduct(product, cloudDoc);
  const explicitCloudMfg =
    cloudDoc?.manufacturer && !/ח\.?\s*סבן|saban/i.test(cloudDoc.manufacturer)
      ? cloudDoc.manufacturer.trim()
      : "";
  const explicitCatalogBrand =
    product.brand && !/ח\.?\s*סבן|saban/i.test(product.brand) ? product.brand.trim() : "";
  const hasVerifiedManufacturerName = Boolean(explicitCloudMfg || explicitCatalogBrand);
  const detectedMfg =
    explicitCloudMfg ||
    explicitCatalogBrand ||
    detectPreferredManufacturer(`${product.name} ${corpus}`).manufacturer ||
    "";
  const checkedAt = (cloudDoc?.lastVerifiedAt || cloudDoc?.mediaAndDocs?.verifiedAt || "").trim();
  const hasOfficialCloudProof =
    sourceInfo.isOfficialCloudSource &&
    Boolean(sourceInfo.docUrl) &&
    cloudDoc?.verificationStatus === "VERIFIED" &&
    Boolean(checkedAt) &&
    hasVerifiedManufacturerName;

  // 1. Domain Engineering Rules (TECHNICAL_RULES_BY_SKU) matched strictly against live catalog
  const rule = TECHNICAL_RULES_BY_SKU[baseNorm];
  if (rule) {
    for (const companion of rule.mandatoryCompanions) {
      if (!companion.sku) continue;
      const catalogMatch = lookupCatalogProduct(catalogIndex, companion.sku);
      if (!catalogMatch) {
        unverifiedSkus.push(companion.sku);
        unverifiedItems.push({
          sku: companion.sku,
          rawText: companion.name || companion.sku,
          relationship_type: /חובה/.test(companion.reason) ? "REQUIRED" : "COMPLEMENTARY",
          reason: "מק״ט מוגדר בכלל טכני אך חסר בקטלוג החי (מילון_לוגיסט)",
          verification_status: "UNVERIFIED",
        });
        continue;
      }
      const relKey = normalizeSku(catalogMatch.sku);
      if (seenRelSkus.has(relKey)) continue;
      seenRelSkus.add(relKey);

      const isMandated = /חובה/.test(companion.reason);
      // REQUIRED products MUST have verified official manufacturer proof (not raw unverified text)
      const isVerifiedRel = hasOfficialCloudProof;

      relationships.push({
        id: makeRelationshipId(baseNorm, catalogMatch.sku),
        base_sku: product.sku,
        related_sku: catalogMatch.sku,
        related_name: catalogMatch.name,
        relationship_type: isMandated ? "REQUIRED" : "COMPLEMENTARY",
        relationship_reason: companion.reason,
        application_condition: isMandated
          ? "חובה הנדסית לפי נוהל היישום של היצרן"
          : "משלים מערכת מומלץ לביצוע תקני",
        manufacturer_source: detectedMfg,
        technical_document_source: sourceInfo.docUrl,
        confidence_score: isVerifiedRel ? 92 : 65,
        verification_status: isVerifiedRel ? "VERIFIED" : "UNVERIFIED",
        last_verified_at: isVerifiedRel ? checkedAt : "",
      });
    }
  }

  // 2. Verified SKU tags embedded in structured tags (never blindly infer REQUIRED from random prose)
  const skuTagRe =
    /(?:\[[^\]\n]*\|\s*מק["״']?ט\s*[:#-]?\s*(\d{3,12})\s*\]|(?:מק["״']?ט|SKU)\s*[:#-]?\s*(\d{3,12}))/gi;
  let match: RegExpExecArray | null;
  while ((match = skuTagRe.exec(corpus)) !== null) {
    const candidate = normalizeSku(match[1] || match[2] || "");
    if (!candidate || skusMatch(candidate, baseNorm)) continue;

    const localPrefix = corpus.slice(Math.max(0, match.index - 45), match.index);
    const structuredMandatoryContext = /(?:מוצרי_חובה|חובה_לפני)\s*:\s*[^|]*$/i.test(localPrefix);

    const catalogMatch = lookupCatalogProduct(catalogIndex, candidate);
    if (!catalogMatch) {
      if (!unverifiedSkus.includes(candidate)) unverifiedSkus.push(candidate);
      unverifiedItems.push({
        sku: candidate,
        rawText: match[0],
        relationship_type: structuredMandatoryContext ? "REQUIRED" : "COMPLEMENTARY",
        reason: "מק״ט לא קיים בקטלוג החי (מילון_לוגיסט)",
        verification_status: "UNVERIFIED",
      });
      continue;
    }

    const relKey = normalizeSku(catalogMatch.sku);
    if (seenRelSkus.has(relKey)) continue;
    seenRelSkus.add(relKey);

    const primerEval = isPrimerMandatedForSubstrate(product, catalogMatch, corpus);
    const isDepositPallet = relKey === "60060" || relKey === "60002";

    // Strict Fix 2: Do NOT mark as REQUIRED merely because it appears near words in plain text;
    // require explicit structured mandatory field or verified substrate mandate + official source to verify!
    const relType: RelationshipType =
      structuredMandatoryContext || primerEval.mandated || isDepositPallet
        ? "REQUIRED"
        : "COMPLEMENTARY";

    const hasProvenSource = hasOfficialCloudProof;

    const verificationStatus: VerificationStatus = hasProvenSource ? "VERIFIED" : "UNVERIFIED";

    relationships.push({
      id: makeRelationshipId(baseNorm, catalogMatch.sku),
      base_sku: product.sku,
      related_sku: catalogMatch.sku,
      related_name: catalogMatch.name,
      relationship_type: relType,
      relationship_reason: isDepositPallet
        ? relKey === "60002"
          ? "פקדון בלה ביחס 1:1 לחול/סומסום בשק גדול"
          : "פקדון משטח עץ סבן תקני להעמסה"
        : primerEval.mandated
          ? "מוצר חובה על פי הוראת יצרן לתשתית מוגדרת"
          : relType === "REQUIRED"
            ? hasProvenSource
              ? "מוצר חובה מאומת בהוראת יצרן"
              : "נטען כחובה בטקסט — חסר מקור יצרן רשמי לאימות"
            : "מוצר משלים משויך באינדקס מילון_לוגיסט",
      application_condition:
        primerEval.condition ||
        (relType === "REQUIRED"
          ? hasProvenSource
            ? "חובה ביישום המערכת לפי הנחיות היצרן"
            : "דרוש אימות מקור יצרן לפני קביעת חובה"
          : "מומלץ להשלמת מערכת העבודה"),
      manufacturer_source: detectedMfg,
      technical_document_source: sourceInfo.docUrl,
      confidence_score: verificationStatus === "VERIFIED" ? 92 : 62,
      verification_status: verificationStatus,
      last_verified_at: verificationStatus === "VERIFIED" ? checkedAt : "",
    });
  }

  for (const rel of relationships) {
    if (rel.verification_status !== "VERIFIED") {
      unverifiedItems.push({
        sku: rel.related_sku,
        rawText: `${rel.related_name} (${rel.related_sku})`,
        relationship_type: rel.relationship_type === "REQUIRED" ? "REQUIRED" : "COMPLEMENTARY",
        reason:
          rel.relationship_type === "REQUIRED" && !sourceInfo.isOfficialSource
            ? "מוצר חובה ללא מקור יצרן רשמי או הוראת יישום מאומתת"
            : "קשר מוצר ממתין לאימות מקור יצרן",
        verification_status: "UNVERIFIED",
      });
    }
  }

  return { relationships, unverifiedSkus, unverifiedItems };
}

export function resolveProductRelationships(params: {
  product: Product;
  catalogIndex: CatalogIndex;
  storedRelationships?: ProductRelationship[];
  cloudDoc?: ProductCloudEnrichmentDoc;
}): {
  required: ProductRelationship[];
  complementary: ProductRelationship[];
  all: ProductRelationship[];
  unverifiedSkus: string[];
  unverifiedItems: UnverifiedProductItem[];
} {
  const { product, catalogIndex, storedRelationships = [], cloudDoc } = params;
  const baseNorm = normalizeSku(product.sku);

  const sanitizedStored = sanitizeStoredRelationships(
    storedRelationships.filter((r) => skusMatch(r.base_sku, baseNorm)),
    catalogIndex,
  );
  const derived = buildRuleAndTextRelationships(product, catalogIndex, cloudDoc);

  // Merge: stored relationships take priority (especially VERIFIED ones), without duplicates
  const mergedMap = new Map<string, ProductRelationship>();
  for (const rel of derived.relationships) {
    mergedMap.set(normalizeSku(rel.related_sku), rel);
  }
  for (const stored of sanitizedStored) {
    const existing = mergedMap.get(normalizeSku(stored.related_sku));
    if (
      existing &&
      existing.verification_status === "VERIFIED" &&
      stored.verification_status !== "VERIFIED"
    ) {
      continue;
    }
    mergedMap.set(normalizeSku(stored.related_sku), stored);
  }

  const all = Array.from(mergedMap.values()).filter((r) => {
    const target = lookupCatalogProduct(catalogIndex, r.related_sku);
    return Boolean(target);
  });

  const unverifiedItemsMap = new Map<string, UnverifiedProductItem>();
  for (const item of derived.unverifiedItems) {
    unverifiedItemsMap.set(`${item.relationship_type}:${item.sku || item.rawText}`, item);
  }
  for (const rel of all) {
    if (rel.verification_status !== "VERIFIED") {
      unverifiedItemsMap.set(`${rel.relationship_type}:${rel.related_sku}`, {
        sku: rel.related_sku,
        rawText: `${rel.related_name} (${rel.related_sku})`,
        relationship_type: rel.relationship_type === "REQUIRED" ? "REQUIRED" : "COMPLEMENTARY",
        reason:
          rel.relationship_type === "REQUIRED"
            ? "מוצר חובה ללא מקור יצרן רשמי או הוראת יישום מאומתת"
            : "מוצר משלים ממתין לאימות",
        verification_status: "UNVERIFIED",
      });
    }
  }

  return {
    required: all.filter((r) => r.relationship_type === "REQUIRED"),
    complementary: all.filter((r) => r.relationship_type === "COMPLEMENTARY"),
    all,
    unverifiedSkus: derived.unverifiedSkus,
    unverifiedItems: Array.from(unverifiedItemsMap.values()),
  };
}

/**
 * Smart Complement Search ("הצג פתרון משלים")
 * Searches ONLY inside מילון_לוגיסט live index using:
 * 1) Verified stored + rule relationships
 * 2) Category / application-method / substrate semantic matching against real SKUs
 * Never invents SKUs; returns explicit message when no catalog SKU fits.
 */
export function findSmartComplementsForProduct(params: {
  product: Product;
  catalog: Product[];
  catalogIndex?: CatalogIndex;
  storedRelationships?: ProductRelationship[];
  cloudDoc?: ProductCloudEnrichmentDoc;
}): SmartComplementSolution {
  const { product, catalog, storedRelationships = [], cloudDoc } = params;
  const catalogIndex = params.catalogIndex ?? buildCatalogIndex(catalog);
  const resolved = resolveProductRelationships({
    product,
    catalogIndex,
    storedRelationships,
    ...(cloudDoc ? { cloudDoc } : {}),
  });

  const existingRelated = new Set(resolved.all.map((r) => normalizeSku(r.related_sku)));
  const extraRequired: ProductRelationship[] = [];
  const extraComplementary: ProductRelationship[] = [];

  const baseText = `${product.name} ${product.category} ${product.techSpec || ""} ${
    product.applicationMethod || ""
  } ${cloudDoc?.enrichedText || ""}`;

  const addCandidateIfInCatalog = (
    predicate: (p: Product) => boolean,
    relType: RelationshipType,
    reason: string,
    condition: string,
    confidence: number,
  ) => {
    const match = catalog.find(
      (p) =>
        p.sku &&
        !skusMatch(p.sku, product.sku) &&
        !existingRelated.has(normalizeSku(p.sku)) &&
        predicate(p),
    );
    if (!match) return;
    existingRelated.add(normalizeSku(match.sku));
    const rel: ProductRelationship = {
      id: makeRelationshipId(product.sku, match.sku),
      base_sku: product.sku,
      related_sku: match.sku,
      related_name: match.name,
      relationship_type: relType,
      relationship_reason: reason,
      application_condition: condition,
      manufacturer_source:
        cloudDoc?.manufacturer || detectPreferredManufacturer(baseText).manufacturer || "",
      technical_document_source:
        cloudDoc?.mediaAndDocs.technicalSheetUrl || product.manufacturerUrl || "",
      confidence_score: confidence,
      verification_status: "UNVERIFIED",
      last_verified_at: "",
    };
    if (relType === "REQUIRED") extraRequired.push(rel);
    else extraComplementary.push(rel);
  };

  // Deposit rules (only genuine catalog SKU 60002 / 60060 when applicable)
  if (/בלה|שק גדול|חול|סומסום/.test(product.name)) {
    addCandidateIfInCatalog(
      (p) => skusMatch(p.sku, "60002") || /פקדון בלה/.test(p.name),
      "REQUIRED",
      "פקדון בלה ביחס 1:1 לחול/סומסום בשק גדול",
      "חובה לכל הזמנת בלה חומר בתפזורת",
      95,
    );
  }
  if (
    /מלט|טיט|טיח|דבק קרמיקה|בלוק/.test(`${product.name} ${product.category}`) &&
    (product.unitWeightKg ?? 0) >= 20
  ) {
    addCandidateIfInCatalog(
      (p) => skusMatch(p.sku, "60060") || /פקדון משטח/.test(p.name),
      "COMPLEMENTARY",
      "פקדון משטח עץ סבן — חובה בהזמנת משטח מלא (40 שקי מלט / 20 שקי טיח)",
      "נדרש בעת אספקה על משטח עץ להעמסת מלגזה/מנוף",
      88,
    );
  }

  // Tile adhesive / mortar matching
  if (/דבק\s*קרמיקה|סרם|פורצלן|טיט\s*לריצוף|ריצוף/.test(baseText)) {
    addCandidateIfInCatalog(
      (p) => /רובה/.test(p.name),
      "COMPLEMENTARY",
      "רובה גמישה למילוי ואטימת המישקים בין האריחים",
      "לאחר ייבוש דבק הריצוף לפי הוראת היצרן",
      82,
    );
    addCandidateIfInCatalog(
      (p) => /ספייסר|מרווח/.test(p.name),
      "COMPLEMENTARY",
      "ספייסרים לפוגות תקניות ומניעת לחצי התפשטות",
      "במהלך הדבקת אריחים לפי ת״י 1555",
      80,
    );
  }

  // Gypsum board matching
  if (/לוח\s*גבס|גבס/.test(`${product.name} ${product.category}`) && !/טיח/.test(product.name)) {
    addCandidateIfInCatalog(
      (p) => skusMatch(p.sku, "76206") || /בורג\s*גבס|ברגי\s*גבס/.test(p.name),
      "REQUIRED",
      "ברגי גבס תקניים לחיבור הלוח לקונסטרוקציה",
      "חובה בכל הרכבת לוח גבס על ניצבים/מסלולים",
      90,
    );
    addCandidateIfInCatalog(
      (p) => /מסלול|ניצב/.test(p.name),
      "COMPLEMENTARY",
      "פרופיל קונסטרוקציה פח מגולוון לשלד קיר/תקרה",
      "נדרש להקמת שלד מחיצה",
      84,
    );
    addCandidateIfInCatalog(
      (p) => skusMatch(p.sku, "35010") || /שפכטל/.test(p.name),
      "COMPLEMENTARY",
      "שפכטל להחלקת תפרי הלוחות וראשי הברגים",
      "לשלב הגימור לפני צביעה",
      82,
    );
  }

  // Waterproofing matching (Strict primer check: only REQUIRED if baseText requires primer!)
  if (/איטום|סיקה|ביטומני|צמנטי\s*גמיש/.test(baseText)) {
    addCandidateIfInCatalog(
      (p) => skusMatch(p.sku, "10702") || /לטקס|sbr/i.test(p.name),
      /10701|סיקה\s*טופ\s*107/.test(baseText) ? "REQUIRED" : "COMPLEMENTARY",
      "תוסף לטקס SBR לשיפור אדהזיה וביצוע רולקות תקניות",
      /10701|סיקה\s*טופ\s*107/.test(baseText)
        ? "חובה ברולקות ובחיזוק היצמדות במפגשי רצפה-קיר"
        : "מומלץ לשיפור גמישות ואחיזה בתשתיות בטון",
      85,
    );
    addCandidateIfInCatalog(
      (p) => /רשת\s*אינטרגלס|רשת\s*פיבר/.test(p.name),
      "COMPLEMENTARY",
      "רשת שריון עמידה באלקלי למניעת סדיקה בפינות ורולקות",
      "לשילוב בין שכבות איטום באזורי תפר וצנרת",
      80,
    );

    const primerInCatalog = catalog.find(
      (p) =>
        !skusMatch(p.sku, product.sku) &&
        !existingRelated.has(normalizeSku(p.sku)) &&
        /פריימר|יסוד|בטונקונטקט|מקשר/.test(p.name),
    );
    if (primerInCatalog) {
      const primerEval = isPrimerMandatedForSubstrate(product, primerInCatalog, baseText);
      if (primerEval.mandated) {
        existingRelated.add(normalizeSku(primerInCatalog.sku));
        extraRequired.push({
          id: makeRelationshipId(product.sku, primerInCatalog.sku),
          base_sku: product.sku,
          related_sku: primerInCatalog.sku,
          related_name: primerInCatalog.name,
          relationship_type: "REQUIRED",
          relationship_reason: "פריימר מקשר נדרש לפי הוראת היצרן לתשתית ספציפית",
          application_condition: primerEval.condition,
          manufacturer_source: detectPreferredManufacturer(baseText).manufacturer || "",
          technical_document_source: cloudDoc?.mediaAndDocs.technicalSheetUrl || "",
          confidence_score: 78,
          verification_status: "UNVERIFIED",
          last_verified_at: "",
        });
      }
    }
  }

  // Paint matching
  if (/צבע|אקרילי|שליכט|פוליאור/.test(`${product.name} ${product.category}`)) {
    addCandidateIfInCatalog(
      (p) => /רולר|מברשת/.test(p.name),
      "COMPLEMENTARY",
      "כלי יישום תקני לכיסוי אחיד",
      "מתאים ליישום צבע/ציפוי",
      76,
    );
  }

  const requiredProducts = [...resolved.required, ...extraRequired];
  const complementaryProducts = [...resolved.complementary, ...extraComplementary];

  const noMatchMessage =
    requiredProducts.length === 0 && complementaryProducts.length === 0
      ? "לא נמצא מוצר מתאים באינדקס מילון_לוגיסט"
      : null;

  return {
    baseSku: product.sku,
    baseName: product.name,
    requiredProducts,
    complementaryProducts,
    unverifiedReferences: resolved.unverifiedSkus,
    noMatchMessage,
  };
}
