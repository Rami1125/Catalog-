// ============================================================================
// Client-Safe Real-Time Metrics, Noa AI Preview, Prompt Composer & External Parser
// Scoped to מילון_לוגסטי (1FsLseQrKbIj_AvlE6-dW4J12Gr88P3uaoFVBjEcUjsw)
// ============================================================================

import { normalizeMediaUrl } from "./media-repo";
import { normalizeSku, skusMatch, type Product } from "./sku";

export const SABAN_CATALOG_CACHE_KEY = "SABAN_CATALOG_DATA_V1";

export type GapType = "weight" | "application" | "slang" | "image" | "video" | "spec";

export interface ProductMetricsResult {
  score: number; // 0 - 100
  breakdown: {
    weightScore: number; // max 20
    applicationScore: number; // max 20
    slangAndCompScore: number; // max 20
    mediaScore: number; // max 20
    specScore: number; // max 20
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
  };
  missingGaps: GapType[];
  unitsToFiveTons: number | null;
  fiveTonNote: string;
  verifiedComplementary: Array<{ sku: string; name: string; tag: string }>;
  unverifiedSkus: string[];
  isEnrichedSuccess: boolean;
}

export interface CategoryMetricsSummary {
  category: string;
  totalSkus: number;
  avgScore: number;
  enrichedSuccessCount: number;
  enrichmentSuccessRate: number;
  missingWeight: number;
  missingApplication: number;
  missingSlang: number;
  missingImage: number;
  missingVideo: number;
  missingSpec: number;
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
}

export interface ParsedExternalItem {
  sku: string;
  officialName: string;
  existsInCatalog: boolean;
  weightKg: number;
  slangAndArabic: string;
  techSpec: string;
  enrichedText: string;
  imageUrl: string;
  videoUrl: string;
  verifiedComplementary: Array<{ sku: string; name: string; tag: string }>;
  unverifiedSkus: string[];
  beforeScore: number;
  afterScore: number;
  rawSnippet: string;
}

const ARABIC_RE = /[\u0600-\u06FF]/;
const APPLICATION_RE = /יישום|הכנה|תשתית|ערבוב|מריחה|שכבה|הדבקה|דילול|פריימר|זמן פתיחה|ייבוש/;
const SAFETY_OR_STD_RE = /אזהרה|אסור|חובה_לפני|סיכון|תקן|ת["״']?י|EN\s*\d|ISO|בטיחות/i;
const SPEC_RE = /מידע טכני|מפרט|כיסוי|צריכה|מ["״']?ר|עובי|חוזק|C\d|CEM|MP\d|SBR/i;

function getCombinedText(p: Product): string {
  return [p.slangKeywords || "", p.techSpec || "", p.applicationMethod || "", p.coverageNote || ""]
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

  // Match explicit [שם מוצר | מק"ט: (\d{3,12})], מק"ט:\s*(\d{3,12}), or SKU:\s*(\d{3,12})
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

export function computeProductMetrics(product: Product, catalog: Product[]): ProductMetricsResult {
  const combined = getCombinedText(product);
  const weightKg = typeof product.unitWeightKg === "number" ? product.unitWeightKg : 0;
  const hasWeight = weightKg > 0;

  const hasApplication =
    APPLICATION_RE.test(combined) || Boolean(product.applicationMethod?.trim());
  const hasSafetyOrStandard = SAFETY_OR_STD_RE.test(combined) || Boolean(product.standard?.trim());
  const hasHebrewSlang = Boolean(product.slangKeywords && product.slangKeywords.trim().length >= 3);
  const hasArabicKeywords = ARABIC_RE.test(product.slangKeywords || combined);

  const img = (product.image || "").trim();
  const hasImage =
    Boolean(product.hasRealImage) ||
    (Boolean(img) &&
      !img.includes("/assets/product-adhesive-bag.jpg") &&
      !img.includes("undefined"));
  const hasVideo = Boolean((product.videoUrl || product.mediaUrl || "").trim());

  const hasSpec =
    Boolean(product.techSpec && product.techSpec.trim().length >= 15) && SPEC_RE.test(combined);

  const { verified, unverified } = extractCatalogSkuReferences(combined, product.sku, catalog);

  // 1. Weight + 5-ton logistics (20 pts)
  const weightScore = hasWeight ? 20 : 0;

  // 2. Application + Prep + Safety + Standard (20 pts)
  let applicationScore = 0;
  if (hasApplication) applicationScore += 10;
  if (hasSafetyOrStandard) applicationScore += 10;

  // 3. Slang Hebrew + Arabic + Verified Complementary SKUs (20 pts)
  let slangAndCompScore = 0;
  if (hasHebrewSlang) slangAndCompScore += 7;
  if (hasArabicKeywords) slangAndCompScore += 6;
  if (verified.length > 0) slangAndCompScore += 7;

  // 4. Media (Image + Video) (20 pts)
  let mediaScore = 0;
  if (hasImage) mediaScore += 12;
  if (hasVideo) mediaScore += 8;

  // 5. Technical Spec + Coverage/Dilution (20 pts)
  let specScore = 0;
  if (product.techSpec && product.techSpec.trim().length >= 12) specScore += 10;
  if (/כיסוי|צריכה|מ["״']?ר/.test(combined)) specScore += 5;
  if (/עובי|דילול|ערבוב|יחס|ייבוש|תקן|ת["״']?י/.test(combined)) specScore += 5;

  const score = Math.min(
    100,
    weightScore + applicationScore + slangAndCompScore + mediaScore + specScore,
  );

  const missingGaps: GapType[] = [];
  if (!hasWeight) missingGaps.push("weight");
  if (!hasApplication) missingGaps.push("application");
  if (!hasHebrewSlang || !hasArabicKeywords) missingGaps.push("slang");
  if (!hasImage) missingGaps.push("image");
  if (!hasVideo) missingGaps.push("video");
  if (!hasSpec) missingGaps.push("spec");

  const unitsToFiveTons = hasWeight ? Math.ceil(5000 / weightKg) : null;
  const fiveTonNote = unitsToFiveTons
    ? `משקל יח׳ ${weightKg} ק״ג · עד ${(unitsToFiveTons - 1).toLocaleString()} יח׳ (עד 5 טון): משאית פלטה "עלי" · מ-${unitsToFiveTons.toLocaleString()} יח׳ (מעל 5 טון): חובת מנוף "חכמת"`
    : `חסר משקל יח׳ לקביעת סף 5 טון (פלטה "עלי" עד 5 טון / מנוף "חכמת" מעל 5 טון)`;

  const isEnrichedSuccess = hasWeight && hasApplication && hasHebrewSlang && hasSpec;

  return {
    score,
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
    },
    missingGaps,
    unitsToFiveTons,
    fiveTonNote,
    verifiedComplementary: verified,
    unverifiedSkus: unverified,
    isEnrichedSuccess,
  };
}

export function computeCategoryMetrics(
  products: Product[],
  catalog: Product[],
): {
  overall: CategoryMetricsSummary;
  byCategory: CategoryMetricsSummary[];
} {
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
    let missingWeight = 0;
    let missingApplication = 0;
    let missingSlang = 0;
    let missingImage = 0;
    let missingVideo = 0;
    let missingSpec = 0;

    for (const p of list) {
      const m = computeProductMetrics(p, catalog);
      totalScore += m.score;
      if (m.isEnrichedSuccess) enrichedSuccessCount++;
      if (!m.flags.hasWeight) missingWeight++;
      if (!m.flags.hasApplication) missingApplication++;
      if (!m.flags.hasHebrewSlang || !m.flags.hasArabicKeywords) missingSlang++;
      if (!m.flags.hasImage) missingImage++;
      if (!m.flags.hasVideo) missingVideo++;
      if (!m.flags.hasSpec) missingSpec++;
    }

    const totalSkus = list.length;
    return {
      category: name,
      totalSkus,
      avgScore: totalSkus > 0 ? Math.round(totalScore / totalSkus) : 0,
      enrichedSuccessCount,
      enrichmentSuccessRate:
        totalSkus > 0 ? Math.round((enrichedSuccessCount / totalSkus) * 100) : 0,
      missingWeight,
      missingApplication,
      missingSlang,
      missingImage,
      missingVideo,
      missingSpec,
    };
  };

  const overall = summarize("כל הקטלוג", products);
  const byCategory = Array.from(groups.entries())
    .map(([cat, list]) => summarize(cat, list))
    .sort((a, b) => b.totalSkus - a.totalSkus);

  return { overall, byCategory };
}

export function buildNoaAiPreviewData(product: Product, catalog: Product[]): NoaAiPreviewData {
  const metrics = computeProductMetrics(product, catalog);
  const tech = product.techSpec || "";

  const appMatch = tech.match(/(?:יישום והכנה|יישום)\s*:\s*([^|]+)/i);
  const warnMatch = tech.match(/(?:אזהרות|חובה_לפני)\s*:\s*([^|]+)/i);
  const covMatch = tech.match(/כיסוי\s*:\s*([^|]+)/i);

  const arabicTerms = (product.slangKeywords || "")
    .split(/[,،]+/)
    .map((s) => s.trim())
    .filter((s) => ARABIC_RE.test(s));

  return {
    sku: product.sku,
    productName: product.name,
    branchLabel:
      product.branchType === "hatalmid"
        ? "סניף התלמיד 6 (מחסן 1 — אולם גבס, צבע ופרזול)"
        : "סניף החרש 10 (מחסן 4 — מגרש ראשי לחומרים כבדים)",
    weightLabel: metrics.flags.hasWeight
      ? `${product.unitWeightKg} ק״ג ל${product.unitLabel || "יח׳"}`
      : "טרם הוזן משקל יחידה",
    fiveTonRule: metrics.fiveTonNote,
    applicationSummary:
      appMatch?.[1]?.trim() ||
      product.applicationMethod ||
      "נדרש לנקות תשתית מאבק ושומנים וליישם לפי הוראות היצרן.",
    safetySummary:
      warnMatch?.[1]?.trim() ||
      (product.standard
        ? `עומד ב${product.standard} · בדוק תאימות תשתית לפני יישום.`
        : "יש להקפיד על פריימר תשתית ואחסון יבש."),
    coverageSummary:
      covMatch?.[1]?.trim() ||
      product.coverageNote ||
      "נדרשת השלמת כושר כיסוי למ״ר כולל 10% פחת תקני.",
    complementaryTags:
      metrics.verifiedComplementary.length > 0
        ? metrics.verifiedComplementary.map((v) => v.tag)
        : ["טרם שויכו מק״טים משלימים מאומתים מתוך מילון_לוגיסט"],
    arabicTerms,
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
      'מיקוד איטום: בדוק תקן ת"י 4518 / EN 1504 / EN 14891, יצרנים (סיקה, פזקר, ביטום, כרמית, וינקלר), חובת פריימר/סופר-יסוד, רשת אינטרגלס בפינות ורולקות, עובי שכבה וצריכה לק"ג/מ"ר.';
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
    video: "דגש חובה בשאילתה זו: איתור קישור לסרטון הדרכת יישום רשמי של היצרן (videoUrl).",
    spec: 'דגש חובה בשאילתה זו: מפרט טכני מלא הכולל תקן ישראלי (ת"י), דרגת חוזק, כושר כיסוי למ"ר, עובי יישום ויחס ערבוב.',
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
    spec: 'מפרט טכני מלא: תקן ישראלי (ת"י), דרגת חוזק, כושר כיסוי למ"ר ויחס ערבוב/דילול',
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
בצע מחקר רשת ואימות דפי יצרן (סיקה, תרמוקיר, כרמית מיסטר פיקס, טמבור, נירלט, קנאוף, נשר, איטונג) עבור ${targetProducts.length} פריטים מתוך טאב "מילון_לוגיסט" (${scopeLabel}).

### הנחיה מקצועית ממוקדת לקטגוריה ולנתון החסר:
${categoryDirective}

### שדות נדרשים להשלמה:
${selectedFieldLabels}

### הנחיות עבודה נוספות:
${customInstructions.trim() || 'אמת כל נתון מול דפי יצרן ותקנים ישראליים (ת"י). אין לכלול מחירים בשום שדה. ציין כלל 5 טון: עד 5,000 ק"ג משאית פלטה (עלי), מעל 5,000 ק"ג משאית מנוף (חכמת).'}

### כלל ברזל למק״טים משלימים:
בכל המלצה על מוצרים משלימים (פריימר, רובה, רשת, ברגים, פקדונות 60002/60060), חובה להתאים אך ורק למק״טים שקיימים בפועל באינדקס מילון_לוגיסט בפורמט:
[שם מוצר רשמי | מק"ט: XXXX]

אינדקס מק״טים משלימים קיימים במילון_לוגיסט:
${catalogRef}

### רשימת ${targetProducts.length} הפריטים להשלמה:
${productLines}

### פורמט פלט נדרש להדבקה חזרה למערכת (חזור בדיוק על בלוק זה לכל מק״ט):
---
מק"ט: <מספר מק"ט>
משקל_יח_קג: <מספר בלבד>
סלנג_וערבית: <מונחי שטח בעברית + מילות חיפוש בערבית מופרדים בפסיק>
תקן_ומפרט: <תקן ישראלי, דרגה, כיסוי למ"ר, יחס ערבוב>
יישום_ובטיחות: <הכנת תשתית, שלבי יישום, חובה_לפני ואזהרות>
משלימים_מאומתים: <[שם מוצר רשמי | מק"ט: XXXX], ...>
imageUrl: <קישור ישיר לתמונה או השאר ריק>
videoUrl: <קישור ישיר לסרטון או השאר ריק>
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
    weightRaw: string;
    slangRaw: string;
    specRaw: string;
    appRaw: string;
    compRaw: string;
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

    const slangClean = params.slangRaw.trim();
    const specClean = params.specRaw.trim();
    const appClean = params.appRaw.trim();
    const compClean = params.compRaw.trim();

    const searchCorpusForSkus = `${compClean} ${specClean} ${appClean} ${params.snippet}`;
    const { verified, unverified } = extractCatalogSkuReferences(
      searchCorpusForSkus,
      cleanSku,
      liveCatalog,
    );

    const techSegments: string[] = [];
    if (specClean) techSegments.push(`מפרט: ${specClean}`);
    if (appClean) techSegments.push(`יישום והכנה: ${appClean}`);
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

    const enrichedText = `${slangClean || catalogProduct?.slangKeywords || ""} | מידע טכני: ${
      techSegments.join(" | ") || params.snippet.replace(/\s+/g, " ").slice(0, 260)
    }`.trim();

    const imageUrl = extractUrlValue(params.imageRaw);
    const videoUrl = extractUrlValue(params.videoRaw);

    const beforeMetrics = catalogProduct
      ? computeProductMetrics(catalogProduct, liveCatalog)
      : { score: 0 };

    const simulatedUpdated: Product = {
      sku: cleanSku,
      name: catalogProduct?.name || `מק"ט ${cleanSku}`,
      category: catalogProduct?.category || "כללי",
      unitLabel: catalogProduct?.unitLabel || "יחידה",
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
      weightKg,
      slangAndArabic: slangClean,
      techSpec: techSegments.join(" | "),
      enrichedText,
      imageUrl,
      videoUrl,
      verifiedComplementary: verified,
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
          weightRaw: String(rec["weightKg"] ?? rec["משקל"] ?? ""),
          slangRaw: String(rec["slang"] ?? rec["סלנג"] ?? rec["slang_arabic"] ?? ""),
          specRaw: String(rec["techSpec"] ?? rec["מפרט"] ?? rec["standard"] ?? ""),
          appRaw: String(rec["application"] ?? rec["יישום"] ?? ""),
          compRaw: String(rec["complementary"] ?? rec["משלימים"] ?? ""),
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
      const weightCol = headers.findIndex((h) => h.includes("משקל") || h.includes("weight"));
      const slangCol = headers.findIndex((h) => h.includes("סלנג") || h.includes("ערבית"));
      const specCol = headers.findIndex((h) => h.includes("מפרט") || h.includes("תקן"));
      const appCol = headers.findIndex((h) => h.includes("יישום") || h.includes("הכנה"));
      const compCol = headers.findIndex((h) => h.includes("משלימ"));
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
          weightRaw: weightCol >= 0 ? row[weightCol] || "" : "",
          slangRaw: slangCol >= 0 ? row[slangCol] || "" : "",
          specRaw: specCol >= 0 ? row[specCol] || "" : "",
          appRaw: appCol >= 0 ? row[appCol] || "" : "",
          compRaw: compCol >= 0 ? row[compCol] || "" : "",
          imageRaw: imgCol >= 0 ? row[imgCol] || "" : "",
          videoRaw: vidCol >= 0 ? row[vidCol] || "" : "",
          snippet: row.join(" | "),
        });
      }
      if (results.length > 0) return results;
    }
  }

  // 3. Structured blocks split by `---`, `מק"ט:` / `SKU:`, or `[שם מוצר | מק"ט: (\d{3,12})]`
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
      weightRaw: extractFieldFromBlock(block, ["משקל_יח_קג", "משקל יח׳", "משקל", "weightKg"]),
      slangRaw: extractFieldFromBlock(block, ["סלנג_וערבית", "סלנג ומילות מפתח", "סלנג", "ערבית"]),
      specRaw: extractFieldFromBlock(block, ["תקן_ומפרט", "מפרט טכני", "מפרט", "תקן"]),
      appRaw: extractFieldFromBlock(block, ["יישום_ובטיחות", "שיטת יישום", "יישום", "הכנת תשתית"]),
      compRaw: extractFieldFromBlock(block, ["משלימים_מאומתים", "מוצרים משלימים", "משלימים"]),
      imageRaw: extractFieldFromBlock(block, ["imageUrl", "תמונה"]),
      videoRaw: extractFieldFromBlock(block, ["videoUrl", "סרטון"]),
      snippet: block,
    });
  }

  // 4. Fallback: if user pasted single-product text while selecting 1 product
  if (results.length === 0 && targetProducts.length === 1 && targetProducts[0]) {
    const single = targetProducts[0];
    buildItem({
      sku: single.sku,
      weightRaw: extractFieldFromBlock(trimmed, ["משקל_יח_קג", "משקל", "weightKg"]),
      slangRaw: extractFieldFromBlock(trimmed, ["סלנג_וערבית", "סלנג", "ערבית"]),
      specRaw: extractFieldFromBlock(trimmed, ["תקן_ומפרט", "מפרט טכני", "מפרט"]) || trimmed,
      appRaw: extractFieldFromBlock(trimmed, ["יישום_ובטיחות", "יישום"]),
      compRaw: extractFieldFromBlock(trimmed, ["משלימים_מאומתים", "משלימים"]),
      imageRaw: extractFieldFromBlock(trimmed, ["imageUrl", "תמונה"]),
      videoRaw: extractFieldFromBlock(trimmed, ["videoUrl", "סרטון"]),
      snippet: trimmed,
    });
  }

  return results;
}
