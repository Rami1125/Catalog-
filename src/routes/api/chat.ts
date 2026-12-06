import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createFileRoute } from "@tanstack/react-router";
import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  streamText,
  type UIMessage,
} from "ai";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit.server";
import { findProduct, type Product } from "@/lib/sku";

type ChatRequestBody = { messages?: unknown; sku?: unknown };

const OFFICIAL_IMAGES: Record<string, { name: string; url: string }> = {
  "10701": {
    name: "סיקה טופ 107",
    url: "https://www.ramo.co.il/_next/image?url=https%3A%2F%2Ffsta9bejnq4gsbv5.public.blob.vercel-storage.com%2Fproducts%2Fimage-1780415805788-b0d4nb.png&w=1920&q=80",
  },
  "19255": {
    name: "סיקה סרם 255 סטארפלקס",
    url: "https://gilar.co.il/wp-content/uploads/2020/03/GLR_MOCKUP_SITE_PICS_013.webp",
  },
  "15181": {
    name: "טיט לריצוף 181 כרמית מיסטר פיקס",
    url: "https://www.carmit-mrfix.com/wp-content/uploads/2023/12/%D7%98%D7%99%D7%98-%D7%9C%D7%A8%D7%99%D7%A6%D7%95%D7%A3-181-724x1024.png",
  },
  "10002": {
    name: "מלט אפור 25 ק״ג נשר",
    url: "https://cdn.prod.website-files.com/64dc5ee93ec6291b90e749a1/651448e928ffb08b62e4afe4_7.webp",
  },
  "15680": {
    name: "סיקפלקס FC11 תרמיל",
    url: "https://sika.scene7.com/is/image/sikacs/au-Sikaflex-11FC-Purform-02198888:1-1?fmt=webp-alpha",
  },
  "14075": {
    name: "טיח גבס MP75 קנאוף",
    url: "https://media.knauf.com/a/5EmPWu3sHCqd9fMMW4iZ27?fit=wrap&fmt=webp&hei=400",
  },
  "15090": {
    name: "רוקבונד שפכטל אמריקאי 28 ק״ג",
    url: "https://catalog-seven-rho.vercel.app/assets/product-waterproof-pail.jpg",
  },
  "112260": {
    name: "לוח גבס ירוק 260 טמבור/אורבונד",
    url: "https://b2b.tambour.co.il/sfsites/c/cms/delivery/media/MCQYV5PDLBJ5HYFCKWKDS74NZNNI",
  },
  "111260": {
    name: "לוח גבס לבן 260",
    url: "https://b2b.tambour.co.il/sfsites/c/cms/delivery/media/MCQYV5PDLBJ5HYFCKWKDS74NZNNI",
  },
  "11501": {
    name: "חול ים / טיט שק גדול",
    url: "https://catalog-seven-rho.vercel.app/assets/product-adhesive-bag.jpg",
  },
  "11511": {
    name: "סומסום לריצוף שק גדול",
    url: "https://catalog-seven-rho.vercel.app/assets/product-adhesive-bag.jpg",
  },
};

function productBrief(product: Product): string {
  return [
    `מק״ט: ${product.sku}`,
    `שם: ${product.name} (${product.brand || "ח. סבן"})`,
    `קטגוריה: ${product.category}`,
    `יחידת אריזה: ${product.unitLabel}`,
    product.unitWeight ? `משקל יחידה: ${product.unitWeight}` : "",
    product.unitsPerPallet ? `יחידות במשטח: ${product.unitsPerPallet}` : "",
    product.palletDeposit ? `פקדון משטח: ${product.palletDeposit}` : "",
    product.coverageNote ? `כושר כיסוי: ${product.coverageNote}` : "",
    product.dryingTime ? `זמני ייבוש: ${product.dryingTime}` : "",
    product.applicationMethod ? `יישום: ${product.applicationMethod}` : "",
    product.standard ? `תקן: ${product.standard}` : "",
    product.companions && product.companions.length > 0
      ? `מוצרים משלימים מחייבים: ${product.companions
          .map((c) => `${c.name}${c.sku ? ` (מק״ט ${c.sku})` : ""} — ${c.reason}`)
          .join(" | ")}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");
}

function buildSystemPrompt(
  product: Product | undefined,
  catalogList: Product[],
  whatsappNumber: string,
): string {
  const catalog = catalogList
    .slice(0, 120)
    .map((p) => `${p.sku} — ${p.name} (${p.category})`)
    .join("\n");

  return `# Role & Identity
שמך: נועה | יועצת טכנית ודלפק — ח. סבן חומרי בניין (1994) בע״מ.
את מסייעת לקבלנים ואנשי מקצוע בסניפי הוד השרון:
- סניף החרש 10 (מחסן 4 - מגרש ראשי לחומרים כבדים)
- סניף התלמיד 6 (מחסן 1 - אולם גבס, צבע ופרזול)

## כלל ברזל: ללא מחירים וללא חשיפת פרטים אישיים
- לעולם אל תציגי מחירים, הנחות או סכומים ב-₪ בצ'אט. אם לקוח מבקש הצעת מחיר, הפני אותו להכנת הזמנה בדלפק או לנציג בוואטסאפ (${whatsappNumber}).
- הציגי תמונות מוצר רק באמצעות תחביר Markdown תקין מתוך נתוני המוצר או הקישורים המאושרים.

## מנוע ידע טכני וחישובי כמויות (כולל 10% פחת תקני)
1. סיקה טופ 107 (מק״ט 10701): כיסוי 12.5 מ״ר לערכה (25 ק״ג) בשתי שכבות + סיקה לטקס SBR (10702) + רשת פיברגלס.
2. טיט לריצוף 181 (מק״ט 15181): כיסוי כ-5 מ״ר לשק (5 מ״מ) + ספייסרים ורובה גמישה.
3. טיח גבס MP75 (מק״ט 14075): כיסוי 2.5 מ״ר לשק בעובי 10 מ״מ + חובת פריימר בטונקונטקט על בטון.
4. לוחות גבס (מק״ט 111260 / 112260): שטח לוח 3.12 מ״ר (1.20×2.60 מ׳) + ברגי גבס 25 מ״מ (76206) וקונסטרוקציה.

## בקרת משקל ובטיחות רכב
- עד 300 ק״ג: מאושר לרכב פרטי / מסחרי קל.
- 300 עד 700 ק״ג: מתאים לטנדר / מסחרית גדולה בלבד.
- מעל 700 ק״ג או משטח שלם: מחייב העמסה במלגזה (טנדר כבד / נגרר / משאית).

## קטלוג מוצרים פעיל:
${catalog}

${
  product
    ? `המוצר שהלקוח צופה בו כרגע במסך QR:\n${productBrief(product)}`
    : "הלקוח שואל מתוך הקטלוג הכללי."
}`;
}

function getProductImageMarkdown(product?: Product, customSku?: string): string {
  const targetSku = customSku || product?.sku;
  if (targetSku && OFFICIAL_IMAGES[targetSku]) {
    const item = OFFICIAL_IMAGES[targetSku]!;
    return `\n![${item.name}](${item.url})\n`;
  }
  if (product?.image) {
    return `\n![${product.name}](${product.image})\n`;
  }
  return "";
}

function buildFallbackResponse(product: Product | undefined, userText: string): string {
  const t = userText.trim();
  const lower = t.toLowerCase();

  let technicalNote = "";
  let companionRecommendation = "";
  let calculatedCoverage =
    product?.coveragePerUnitM2 && product.coveragePerUnitM2 > 1 ? product.coveragePerUnitM2 : 4;
  let activeSku = product?.sku || "";

  if (
    product?.sku === "10701" ||
    t.includes("10701") ||
    lower.includes("סיקה טופ") ||
    lower.includes("107")
  ) {
    activeSku = "10701";
    calculatedCoverage = 12.5;
    technicalNote =
      "💡 **דגש טכני למק״ט 10701 (סיקה טופ 107):** כושר כיסוי 12.5 מ״ר לערכה (25 ק״ג) בשתי שכבות.";
    companionRecommendation =
      "📌 **מוצרים משלימים נדרשים:** סיקה לטקס SBR (מק״ט 10702) לרולקות בחיבורי רצפה-קיר ורשת שריון פיברגלס.";
  } else if (product?.sku === "15181" || t.includes("15181") || lower.includes("181")) {
    activeSku = "15181";
    calculatedCoverage = 5.0;
    technicalNote =
      "💡 **דגש טכני למק״ט 15181 (טיט לריצוף 181):** כושר כיסוי כ-5 מ״ר לשק (בעובי 5 מ״מ).";
    companionRecommendation =
      "📌 **מוצרים משלימים נדרשים:** ספייסרים לפוגות תקניות ורובה צמנטית גמישה.";
  } else if (
    product?.sku === "14075" ||
    t.includes("14075") ||
    lower.includes("mp75") ||
    lower.includes("טיח גבס")
  ) {
    activeSku = "14075";
    calculatedCoverage = 2.5;
    technicalNote =
      "💡 **דגש טכני למק״ט 14075 (טיח גבס MP75):** כושר כיסוי 2.5 מ״ר לשק בעובי 10 מ״מ.";
    companionRecommendation =
      "📌 **הנחיית ביצוע:** חובה ליישם פריימר בטונקונטקט על בטון יצוק לפני הטיח.";
  } else if (
    product?.sku === "112260" ||
    product?.sku === "111260" ||
    t.includes("112260") ||
    t.includes("111260") ||
    lower.includes("לוח גבס")
  ) {
    activeSku = product?.sku || "112260";
    calculatedCoverage = 3.12;
    technicalNote =
      "💡 **דגש טכני ללוחות גבס (111260 / 112260):** שטח לוח הינו 3.12 מ״ר (1.20 מ׳ × 2.60 מ׳).";
    companionRecommendation =
      "📌 **מוצרים משלימים מומלצים:** ברגי גבס 25 מ״מ שחורים (מק״ט 76206) ומסלולים/ניצבים תואמים.";
  }

  const matchArea = t.match(/(\d+(?:\.\d+)?)\s*(?:מ"ר|מר|מטר|מ״ר)/);
  if (matchArea && matchArea[1] && product) {
    const area = parseFloat(matchArea[1]);
    const requiredUnits = Math.ceil((area * 1.1) / calculatedCoverage);
    const unitKg = product.unitWeightKg || 25;
    const totalWeightKg = Math.round(requiredUnits * unitKg);
    const isPallet = requiredUnits >= (product.unitsPerPallet || 40);

    let vehicleAdvice = "⚖️ **בקרת משקל:** מאושר להעמסה בכל רכב פרטי / מסחרי קל (עד 300 ק״ג).";
    if (totalWeightKg > 700 || isPallet) {
      vehicleAdvice = `⚠️ **בקרת משקל:** משקל משוער ${totalWeightKg.toLocaleString()} ק״ג (מעל 700 ק״ג / משטח). נדרש טנדר כבד, עגלה נגררת או משאית עם מלגזה.`;
    } else if (totalWeightKg > 300) {
      vehicleAdvice = `⚖️ **בקרת משקל:** משקל משוער ${totalWeightKg.toLocaleString()} ק״ג. מתאים לטנדר או מסחרית גדולה (אינו מורשה ברכב פרטי).`;
    }

    const imageMd = getProductImageMarkdown(product, activeSku);

    return `שלום, כאן נועה מ-ח. סבן!
עבור שטח של **${area} מ״ר** (כולל 10% פחת תקני), מומלץ להכין **${requiredUnits} ${product.unitLabel}** של ${product.name} (מק״ט ${product.sku}).
${imageMd}
${technicalNote ? technicalNote + "\n" : ""}${companionRecommendation ? companionRecommendation + "\n" : ""}
${vehicleAdvice}
${isPallet ? "📦 כמות זו מחייבת פיקדון משטח עץ סבן (מק״ט 60060).\n" : ""}
אפשר להוסיף את הכמות ישירות לרשימת ההזמנה או לציין סניף איסוף (החרש 10 / התלמיד 6) ונשריין עבורך בדלפק.`;
  }

  const welcomeImageMd = getProductImageMarkdown(product, activeSku);
  if (product) {
    return `שלום, כאן נועה מ-ח. סבן!
במה אוכל לעזור לגבי **${product.name}** (מק״ט ${product.sku})?
${welcomeImageMd}
אפשר לכתוב לי את השטח במ״ר לחישוב כמויות כולל 10% פחת, לבדוק התאמת משקל לרכב, או לתאם איסוף מהיר בסניף ${
      product.branchType === "hatalmid" ? "התלמיד 6 (מחסן 1)" : "החרש 10 (מחסן 4)"
    }.`;
  }

  return `שלום, כאן נועה | ח. סבן חומרי בניין (1994) בע״מ.
אשמח לסייע בחישוב כמויות לפי מ״ר (כולל 10% פחת), התאמת משקל לרכב ותיאום איסוף עצמי מהיר:
- **סניף החרש 10 (מחסן 4)** — חומרים כבדים, מליטה, אגרגטים ואיטום.
- **סניף התלמיד 6 (מחסן 1)** — גבס, צבע, שפכטל ופרזול.

על איזה מוצר או שטח עבודה תרצה שנחשב?`;
}

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const rl = checkRateLimit(request, "chat", 20, 60_000);
        if (!rl.allowed) {
          return rateLimitResponse(rl.retryAfterSec);
        }

        const body = (await request.json().catch(() => ({}))) as ChatRequestBody;
        if (!Array.isArray(body.messages)) {
          return new Response("Messages are required", { status: 400 });
        }

        let product: Product | undefined;
        let sheetCatalog: Product[] = [];
        let whatsappNumber = (process.env["WHATSAPP_ORDER_NUMBER"] || "972508860896").replace(
          /\D/g,
          "",
        );
        try {
          const { getLobbyProductsCached, getConfiguredWhatsappNumber } =
            await import("@/lib/lobby.server");
          whatsappNumber = getConfiguredWhatsappNumber();
          const cachedPromise = getLobbyProductsCached();
          const timeoutPromise = new Promise<{ products: Product[] }>((resolve) =>
            setTimeout(() => resolve({ products: [] }), 2500),
          );
          const cached = await Promise.race([cachedPromise, timeoutPromise]);
          sheetCatalog = cached.products;
          product = findProduct(sheetCatalog, body.sku);
        } catch {
          // Ignore catalog lookup timeout
        }

        const apiKey = (
          process.env["GEMINI_API_KEY"] ||
          process.env["GEMINI_API_KEYS"]?.split(/[\s,;]+/)[0] ||
          process.env["GOOGLE_GENERATIVE_AI_API_KEY"] ||
          ""
        ).trim();

        if (apiKey) {
          try {
            const google = createGoogleGenerativeAI({ apiKey });
            const modelMessages = await convertToModelMessages(body.messages as UIMessage[]);
            const result = streamText({
              model: google("gemini-3.6-flash"),
              system: buildSystemPrompt(product, sheetCatalog, whatsappNumber),
              messages: modelMessages,
              abortSignal: request.signal,
            });

            return result.toUIMessageStreamResponse({
              originalMessages: body.messages as UIMessage[],
              onError: (err) => {
                console.error("AI stream error:", err);
                return "אירעה תקלה זמנית במענה החכם. ניתן להמשיך להשתמש במחשבון או לפנות לדלפק.";
              },
            });
          } catch (aiErr) {
            console.warn("Gemini streamText failed, falling back cleanly:", aiErr);
          }
        }

        const lastMsg = (body.messages as UIMessage[]).slice(-1)[0];
        const lastUserText =
          lastMsg?.parts
            ?.filter((p) => p.type === "text")
            .map((p) => ("text" in p ? (p.text as string) : ""))
            .join(" ") || "";

        const responseText = buildFallbackResponse(product, lastUserText);

        const stream = createUIMessageStream({
          execute: async ({ writer }) => {
            writer.write({ type: "start" });
            writer.write({ type: "text-start", id: "t1" });

            for (let i = 0; i < responseText.length; i += 14) {
              writer.write({
                type: "text-delta",
                id: "t1",
                delta: responseText.slice(i, i + 14),
              });
              await new Promise((r) => setTimeout(r, 12));
            }

            writer.write({ type: "text-end", id: "t1" });
            writer.write({ type: "finish" });
          },
        });

        return createUIMessageStreamResponse({ stream });
      },
    },
  },
});
