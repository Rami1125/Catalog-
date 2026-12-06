// ============================================================================
// Server-Side 5-Step Product Knowledge Automation Engine (מילון_לוגסטי)
// Uses @google/genai with gemini-4-hydrogen + Google Search Grounding
// ============================================================================

import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import type {
  EnrichmentStep1Identity,
  EnrichmentStep2Technical,
  EnrichmentStep3Logistics,
  EnrichmentStep4Application,
  EnrichmentStep5Complementary,
  GroundingSource,
  MandatoryPreStep,
  ProductFiveStepEnrichment,
  ValidatedComplementaryProduct,
} from "@/types/enrichment";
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
    .slice(0, 95)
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
  return sources.slice(0, 8);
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
  if (step5.matchedFromCatalog.length > 0) {
    techParts.push(`משלימים: ${step5.matchedFromCatalog.map((m) => m.formattedTag).join(", ")}`);
  }
  if (step2.manufacturerUrl) {
    techParts.push(`דף יצרן: ${step2.manufacturerUrl}`);
  }

  return `${slangAndArabic} | מידע טכני: ${techParts.filter(Boolean).join(" | ")}`.trim();
}

export async function runFiveStepProductEnrichment(params: {
  product: Product;
  catalog: Product[];
}): Promise<ProductFiveStepEnrichment> {
  const apiKeys = getGeminiApiKeys();
  if (apiKeys.length === 0) {
    throw new Error("מפתח GEMINI_API_KEY (או GOOGLE_GENERATIVE_AI_API_KEY) חסר בהגדרות השרת.");
  }

  const { product, catalog } = params;
  const catalogIndex = buildCatalogIndexText(catalog, product);
  const currentCombined = [
    product.slangKeywords,
    product.techSpec ? `מידע טכני: ${product.techSpec}` : "",
  ]
    .filter(Boolean)
    .join(" | ");

  const prompt = `אתה מומחה חומרי בניין, תקנים ישראליים ולוגיסטיקה של "ח. סבן חומרי בניין (1994) בע״מ".
תפקידך להפעיל את **מנוע אוטומציית ידע 5 שלבים** עבור המוצר שלהלן מתוך גליון מילון_לוגסטי, תוך שימוש בחיפוש גוגל (Google Search) לאימות דפי יצרן (נשר, תרמוקיר, סיקה, טמבור, נירלט, קנאוף, כרמית מיסטר פיקס, איטונג, אשטרום וכו'), תקנים ישראליים (ת"י), כושרי כיסוי, יחסי ערבוב ומשקלי יחידה אמיתיים.

פרטי המוצר הנוכחיים בגליון (מילון_לוגסטי):
- מק"ט: ${product.sku}
- שם רשמי (קומקס): ${product.name}
- קטגוריה: ${product.category}
- יחידת מידה: ${product.unitLabel}
- משקל נוכחי בגליון: ${typeof product.unitWeightKg === "number" ? product.unitWeightKg : 0} ק"ג
- מחסן משויך: ${product.preferredWarehouse || "סניף החרש 10"}
- ערך קיים בעמודת סלנג/מידע טכני: ${currentCombined || "ריק"}

אינדקס הקטלוג החי של מילון_לוגסטי (sku | שם רשמי | קטגוריה | יחידה | משקל):
${catalogIndex}

בצע את 5 השלבים בדיוק רב והחזר תשובה בפורמט JSON תקין בלבד (ללא טקסט מסביב):
{
  "step1Identity": {
    "manufacturer": "שם היצרן המדויק",
    "productLine": "סדרה/קו מוצרים",
    "unitOfMeasure": "${product.unitLabel}",
    "hebrewSlang": ["כינוי שטח 1", "כינוי קבלנים 2", "כינוי 3"],
    "arabicKeywords": ["مرادف عربي 1", "كلمة بحث 2", "כגון اسمنت / طينة / غراء سيراميك / جبس / روبة"]
  },
  "step2Technical": {
    "israeliStandard": "תקן ישראלי מדויק כגון ת\\"י 4004 או ת\\"י 1",
    "gradeClass": "דרגת חוזק/סיווג כגון C2TE S1 או CEM II/B-LL 42.5N",
    "coverageRate": "כושר כיסוי ליחידה / למ\\"ר / לעובי יישום",
    "mixingRatio": "יחס ערבוב מים/דבק",
    "manufacturerUrl": "קישור מאומת לדף היצרן או קובץ מפרט מהחיפוש"
  },
  "step3Logistics": {
    "weightKg": 25,
    "weightSourceNote": "הסבר קצר על משקל היחידה (${product.unitLabel}) וכמה יחידות במשטח אם רלוונטי",
    "palletUnitsCount": "מספר יחידות במשטח או ציין ללא משטח",
    "fiveTonTruckRule": "הסבר מדויק לגבי כלל 5 טון (5,000 ק\\"ג): עד 5 טון שיבוץ למשאית פלטה (עלי), מעל 5 טון חובת משאית מנוף (חכמת)"
  },
  "step4Application": {
    "surfacePrep": ["שלב 1 הכנת תשתית", "שלב 2 יישום", "שלב 3 גימור"],
    "primerAndWaterRatio": "הנחיות פריימר ויחס מים מדויק",
    "curingAndOpenTime": "זמן פתיחה, זמן עבודה וזמן ייבוש/התייצבות",
    "criticalWarnings": ["אזהרת בטיחות/תאימות קריטית כגון אסור לערבב עם גבס"],
    "mandatoryPreSteps": [
      { "step": "פעולה מקדימה נדרשת (חובה_לפני)", "riskIfSkipped": "הסיכון ההנדסי אם מדלגים" }
    ]
  },
  "step5Complementary": {
    "matchedSkus": [
      { "sku": "מקט קיים בדיוק מתוך האינדקס למעלה", "reason": "מדוע נדרש להשלמת המערכת" }
    ],
    "missingCatalogNotes": ["הערה אם חסר פריט משלים חיוני שאינו מופיע בקטלוג מילון_לוגסטי"]
  }
}

כללים קריטיים:
1. ב-step5Complementary.matchedSkus מותר לבחור אך ורק מק"טים שמופיעים בפועל באינדקס של מילון_לוגסטי למעלה (ואסור לכלול את המק"ט של המוצר עצמו ${product.sku}).
2. weightKg חייב להיות מספר חיובי מדויק ליחידה בודדת (${product.unitLabel}) ולא למשטח שלם (אלא אם היחידה היא משטח/בלה).
3. אל תכלול מחירים או סכומי כסף בשום שדה.`;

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
          // Brief backoff before rotating key / trying lighter model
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
        "מכסת הבקשות של מפתח ה-Gemini API (429 RESOURCE_EXHAUSTED) מוצתה כעת. יש לבדוק את המכסה והחיוב ב-Google AI Studio (ai.dev/rate-limit) או להגדיר מפתח נוסף/בתשלום במשתני הסביבה ב-Vercel (GEMINI_API_KEY / GEMINI_API_KEYS).",
      );
    }
    throw lastError instanceof Error ? lastError : new Error("שגיאה בקריאת מודל הידע של Gemini.");
  }

  const rawText = response.text || "";
  if (!rawText.trim()) {
    throw new Error("התקבלה תשובה ריקה ממנוע הידע של Gemini.");
  }

  const parsed = extractJsonObject(rawText);
  const groundingSources = extractGroundingSources(response);

  const rawStep1 = (parsed["step1Identity"] || {}) as Record<string, unknown>;
  const rawStep2 = (parsed["step2Technical"] || {}) as Record<string, unknown>;
  const rawStep3 = (parsed["step3Logistics"] || {}) as Record<string, unknown>;
  const rawStep4 = (parsed["step4Application"] || {}) as Record<string, unknown>;
  const rawStep5 = (parsed["step5Complementary"] || {}) as Record<string, unknown>;

  const fallbackWeight =
    typeof product.unitWeightKg === "number" && product.unitWeightKg > 0 ? product.unitWeightKg : 0;
  const weightKg = asPositiveWeight(rawStep3["weightKg"], fallbackWeight);
  const unitsToFiveTons = weightKg > 0 ? Math.ceil(5000 / weightKg) : null;
  const requiresCraneAlert = weightKg >= 1000;

  const firstVerifiedUrl = groundingSources[0]?.uri || "";
  const rawMfgUrl = asString(rawStep2["manufacturerUrl"]);
  const manufacturerUrl = rawMfgUrl.startsWith("http") ? rawMfgUrl : firstVerifiedUrl;

  const step1Identity: EnrichmentStep1Identity = {
    manufacturer: asString(rawStep1["manufacturer"], product.brand || "יצרן תקני"),
    productLine: asString(rawStep1["productLine"], product.category || ""),
    unitOfMeasure: asString(rawStep1["unitOfMeasure"], product.unitLabel || "יחידה"),
    hebrewSlang: asStringArray(rawStep1["hebrewSlang"]),
    arabicKeywords: asStringArray(rawStep1["arabicKeywords"]),
  };

  const step2Technical: EnrichmentStep2Technical = {
    israeliStandard: asString(rawStep2["israeliStandard"], "תקן ישראלי מאומת"),
    gradeClass: asString(rawStep2["gradeClass"]),
    coverageRate: asString(rawStep2["coverageRate"]),
    mixingRatio: asString(rawStep2["mixingRatio"]),
    manufacturerUrl,
  };

  const defaultTruckRule =
    unitsToFiveTons !== null
      ? `משקל יחידה ${weightKg} ק"ג — החל מ-${unitsToFiveTons.toLocaleString()} יחידות (מעל 5,000 ק"ג) חובה לשבץ משאית מנוף (חכמת); עד 5 טון ניתן במשאית פלטה (עלי).`
      : 'עד 5,000 ק"ג (5 טון) משאית פלטה (עלי); מעל 5 טון חובה משאית מנוף (חכמת).';

  const step3Logistics: EnrichmentStep3Logistics = {
    weightKg,
    weightSourceNote: asString(rawStep3["weightSourceNote"]),
    palletUnitsCount: asString(rawStep3["palletUnitsCount"], "ללא נתון משטח"),
    unitsToFiveTons,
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

  // Strict server-side verification against live מילון_לוגסטי catalog
  const rawMatched = Array.isArray(rawStep5["matchedSkus"])
    ? (rawStep5["matchedSkus"] as Array<Record<string, unknown>>)
    : [];
  const seenSkus = new Set<string>();
  const matchedFromCatalog: ValidatedComplementaryProduct[] = [];

  for (const candidate of rawMatched) {
    const candidateSku = normalizeSku(candidate?.["sku"]);
    if (!candidateSku || skusMatch(candidateSku, product.sku)) continue;
    const realProduct = catalog.find((p) => skusMatch(p.sku, candidateSku));
    if (!realProduct) continue;
    if (seenSkus.has(realProduct.sku)) continue;
    seenSkus.add(realProduct.sku);

    matchedFromCatalog.push({
      sku: realProduct.sku,
      officialName: realProduct.name,
      reason: asString(candidate?.["reason"], "מוצר משלים תואם מערכת"),
      formattedTag: `[${realProduct.name} | מק"ט: ${realProduct.sku}]`,
    });
  }

  const step5Complementary: EnrichmentStep5Complementary = {
    matchedFromCatalog,
    missingCatalogNotes: asStringArray(rawStep5["missingCatalogNotes"]),
  };

  const enrichedText = buildEnrichedSheetText({
    step1: step1Identity,
    step2: step2Technical,
    step3: step3Logistics,
    step4: step4Application,
    step5: step5Complementary,
  });

  return {
    sku: product.sku,
    officialName: product.name,
    step1Identity,
    step2Technical,
    step3Logistics,
    step4Application,
    step5Complementary,
    weightKg,
    complementarySkus: matchedFromCatalog.map((m) => m.sku),
    enrichedText,
    groundingSources,
    modelUsed,
    generatedAt: new Date().toISOString(),
  };
}
