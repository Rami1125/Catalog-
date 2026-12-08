// ============================================================================
// Product Relationship & Smart Complement Engine
// Single Source of Truth: מילון_לוגיסט (Never invents SKUs or unverified matches)
// ============================================================================

import { normalizeSku, skusMatch, type Product } from "./sku";
import { TECHNICAL_RULES_BY_SKU } from "./technicalRules";
import type {
  CatalogIntegrityAlert,
  ProductCloudEnrichmentDoc,
  ProductRelationship,
  RelationshipType,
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

export function extractDomainFromUrl(url: string): string {
  const cleaned = (url || "").trim();
  if (!cleaned) return "";
  try {
    return new URL(cleaned).hostname.replace(/^www\./i, "");
  } catch {
    return "";
  }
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

    // If related SKU is missing in live מילון_לוגיסט, do not validate it
    const verificationStatus: VerificationStatus = targetProduct
      ? rel.verification_status
      : "NEEDS_REVIEW";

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

function buildRuleAndTextRelationships(
  product: Product,
  catalogIndex: CatalogIndex,
  cloudDoc?: ProductCloudEnrichmentDoc,
): {
  relationships: ProductRelationship[];
  unverifiedSkus: string[];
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

  // 1. Domain Engineering Rules (TECHNICAL_RULES_BY_SKU) matched strictly against live catalog
  const rule = TECHNICAL_RULES_BY_SKU[baseNorm];
  if (rule) {
    for (const companion of rule.mandatoryCompanions) {
      if (!companion.sku) continue;
      const catalogMatch = lookupCatalogProduct(catalogIndex, companion.sku);
      if (!catalogMatch) continue;
      const relKey = normalizeSku(catalogMatch.sku);
      if (seenRelSkus.has(relKey)) continue;
      seenRelSkus.add(relKey);

      const isMandated = /חובה/.test(companion.reason);
      relationships.push({
        id: makeRelationshipId(baseNorm, catalogMatch.sku),
        base_sku: product.sku,
        related_sku: catalogMatch.sku,
        related_name: catalogMatch.name,
        relationship_type: isMandated ? "REQUIRED" : "COMPLEMENTARY",
        relationship_reason: companion.reason,
        application_condition: isMandated
          ? "חובה הנדסית לפי נוהל היישום של המוצר"
          : "משלים מערכת מומלץ לביצוע תקני",
        manufacturer_source:
          detectPreferredManufacturer(`${product.name} ${rule.name}`).manufacturer ||
          "תקן הנדסי ח. סבן",
        technical_document_source: product.manufacturerUrl || product.tdsUrl || "",
        confidence_score: 90,
        verification_status:
          product.manufacturerUrl || cloudDoc?.mediaAndDocs.technicalSheetUrl
            ? "VERIFIED"
            : "UNVERIFIED",
        last_verified_at: cloudDoc?.lastVerifiedAt || "",
      });
    }
  }

  // 2. Verified SKU tags embedded in techSpec / enrichedText
  const skuTagRe =
    /(?:\[[^\]\n]*\|\s*מק["״']?ט\s*[:#-]?\s*(\d{3,12})\s*\]|(?:מק["״']?ט|SKU)\s*[:#-]?\s*(\d{3,12}))/gi;
  let match: RegExpExecArray | null;
  while ((match = skuTagRe.exec(corpus)) !== null) {
    const candidate = normalizeSku(match[1] || match[2] || "");
    if (!candidate || skusMatch(candidate, baseNorm)) continue;

    const catalogMatch = lookupCatalogProduct(catalogIndex, candidate);
    if (!catalogMatch) {
      if (!unverifiedSkus.includes(candidate)) unverifiedSkus.push(candidate);
      continue;
    }

    const relKey = normalizeSku(catalogMatch.sku);
    if (seenRelSkus.has(relKey)) continue;
    seenRelSkus.add(relKey);

    const primerEval = isPrimerMandatedForSubstrate(product, catalogMatch, corpus);
    const localWindow = corpus.slice(
      Math.max(0, match.index - 80),
      match.index + match[0].length + 40,
    );
    const hasMandatoryPhrase =
      primerEval.mandated || /חובה_לפני|מוצרי_חובה|חובה\s*:|חובת\s+/i.test(localWindow);

    const isDepositPallet = relKey === "60060" || relKey === "60002";
    const relType: RelationshipType =
      hasMandatoryPhrase || isDepositPallet ? "REQUIRED" : "COMPLEMENTARY";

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
          : "מוצר משלים משויך במפרט מילון_לוגיסט",
      application_condition:
        primerEval.condition ||
        (relType === "REQUIRED"
          ? "חובה ביישום המערכת לפי הנחיות היצרן"
          : "מומלץ להשלמת מערכת העבודה"),
      manufacturer_source:
        cloudDoc?.manufacturer ||
        detectPreferredManufacturer(`${product.name} ${corpus}`).manufacturer ||
        product.brand ||
        "",
      technical_document_source:
        cloudDoc?.mediaAndDocs.technicalSheetUrl || product.manufacturerUrl || product.tdsUrl || "",
      confidence_score: cloudDoc?.verificationStatus === "VERIFIED" ? 92 : 76,
      verification_status: cloudDoc?.verificationStatus === "VERIFIED" ? "VERIFIED" : "UNVERIFIED",
      last_verified_at: cloudDoc?.lastVerifiedAt || "",
    });
  }

  return { relationships, unverifiedSkus };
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
    // Do not allow UNVERIFIED stored entry to overwrite a VERIFIED one accidentally unless explicitly edited
    const existing = mergedMap.get(normalizeSku(stored.related_sku));
    if (
      existing &&
      existing.verification_status === "VERIFIED" &&
      stored.verification_status === "UNVERIFIED"
    ) {
      continue;
    }
    mergedMap.set(normalizeSku(stored.related_sku), stored);
  }

  const all = Array.from(mergedMap.values()).filter((r) => {
    const target = lookupCatalogProduct(catalogIndex, r.related_sku);
    return Boolean(target);
  });

  return {
    required: all.filter((r) => r.relationship_type === "REQUIRED"),
    complementary: all.filter((r) => r.relationship_type === "COMPLEMENTARY"),
    all,
    unverifiedSkus: derived.unverifiedSkus,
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
