// ============================================================================
// Server-Side 5-Step Product Knowledge Automation & Media/Sales Discovery Engine
// Uses @google/genai with gemini-4-hydrogen + Google Search Grounding
// ============================================================================

import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import type {
  AuditSourceType,
  CanonicalFieldAuditRecord,
  EnrichmentStep1Identity,
  EnrichmentStep2Technical,
  EnrichmentStep3Logistics,
  EnrichmentStep4Application,
  EnrichmentStep5Complementary,
  FieldAuditStatus,
  GroundingSource,
  MandatoryPreStep,
  ProductFiveStepEnrichment,
  ProductMediaAndDocs,
  SalesEngineLayer,
  TargetedFieldSearchResult,
  TargetedSearchFieldKey,
  ValidatedComplementaryProduct,
  VerificationStatus,
} from "@/types/enrichment";
import { computeFiveTonLogistics } from "./enrichment-metrics";
import {
  detectPreferredManufacturer,
  extractDomainFromUrl,
  isOfficialManufacturerSource,
} from "./product-relationships";
import { normalizeSku, skusMatch, type Product } from "./sku";

export type {
  EnrichmentStep1Identity,
  EnrichmentStep2Technical,
  EnrichmentStep3Logistics,
  EnrichmentStep4Application,
  EnrichmentStep5Complementary,
  GroundingSource,
  MandatoryPreStep,
  ProductFiveStepEnrichment,
  TargetedFieldSearchResult,
  ValidatedComplementaryProduct,
};

function getGeminiApiKeys(): string[] {
  const candidates = [
    process.env["GEMINI_API_KEY"],
    process.env["GEMINI_API_KEYS"],
    process.env["GOOGLE_GENERATIVE_AI_API_KEY"],
  ];
  const keys: string[] = [];
  const seen = new Set<string>();
  for (const raw of candidates) {
    if (!raw) continue;
    for (const part of raw.split(/[\s,;]+/)) {
      const cleaned = part.trim();
      if (cleaned && !seen.has(cleaned)) {
        seen.add(cleaned);
        keys.push(cleaned);
      }
    }
  }
  return keys;
}

const COMPLEMENTARY_KEYWORD_RE =
  /פריימר|יסוד|בונד|לטקס|sbr|רשת|ספייסר|רובה|איטום|דבק|מלט|טיח|בורג|מסלול|ניצב|סרט|בלה|משטח|פקדון|שפכטל|פיבר|מקשר|סיקה/i;

export function buildCatalogIndexText(catalog: Product[], targetProduct?: Product): string {
  const valid = catalog.filter(
    (p) => p.sku && p.name && (!targetProduct || !skusMatch(p.sku, targetProduct.sku)),
  );

  const scored = valid.map((p) => {
    let score = 0;
    const text = `${p.name} ${p.category} ${p.slangKeywords || ""}`;
    if (COMPLEMENTARY_KEYWORD_RE.test(text)) score += 3;
    if (targetProduct && p.category === targetProduct.category) score += 2;
    if (targetProduct && p.branchType && p.branchType === targetProduct.branchType) score += 1;
    if (p.sku === "60060" || p.sku === "60002") score += 4;
    return { p, score };
  });

  scored.sort((a, b) => b.score - a.score);

  return scored
    .slice(0, 100)
    .map(({ p }) => {
      const weightStr =
        typeof p.unitWeightKg === "number" && p.unitWeightKg > 0 ? `${p.unitWeightKg}kg` : "0kg";
      return `${p.sku} | ${p.name} | ${p.category || "כללי"} | ${p.unitLabel || "יח'"} | ${weightStr}`;
    })
    .join("\n");
}

function extractJsonObject(rawText: string): Record<string, unknown> {
  const cleaned = rawText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new Error("המודל לא החזיר מבנה JSON תקין");
  }
  const slice = cleaned.slice(firstBrace, lastBrace + 1);
  return JSON.parse(slice) as Record<string, unknown>;
}

function asString(val: unknown, fallback = ""): string {
  if (typeof val === "string") return val.trim();
  if (typeof val === "number" && Number.isFinite(val)) return String(val);
  return fallback;
}

function asStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val.map((item) => (typeof item === "string" ? item.trim() : "")).filter(Boolean);
}

function asHttpUrl(val: unknown): string {
  const str = asString(val);
  if (!str) return "";
  if (str.startsWith("https://") || str.startsWith("http://")) {
    return str.slice(0, 1000);
  }
  return "";
}

function asPositiveWeight(val: unknown, fallback: number): number {
  const num =
    typeof val === "number"
      ? val
      : typeof val === "string"
        ? Number(val.replace(/[^\d.]/g, ""))
        : NaN;
  if (Number.isFinite(num) && num > 0 && num <= 25000) {
    return Math.round(num * 100) / 100;
  }
  return fallback > 0 ? fallback : 0;
}

function extractGroundingSources(response: unknown): GroundingSource[] {
  const resObj = response as {
    candidates?: Array<{
      groundingMetadata?: {
        groundingChunks?: Array<{
          web?: { uri?: string; title?: string };
        }>;
      };
    }>;
  };
  const chunks = resObj?.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  const seen = new Set<string>();
  const sources: GroundingSource[] = [];
  for (const chunk of chunks) {
    const uri = chunk?.web?.uri?.trim();
    if (!uri || !uri.startsWith("http") || seen.has(uri)) continue;
    seen.add(uri);
    sources.push({
      uri,
      title: chunk?.web?.title?.trim() || uri,
    });
  }
  return sources.slice(0, 12);
}

async function generateWithGeminiFallback(prompt: string): Promise<{
  response: Awaited<ReturnType<GoogleGenAI["models"]["generateContent"]>>;
  modelUsed: string;
}> {
  const apiKeys = getGeminiApiKeys();
  if (apiKeys.length === 0) {
    throw new Error("מפתח GEMINI_API_KEY (או GOOGLE_GENERATIVE_AI_API_KEY) חסר בהגדרות השרת.");
  }

  const candidateModels = ["gemini-4-hydrogen", "gemini-3.1-flash-lite"] as const;
  let modelUsed: string = candidateModels[0];
  let response: Awaited<ReturnType<GoogleGenAI["models"]["generateContent"]>> | null = null;
  let lastError: unknown = null;

  outerLoop: for (const modelName of candidateModels) {
    for (let keyIdx = 0; keyIdx < apiKeys.length; keyIdx++) {
      const apiKey = apiKeys[keyIdx]!;
      try {
        const ai = new GoogleGenAI({
          apiKey,
          httpOptions: {
            headers: {
              "User-Agent": "aistudio-build",
            },
          },
        });
        response = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            tools: [{ googleSearch: {} }],
            thinkingConfig: {
              thinkingLevel: ThinkingLevel.LOW,
            },
          },
        });
        modelUsed = modelName;
        break outerLoop;
      } catch (err) {
        lastError = err;
        const msg = err instanceof Error ? err.message : String(err);
        const isQuotaOrRateLimit =
          msg.includes("429") ||
          msg.includes("RESOURCE_EXHAUSTED") ||
          msg.toLowerCase().includes("quota");
        if (isQuotaOrRateLimit) {
          await new Promise((r) => setTimeout(r, 850));
          continue;
        }
        throw err;
      }
    }
  }

  if (!response) {
    const rawErr = lastError instanceof Error ? lastError.message : String(lastError || "");
    if (
      rawErr.includes("429") ||
      rawErr.includes("RESOURCE_EXHAUSTED") ||
      rawErr.toLowerCase().includes("quota")
    ) {
      throw new Error(
        "מכסת הבקשות של מפתח ה-Gemini API (429 RESOURCE_EXHAUSTED) מוצתה כעת. יש לבדוק את המכסה והחיוב ב-Google AI Studio או להגדיר מפתח נוסף ב-GEMINI_API_KEY.",
      );
    }
    throw lastError instanceof Error ? lastError : new Error("שגיאה בקריאת מודל הידע של Gemini.");
  }

  return { response, modelUsed };
}

export function buildEnrichedSheetText(params: {
  step1: EnrichmentStep1Identity;
  step2: EnrichmentStep2Technical;
  step3: EnrichmentStep3Logistics;
  step4: EnrichmentStep4Application;
  step5: EnrichmentStep5Complementary;
}): string {
  const { step1, step2, step3, step4, step5 } = params;
  const slangAndArabic = Array.from(
    new Set([...step1.hebrewSlang, ...step1.arabicKeywords].map((s) => s.trim()).filter(Boolean)),
  ).join(", ");

  const techParts: string[] = [];
  if (step1.manufacturer || step1.productLine) {
    techParts.push(`יצרן: ${[step1.manufacturer, step1.productLine].filter(Boolean).join(" — ")}`);
  }
  if (step2.israeliStandard || step2.gradeClass) {
    techParts.push(
      `תקן וסיווג: ${[step2.israeliStandard, step2.gradeClass].filter(Boolean).join(" | ")}`,
    );
  }
  if (step2.coverageRate) {
    techParts.push(`כיסוי: ${step2.coverageRate}`);
  }
  if (step2.mixingRatio || step4.primerAndWaterRatio) {
    techParts.push(`יחס ערבוב/פריימר: ${step4.primerAndWaterRatio || step2.mixingRatio}`);
  }
  if (step4.surfacePrep.length > 0) {
    techParts.push(`יישום והכנה: ${step4.surfacePrep.join(" -> ")}`);
  }
  if (step4.curingAndOpenTime) {
    techParts.push(`ייבוש/התייצבות: ${step4.curingAndOpenTime}`);
  }
  if (step4.mandatoryPreSteps.length > 0) {
    techParts.push(
      `חובה_לפני: ${step4.mandatoryPreSteps
        .map((m) => `${m.step}${m.riskIfSkipped ? ` (סיכון: ${m.riskIfSkipped})` : ""}`)
        .join("; ")}`,
    );
  }
  if (step4.criticalWarnings.length > 0) {
    techParts.push(`אזהרות: ${step4.criticalWarnings.join(" | ")}`);
  }
  techParts.push(`לוגיסטיקה: ${step3.fiveTonTruckRule}`);
  if (step5.requiredFromCatalog && step5.requiredFromCatalog.length > 0) {
    techParts.push(
      `מוצרי_חובה: ${step5.requiredFromCatalog.map((m) => m.formattedTag).join(", ")}`,
    );
  }
  if (step5.matchedFromCatalog.length > 0) {
    techParts.push(`משלימים: ${step5.matchedFromCatalog.map((m) => m.formattedTag).join(", ")}`);
  }
  if (step2.manufacturerUrl) {
    techParts.push(`דף יצרן: ${step2.manufacturerUrl}`);
  }

  return `${slangAndArabic} | מידע טכני: ${techParts.filter(Boolean).join(" | ")}`.trim();
}

const TARGET_FIELD_LABEL_MAP: Record<TargetedSearchFieldKey, string> = {
  full_product_name: "שם מוצר מלא רשמי",
  internal_sku: 'מק"ט פנימי',
  logistic_category: "קטגוריה לוגיסטית",
  unit_of_measure: "יחידת מידה",
  unit_weight_logistics: 'משקל יחידה מדויק בק"ג',
  commercial_alt_name: "שם מוצר מסחרי חלופי / קוד דגם (כגון PL130 / SK-107)",
  manufacturer: "יצרן רשמי (עם הוכחה מדף יצרן)",
  official_product_page: "דף מוצר רשמי באתר היצרן",
  technical_sheet_pdf: "מפרט טכני PDF רשמי (TDS)",
  israeli_standard: 'תקן ישראלי / בינלאומי רשמי (ת"י / EN)',
  coverage_and_mix: "כושר כיסוי, עובי ויחס ערבוב",
  application_guide: "הוראות יישום והכנת תשתית רשמיות",
  safety_and_limits: "אזהרות בטיחות והגבלות שימוש",
  product_relationships: "מוצרי חובה ומשלימים לפי הוראות היצרן",
  product_image: "תמונת מוצר ישירה מאתר היצרן",
  instructional_video: "סרטון הדרכה רשמי של היצרן",
  all_missing: "כל השדות החסרים (יצרן, דף רשמי, PDF, יישום, תמונה, סרטון)",
};

export async function runTargetedFieldSearch(params: {
  product: Product;
  catalog: Product[];
  targetField: TargetedSearchFieldKey;
}): Promise<TargetedFieldSearchResult> {
  const { product, targetField } = params;
  const fieldLabel = TARGET_FIELD_LABEL_MAP[targetField] || targetField;
  const existingHints = [
    product.slangKeywords,
    product.techSpec,
    product.manufacturerUrl,
    product.tdsUrl,
  ]
    .filter(Boolean)
    .join(" | ");

  const prompt = `אתה חוקר מוצרים ומומחה תקינה של "ח. סבן חומרי בניין (1994) בע״מ".
עלינו לבצע חיפוש ממוקד (Google Search) כדי לאמת ולהשלים שדה ספציפי חסר עבור המוצר:
- מק"ט פנימי: ${product.sku}
- שם מוצר בקטלוג: ${product.name}
- קטגוריה: ${product.category}
- יחידה ומשקל בקטלוג: ${product.unitLabel} · ${product.unitWeightKg || 0} ק"ג
- רמזים קיימים בטקסט המילון (אינם נחשבים אימות עד שיוכחו): ${existingHints || "אין"}
- השדה המבוקש לחיפוש ואימות: ${fieldLabel} (${targetField})

כללי אמינות קשיחים (חובה לציית להם):
1. אתר משווק/חנות קמעונאית (כגון h-saban.co.il, KSP, Home Center, Ace, Zap) אינו מקור יצרן רשמי.
2. תוצאת חיפוש (google.com/search וכו') אינה אימות — חובה להיכנס ולהסתמך רק על דף יצרן או מסמך רשמי של היצרן.
3. אין להסיק יצרן מתוך שם מסחרי בלבד! אם מצאת רק יצרן אפשרי ללא דף מוצר רשמי שתואם בדיוק למוצר, ציין manufacturerVerified: false.
4. אין להעתיק מפרט ממוצר דומה (למשל אל תיקח מפרט של PL200 עבור PL130 או ממוצר אחר).
5. אין להציג תקן ישראלי (ת"י) ללא התאמה מפורשת למוצר זה בדף היצרן.

החזר JSON תקין בלבד במבנה הבא:
{
  "searchedQueries": ["שאילתת חיפוש 1", "שאילתת חיפוש 2"],
  "foundValue": "הערך שנמצא עבור השדה המבוקש (או מחרוזת ריקה אם לא נמצאה הוכחה רשמית)",
  "possibleManufacturer": "שם יצרן אפשרי אם זוהה",
  "manufacturerVerified": false,
  "commercialAltName": "שם מסחרי חלופי או קוד דגם מדויק אם נמצא (או ריק)",
  "officialProductPageUrl": "URL לדף מוצר רשמי באתר היצרן (או ריק)",
  "technicalSheetPdfUrl": "URL ישיר לקובץ PDF מפרט טכני רשמי (או ריק)",
  "installationGuideUrl": "URL להוראות יישום רשמיות (או ריק)",
  "imageUrl": "URL ישיר לקובץ תמונת מוצר מאתר היצרן (או ריק)",
  "videoUrl": "URL ישיר לסרטון הדרכה רשמי (או ריק)",
  "israeliStandard": "תקן ישראלי מאומת למוצר זה בלבד (או ריק)",
  "evidenceUrl": "ה-URL המרכזי שמוכיח את הממצא",
  "reason": "הסבר תמציתי מה נמצא ואם אומת רשמית מול אתר היצרן או עדיין דורש בדיקה"
}`;

  const { response, modelUsed } = await generateWithGeminiFallback(prompt);
  const rawText = response.text || "";
  if (!rawText.trim()) {
    throw new Error("התקבלה תשובה ריקה מחיפוש המקור הממוקד.");
  }

  const parsed = extractJsonObject(rawText);
  const groundingSources = extractGroundingSources(response);
  const checkedAt = new Date().toISOString();

  const possibleManufacturer = asString(parsed["possibleManufacturer"]);
  const commercialAltName = asString(parsed["commercialAltName"]);
  const officialProductPageUrl = asHttpUrl(parsed["officialProductPageUrl"]);
  const technicalSheetPdfUrl = asHttpUrl(parsed["technicalSheetPdfUrl"]);
  const installationGuideUrl = asHttpUrl(parsed["installationGuideUrl"]);
  const imageUrl = asHttpUrl(parsed["imageUrl"]);
  const videoUrl = asHttpUrl(parsed["videoUrl"]);
  const israeliStandard = asString(parsed["israeliStandard"]);
  const aiFoundValue = asString(parsed["foundValue"]);
  const aiManufacturerVerified = Boolean(parsed["manufacturerVerified"]);

  const candidateEvidenceUrl =
    asHttpUrl(parsed["evidenceUrl"]) ||
    officialProductPageUrl ||
    technicalSheetPdfUrl ||
    installationGuideUrl ||
    (targetField === "product_image" ? imageUrl : "") ||
    (targetField === "instructional_video" ? videoUrl : "") ||
    groundingSources[0]?.uri ||
    "";

  const brandHint = `${possibleManufacturer} ${commercialAltName} ${product.name}`.trim();
  const officialCheck = isOfficialManufacturerSource(candidateEvidenceUrl, brandHint);
  const hasGroundedOfficial = groundingSources.some(
    (g) => isOfficialManufacturerSource(g.uri, brandHint).isOfficial,
  );

  // Strict verification gate
  let status: FieldAuditStatus = "MISSING";
  let sourceType: AuditSourceType = officialCheck.sourceType;
  let reason = asString(parsed["reason"]);
  let finalValue = aiFoundValue;

  if (targetField === "official_product_page" && officialProductPageUrl) {
    finalValue = officialProductPageUrl;
  } else if (targetField === "technical_sheet_pdf" && technicalSheetPdfUrl) {
    finalValue = technicalSheetPdfUrl;
  } else if (targetField === "product_image" && imageUrl) {
    finalValue = imageUrl;
  } else if (targetField === "instructional_video" && videoUrl) {
    finalValue = videoUrl;
  } else if (targetField === "commercial_alt_name" && commercialAltName) {
    finalValue = commercialAltName;
  } else if (targetField === "manufacturer" && possibleManufacturer) {
    finalValue = possibleManufacturer;
  } else if (targetField === "israeli_standard" && israeliStandard) {
    finalValue = israeliStandard;
  }

  const isUrlOfficiallyValid = officialCheck.isOfficial;
  const hasDirectProof =
    isUrlOfficiallyValid &&
    Boolean(finalValue) &&
    (hasGroundedOfficial || groundingSources.length > 0);

  if (!finalValue && !candidateEvidenceUrl) {
    status = "MISSING";
    sourceType = "none";
    reason = reason || "לא נמצאה הוכחה רשמית באתר היצרן";
  } else if (!isUrlOfficiallyValid) {
    status = "UNVERIFIED";
    reason = `${officialCheck.reason}${reason ? ` · ${reason}` : ""}`;
  } else if (targetField === "manufacturer" && !aiManufacturerVerified) {
    status = "UNVERIFIED";
    sourceType = "unverified_text";
    reason =
      reason ||
      `זוהה יצרן אפשרי (${possibleManufacturer || finalValue}) — אין להסיק יצרן משם מסחרי ללא התאמה רשמית מפורשת`;
  } else if (
    targetField === "technical_sheet_pdf" &&
    !/\.pdf(\?|$)|tds|datasheet|מפרט/i.test(finalValue)
  ) {
    status = "UNVERIFIED";
    reason = reason || "נמצא קישור יצרן אך אינו מסמך PDF / מפרט טכני ישיר";
  } else if (hasDirectProof) {
    status = "VERIFIED";
    sourceType = "official_manufacturer";
    reason = reason || `אומת מול מקור יצרן רשמי (${officialCheck.domain})`;
  } else {
    status = "UNVERIFIED";
    reason = reason || "נמצא מועמד — ממתין לאימות מקור יצרן מבוסס";
  }

  return {
    sku: product.sku,
    targetField,
    searchedQueries: asStringArray(parsed["searchedQueries"]),
    foundValue: finalValue,
    ...(possibleManufacturer ? { possibleManufacturer } : {}),
    ...(commercialAltName ? { commercialAltName } : {}),
    ...(officialProductPageUrl ? { officialProductPageUrl } : {}),
    ...(technicalSheetPdfUrl ? { technicalSheetPdfUrl } : {}),
    ...(installationGuideUrl ? { installationGuideUrl } : {}),
    ...(imageUrl ? { imageUrl } : {}),
    ...(videoUrl ? { videoUrl } : {}),
    ...(israeliStandard ? { israeliStandard } : {}),
    source: officialCheck.domain || "Google Search Grounding",
    sourceUrl: candidateEvidenceUrl,
    sourceType,
    status,
    checkedAt,
    reason,
    groundingSources,
    modelUsed,
  };
}

export async function runFiveStepProductEnrichment(params: {
  product: Product;
  catalog: Product[];
}): Promise<ProductFiveStepEnrichment> {
  const { product, catalog } = params;
  const catalogIndex = buildCatalogIndexText(catalog, product);
  const currentCombined = [
    product.slangKeywords,
    product.techSpec ? `מידע טכני: ${product.techSpec}` : "",
  ]
    .filter(Boolean)
    .join(" | ");

  const prompt = `אתה מומחה חומרי בניין, תקנים ישראליים ולוגיסטיקה של "ח. סבן חומרי בניין (1994) בע״מ".
תפקידך להפעיל את **מנוע אימות והעשרת ידע 5 שלבים** עבור המוצר שלהלן מתוך טאב מילון_לוגיסט, תוך שימוש בחיפוש גוגל (Google Search) לאימות מול דפי יצרן רשמיים בלבד (Sika, תרמוקיר, כרמית מיסטר פיקס, טמבור, נירלט, Knauf, נשר, איטונג), מפרטי TDS PDF, תקנים ישראליים (ת"י), משקלי יחידה, סרטוני הדרכה רשמיים, וידע מכירתי לנציג דלפק (ללא מחירים).

פרטי המוצר הנוכחיים בגליון (מילון_לוגיסט):
- מק"ט: ${product.sku}
- שם רשמי (קומקס): ${product.name}
- קטגוריה: ${product.category}
- יחידת מידה: ${product.unitLabel}
- משקל נוכחי בגליון: ${typeof product.unitWeightKg === "number" ? product.unitWeightKg : 0} ק"ג
- מחסן משויך: ${product.preferredWarehouse || "סניף החרש 10"}
- ערך קיים בעמודת סלנג/מידע טכני (לא מאומת): ${currentCombined || "ריק"}

אינדקס הקטלוג החי של מילון_לוגיסט (sku | שם רשמי | קטגוריה | יחידה | משקל):
${catalogIndex}

החזר תשובה בפורמט JSON תקין בלבד (ללא טקסט מסביב):
{
  "commercialAltName": "שם מסחרי חלופי או קוד דגם מאומת (כגון PL130) אם אומת בדף היצרן, או ריק",
  "officialProductPageUrl": "קישור ישיר לדף המוצר הרשמי באתר היצרן בלבד (לא אתר משווק ולא דף חיפוש גוגל)",
  "step1Identity": {
    "manufacturer": "שם היצרן המאומת בלבד (אין להסיק משם מסחרי בלבד! אם לא אומת ציין לא זוהה)",
    "manufacturerConfidence": 0.9,
    "productLine": "סדרה/קו מוצרים",
    "unitOfMeasure": "${product.unitLabel}",
    "hebrewSlang": ["כינוי שטח 1", "כינוי קבלנים 2", "כינוי 3"],
    "arabicKeywords": ["مرادف عربي 1", "كلمة بحث 2", "כגון اسمنت / طينة / غراء سيراميك / جبس / روبة"]
  },
  "step2Technical": {
    "israeliStandard": "תקן ישראלי מדויק רק אם נמצא מפורשות לדגם זה בדף היצרן (או ריק)",
    "gradeClass": "דרגת חוזק/סיווג",
    "coverageRate": "כושר כיסוי ליחידה / למ\\"ר / לעובי יישום",
    "mixingRatio": "יחס ערבוב מים/דבק",
    "manufacturerUrl": "קישור מאומת לדף היצרן מתוצאות החיפוש",
    "technicalSheetUrl": "קישור ישיר לקובץ מפרט טכני PDF / TDS רשמי (אם קיים)",
    "installationGuideUrl": "קישור להוראות יישום רשמיות (אם קיים)"
  },
  "mediaAndDocs": {
    "imageUrl": "קישור ישיר לתמונת מוצר רשמית מאתר היצרן (או ריק — אל תמציא)",
    "videoUrl": "קישור ישיר לסרטון הדרכת יישום רשמי של היצרן (או ריק — לעולם אל תמציא קישור!)"
  },
  "step3Logistics": {
    "weightKg": 25,
    "weightSourceNote": "מקור משקל היחידה (${product.unitLabel})",
    "palletUnitsCount": "מספר יחידות במשטח או ללא נתון משטח",
    "fiveTonTruckRule": "כלל 5 טון: עד 5,000 ק\\"ג משאית פלטה (עלי), מעל 5,000 ק\\"ג חובת מנוף (חכמת)"
  },
  "step4Application": {
    "surfacePrep": ["שלב 1 הכנת תשתית", "שלב 2 יישום", "שלב 3 גימור"],
    "primerAndWaterRatio": "הנחיות פריימר מותנה תשתית ויחס מים מדויק",
    "curingAndOpenTime": "זמן פתיחה, זמן עבודה וזמן ייבוש",
    "criticalWarnings": ["אזהרת בטיחות/אי-תאימות קריטית"],
    "mandatoryPreSteps": [
      { "step": "פעולה מקדימה נדרשת (חובה_לפני)", "riskIfSkipped": "הסיכון ההנדסי" }
    ]
  },
  "step5Complementary": {
    "requiredSkus": [
      {
        "sku": "מקט קיים באינדקס בלבד",
        "reason": "מדוע היצרן מחייב מוצר זה",
        "applicationCondition": "באיזה תנאי/תשתית הוא חובה"
      }
    ],
    "matchedSkus": [
      {
        "sku": "מקט קיים בדיוק באינדקס למעלה",
        "reason": "מדוע נדרש להשלמת המערכת",
        "applicationCondition": "מתי להציע ללקוח"
      }
    ],
    "missingCatalogNotes": ["הערה אם חסר פריט משלים חיוני שאינו מופיע בקטלוג מילון_לוגיסט"]
  },
  "salesEngine": {
    "whatItDoes": "מה המוצר עושה במשפט ברור",
    "targetCustomer": "למי הוא מתאים",
    "questionsToAsk": ["שאלה 1 שנציג שואל את הלקוח לפני המלצה", "שאלה 2"],
    "contraindications": ["מתי אסור להשתמש במוצר"],
    "commonMistakes": ["טעות יישום נפוצה בשטח שיש להזהיר ממנה"],
    "mandatorySummary": "סיכום מוצר חובה",
    "complementarySummary": "סיכום מוצרים משלימים",
    "solutionPitch": "הסבר קצר לנציג איך להציג ללקוח פתרון שלם (ללא מחירים)"
  }
}

כללי אמינות קריטיים:
1. אסור להמציא מק"טים, מפרטים, תקנים, משקלים או קישורי וידאו/תמונה! אם אינך מוצא מקור רשמי — השאר מחרוזת ריקה "".
2. אתר משווק (כגון h-saban.co.il, KSP, Zap) ותוצאות חיפוש (google.com/search) אינם מקור יצרן ואסור להשתמש בהם כ-officialProductPageUrl.
3. אין להעתיק מפרט ממוצר דומה ואין להסיק יצרן מתוך שם מסחרי בלבד.
4. ב-requiredSkus וב-matchedSkus מותר לבחור אך ורק מק"טים שמופיעים בפועל באינדקס מילון_לוגיסט למעלה (ולא ${product.sku}).
5. לעולם אל תסמן פריימר כחובה לכל חומר איטום באופן גורף — רק אם הוראת יצרן מאומתת דורשת זאת לתשתית מסוימת.
6. אין לכלול מחירים או סכומי כסף בשום שדה.`;

  const { response, modelUsed } = await generateWithGeminiFallback(prompt);
  const rawText = response.text || "";
  if (!rawText.trim()) {
    throw new Error("התקבלה תשובה ריקה ממנוע הידע של Gemini.");
  }

  const parsed = extractJsonObject(rawText);
  const groundingSources = extractGroundingSources(response);

  const rawStep1 = (parsed["step1Identity"] || {}) as Record<string, unknown>;
  const rawStep2 = (parsed["step2Technical"] || {}) as Record<string, unknown>;
  const rawMedia = (parsed["mediaAndDocs"] || {}) as Record<string, unknown>;
  const rawStep3 = (parsed["step3Logistics"] || {}) as Record<string, unknown>;
  const rawStep4 = (parsed["step4Application"] || {}) as Record<string, unknown>;
  const rawStep5 = (parsed["step5Complementary"] || {}) as Record<string, unknown>;
  const rawSales = (parsed["salesEngine"] || {}) as Record<string, unknown>;

  const commercialAltName = asString(parsed["commercialAltName"]);
  const fallbackWeight =
    typeof product.unitWeightKg === "number" && product.unitWeightKg > 0 ? product.unitWeightKg : 0;
  const weightKg = asPositiveWeight(rawStep3["weightKg"], fallbackWeight);
  const fiveTon = computeFiveTonLogistics(weightKg);
  const unitsToFiveTons = fiveTon.firstCraneUnit;
  const requiresCraneAlert = weightKg >= 1000;

  const aiMfg = asString(rawStep1["manufacturer"]);
  const detectedFromName = detectPreferredManufacturer(`${product.name} ${commercialAltName}`);
  const manufacturer = aiMfg && aiMfg !== "לא זוהה" ? aiMfg : detectedFromName.manufacturer || "";
  const brandHint = `${manufacturer} ${commercialAltName} ${product.name}`.trim();

  // Only keep official URLs as verified manufacturer sources; reject distributors & search results
  const rawOfficialPage =
    asHttpUrl(parsed["officialProductPageUrl"]) || asHttpUrl(rawStep2["manufacturerUrl"]);
  const groundedOfficialUrl =
    groundingSources.find((g) => isOfficialManufacturerSource(g.uri, brandHint).isOfficial)?.uri ||
    "";
  const officialProductPageUrl = isOfficialManufacturerSource(rawOfficialPage, brandHint).isOfficial
    ? rawOfficialPage
    : groundedOfficialUrl;

  const rawTdsUrl = asHttpUrl(rawStep2["technicalSheetUrl"]);
  const technicalSheetUrl = isOfficialManufacturerSource(rawTdsUrl, brandHint).isOfficial
    ? rawTdsUrl
    : "";
  const rawGuideUrl = asHttpUrl(rawStep2["installationGuideUrl"]);
  const installationGuideUrl = isOfficialManufacturerSource(rawGuideUrl, brandHint).isOfficial
    ? rawGuideUrl
    : "";

  const manufacturerUrl = officialProductPageUrl || technicalSheetUrl || rawOfficialPage;
  const primaryOfficialCheck = isOfficialManufacturerSource(
    officialProductPageUrl || technicalSheetUrl || installationGuideUrl,
    brandHint,
  );
  const hasGroundedSource =
    groundingSources.length > 0 && primaryOfficialCheck.isOfficial && Boolean(manufacturer);

  const sourceDomain = primaryOfficialCheck.domain || extractDomainFromUrl(manufacturerUrl);

  const rawConfidence = Number(rawStep1["manufacturerConfidence"]);
  const manufacturerConfidence = Number.isFinite(rawConfidence)
    ? Math.max(0, Math.min(1, rawConfidence))
    : hasGroundedSource
      ? 0.9
      : 0.5;

  const nowIso = new Date().toISOString();

  const step1Identity: EnrichmentStep1Identity = {
    manufacturer: manufacturer || "טרם אומת יצרן",
    manufacturerConfidence,
    manufacturerVerified: hasGroundedSource,
    productLine: asString(rawStep1["productLine"], product.category || ""),
    unitOfMeasure: asString(rawStep1["unitOfMeasure"], product.unitLabel || "יחידה"),
    hebrewSlang: asStringArray(rawStep1["hebrewSlang"]),
    arabicKeywords: asStringArray(rawStep1["arabicKeywords"]),
  };

  const step2Technical: EnrichmentStep2Technical = {
    israeliStandard: asString(rawStep2["israeliStandard"], ""),
    gradeClass: asString(rawStep2["gradeClass"]),
    coverageRate: asString(rawStep2["coverageRate"]),
    mixingRatio: asString(rawStep2["mixingRatio"]),
    manufacturerUrl,
    technicalSheetUrl,
    installationGuideUrl,
    sourceDomain,
  };

  const defaultTruckRule = fiveTon.isValidWeight
    ? fiveTon.note
    : 'עד 5,000 ק"ג (5 טון) משאית פלטה (עלי); מעל 5 טון חובה משאית מנוף (חכמת).';

  const step3Logistics: EnrichmentStep3Logistics = {
    weightKg,
    weightSourceNote: asString(rawStep3["weightSourceNote"]),
    palletUnitsCount: asString(rawStep3["palletUnitsCount"], "ללא נתון משטח"),
    unitsToFiveTons,
    palletMaxUnits: fiveTon.palletMaxUnits,
    firstCraneUnit: fiveTon.firstCraneUnit,
    fiveTonTruckRule: asString(rawStep3["fiveTonTruckRule"], defaultTruckRule),
    requiresCraneAlert,
  };

  const rawMandatory = Array.isArray(rawStep4["mandatoryPreSteps"])
    ? (rawStep4["mandatoryPreSteps"] as Array<Record<string, unknown>>)
    : [];
  const mandatoryPreSteps: MandatoryPreStep[] = rawMandatory
    .map((m) => ({
      step: asString(m?.["step"]),
      riskIfSkipped: asString(m?.["riskIfSkipped"]),
    }))
    .filter((m) => Boolean(m.step));

  const step4Application: EnrichmentStep4Application = {
    surfacePrep: asStringArray(rawStep4["surfacePrep"]),
    primerAndWaterRatio: asString(rawStep4["primerAndWaterRatio"]),
    curingAndOpenTime: asString(rawStep4["curingAndOpenTime"]),
    criticalWarnings: asStringArray(rawStep4["criticalWarnings"]),
    mandatoryPreSteps,
  };

  const verificationStatus: VerificationStatus = hasGroundedSource ? "VERIFIED" : "UNVERIFIED";

  // Validate BOTH requiredSkus and matchedSkus strictly against live מילון_לוגיסט catalog
  const seenSkus = new Set<string>();
  const requiredFromCatalog: ValidatedComplementaryProduct[] = [];
  const matchedFromCatalog: ValidatedComplementaryProduct[] = [];

  const rawRequired = Array.isArray(rawStep5["requiredSkus"])
    ? (rawStep5["requiredSkus"] as Array<Record<string, unknown>>)
    : [];
  for (const candidate of rawRequired) {
    const candidateSku = normalizeSku(candidate?.["sku"]);
    if (!candidateSku || skusMatch(candidateSku, product.sku)) continue;
    const realProduct = catalog.find((p) => skusMatch(p.sku, candidateSku));
    if (!realProduct) continue;
    const normReal = normalizeSku(realProduct.sku);
    if (seenSkus.has(normReal)) continue;
    seenSkus.add(normReal);

    requiredFromCatalog.push({
      sku: realProduct.sku,
      officialName: realProduct.name,
      reason: asString(candidate?.["reason"], "מוצר חובה לפי הוראת היצרן"),
      applicationCondition: asString(
        candidate?.["applicationCondition"],
        "חובה בהתאם לתשתית/הוראת היישום",
      ),
      formattedTag: `[${realProduct.name} | מק"ט: ${realProduct.sku}]`,
      relationshipType: "REQUIRED",
      verificationStatus,
      confidenceScore: verificationStatus === "VERIFIED" ? 90 : 70,
    });
  }

  const rawMatched = Array.isArray(rawStep5["matchedSkus"])
    ? (rawStep5["matchedSkus"] as Array<Record<string, unknown>>)
    : [];
  for (const candidate of rawMatched) {
    const candidateSku = normalizeSku(candidate?.["sku"]);
    if (!candidateSku || skusMatch(candidateSku, product.sku)) continue;
    const realProduct = catalog.find((p) => skusMatch(p.sku, candidateSku));
    if (!realProduct) continue;
    const normReal = normalizeSku(realProduct.sku);
    if (seenSkus.has(normReal)) continue;
    seenSkus.add(normReal);

    matchedFromCatalog.push({
      sku: realProduct.sku,
      officialName: realProduct.name,
      reason: asString(candidate?.["reason"], "מוצר משלים תואם מערכת"),
      applicationCondition: asString(candidate?.["applicationCondition"], "מומלץ להשלמת העבודה"),
      formattedTag: `[${realProduct.name} | מק"ט: ${realProduct.sku}]`,
      relationshipType: "COMPLEMENTARY",
      verificationStatus,
      confidenceScore: verificationStatus === "VERIFIED" ? 88 : 68,
    });
  }

  const step5Complementary: EnrichmentStep5Complementary = {
    requiredFromCatalog,
    matchedFromCatalog,
    missingCatalogNotes: asStringArray(rawStep5["missingCatalogNotes"]),
  };

  const rawImageUrl = asHttpUrl(rawMedia["imageUrl"]);
  const rawVideoUrl = asHttpUrl(rawMedia["videoUrl"]);
  const fieldAuditRecords: Record<string, Partial<CanonicalFieldAuditRecord>> = {};
  if (hasGroundedSource && officialProductPageUrl) {
    fieldAuditRecords["manufacturer"] = {
      value: manufacturer,
      status: "VERIFIED",
      source: sourceDomain,
      sourceUrl: officialProductPageUrl,
      sourceType: "official_manufacturer",
      checkedAt: nowIso,
      reason: `יצרן אומת בחיפוש גוגל מול דף יצרן (${sourceDomain})`,
    };
    fieldAuditRecords["official_product_page"] = {
      value: officialProductPageUrl,
      status: "VERIFIED",
      source: sourceDomain,
      sourceUrl: officialProductPageUrl,
      sourceType: "official_manufacturer",
      checkedAt: nowIso,
      reason: `דף מוצר רשמי (${sourceDomain})`,
    };
  }
  if (
    hasGroundedSource &&
    technicalSheetUrl &&
    /\.pdf(\?|$)|tds|datasheet/i.test(technicalSheetUrl)
  ) {
    fieldAuditRecords["technical_sheet_pdf"] = {
      value: technicalSheetUrl,
      status: "VERIFIED",
      source: extractDomainFromUrl(technicalSheetUrl) || sourceDomain,
      sourceUrl: technicalSheetUrl,
      sourceType: "official_manufacturer",
      checkedAt: nowIso,
      reason: "קובץ מפרט טכני רשמי (TDS)",
    };
  }
  if (hasGroundedSource && commercialAltName) {
    fieldAuditRecords["commercial_alt_name"] = {
      value: commercialAltName,
      status: "VERIFIED",
      source: sourceDomain,
      sourceUrl: officialProductPageUrl || manufacturerUrl,
      sourceType: "official_manufacturer",
      checkedAt: nowIso,
      reason: `קוד/שם מסחרי מאומת (${commercialAltName})`,
    };
  }
  if (hasGroundedSource && step2Technical.israeliStandard) {
    fieldAuditRecords["israeli_standard"] = {
      value: step2Technical.israeliStandard,
      status: "VERIFIED",
      source: sourceDomain,
      sourceUrl: officialProductPageUrl || technicalSheetUrl,
      sourceType: "official_manufacturer",
      checkedAt: nowIso,
      reason: `תקן מאומת (${step2Technical.israeliStandard})`,
    };
  }

  const mediaAndDocs: ProductMediaAndDocs = {
    imageUrl: rawImageUrl || (product.hasRealImage && product.image ? product.image : ""),
    videoUrl: rawVideoUrl || product.videoUrl || product.mediaUrl || "",
    technicalSheetUrl,
    installationGuideUrl,
    sourceDomain,
    verifiedAt: hasGroundedSource ? nowIso : "",
    ...(officialProductPageUrl ? { officialProductPageUrl } : {}),
    ...(commercialAltName ? { commercialAltName } : {}),
    ...(Object.keys(fieldAuditRecords).length > 0 ? { fieldAuditRecords } : {}),
  };

  const salesEngine: SalesEngineLayer = {
    whatItDoes: asString(rawSales["whatItDoes"], `${product.name} (${product.category})`),
    targetCustomer: asString(rawSales["targetCustomer"], "קבלנים ואנשי מקצוע"),
    questionsToAsk: asStringArray(rawSales["questionsToAsk"]),
    contraindications: asStringArray(rawSales["contraindications"]),
    commonMistakes: asStringArray(rawSales["commonMistakes"]),
    mandatorySummary: asString(
      rawSales["mandatorySummary"],
      requiredFromCatalog.map((r) => r.formattedTag).join(", ") || "לפי תנאי תשתית",
    ),
    complementarySummary: asString(
      rawSales["complementarySummary"],
      matchedFromCatalog.map((m) => m.formattedTag).join(", "),
    ),
    solutionPitch: asString(rawSales["solutionPitch"]),
  };

  const enrichedText = buildEnrichedSheetText({
    step1: step1Identity,
    step2: step2Technical,
    step3: step3Logistics,
    step4: step4Application,
    step5: step5Complementary,
  });

  const allCompSkus = Array.from(
    new Set([...requiredFromCatalog.map((r) => r.sku), ...matchedFromCatalog.map((m) => m.sku)]),
  );

  return {
    sku: product.sku,
    officialName: product.name,
    ...(commercialAltName ? { commercialAltName } : {}),
    ...(officialProductPageUrl ? { officialProductPageUrl } : {}),
    step1Identity,
    step2Technical,
    step3Logistics,
    step4Application,
    step5Complementary,
    mediaAndDocs,
    salesEngine,
    verificationStatus,
    weightKg,
    complementarySkus: allCompSkus,
    enrichedText,
    groundingSources,
    modelUsed,
    generatedAt: nowIso,
  };
}
