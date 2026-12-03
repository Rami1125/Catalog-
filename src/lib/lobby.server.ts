// ============================================================================
// Server Data Loader: מילון_לוגיסט + מאגר_מדיה Bi-Directional Sync
// Spreadsheet ID: 1FsLseQrKbIj_AvlE6-dW4J12Gr88P3uaoFVBjEcUjsw
// ============================================================================

import {
  isMediaFlagActive,
  isMediaWithinSchedule,
  normalizeMediaUrl,
  parseTriggers,
  resolveProductImage,
  type MediaRepoItem,
} from "./media-repo";
import { PRODUCTS_CATALOG, type Product } from "./products";

export const SABAN_SPREADSHEET_ID = "1FsLseQrKbIj_AvlE6-dW4J12Gr88P3uaoFVBjEcUjsw";
export const LOGIST_TAB_NAME = "מילון_לוגיסט";
export const MEDIA_TAB_NAME = "מאגר_מדיה";

const ENV_WEBHOOK = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
export const APPS_SCRIPT_ENDPOINT =
  ENV_WEBHOOK && ENV_WEBHOOK.startsWith("http")
    ? ENV_WEBHOOK
    : "https://script.google.com/macros/s/AKfycbxanu62n0on5fxgh2pkFNY-E4x4NwOm9dW6THfvOz11DIIi0kJq2YgvLgg0OAkJJneJ/exec";

const LOGIST_GVIZ_URL = `https://docs.google.com/spreadsheets/d/${SABAN_SPREADSHEET_ID}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent(
  LOGIST_TAB_NAME,
)}`;

const MEDIA_GVIZ_URL = `https://docs.google.com/spreadsheets/d/${SABAN_SPREADSHEET_ID}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent(
  MEDIA_TAB_NAME,
)}`;

const CACHE_TTL_MS = 45_000;

export type CacheEntry = {
  at: number;
  products: Product[];
  media: MediaRepoItem[];
  source: "apps_script" | "sheets_gviz" | "fallback";
};

let cache: CacheEntry | null = null;

export function invalidateLobbyCache(): void {
  cache = null;
}

type GvizCell = { v?: unknown; f?: string } | null;
type GvizRow = { c: GvizCell[] };
type GvizTable = { cols: { label?: string }[]; rows: GvizRow[] };

function cellText(cell: GvizCell | undefined): string {
  if (!cell) return "";
  if (cell.v === null || cell.v === undefined) {
    return cell.f ? String(cell.f).trim() : "";
  }
  return String(cell.v).trim();
}

function skuText(cell: GvizCell | undefined): string {
  if (!cell) return "";
  if (cell.f && String(cell.f).trim()) {
    return String(cell.f).trim();
  }
  if (cell.v === null || cell.v === undefined) return "";
  return String(cell.v).trim();
}

function cellNum(cell: GvizCell | undefined): number | undefined {
  if (!cell || cell.v === null || cell.v === undefined) return undefined;
  if (typeof cell.v === "number") return Number.isFinite(cell.v) ? cell.v : undefined;
  const parsed = Number(String(cell.v).replace(/[^\d.-]/g, ""));
  return Number.isFinite(parsed) ? parsed : undefined;
}

function mapWarehouseLabel(raw: string): {
  label: string;
  branchType: "harash" | "hatalmid";
} {
  const s = (raw || "").trim();
  if (s.includes("1") || s.includes("התלמיד")) {
    return {
      label: "🏟️ סניף התלמיד 6 (מחסן 1)",
      branchType: "hatalmid",
    };
  }
  return {
    label: "🏭 סניף החרש 10 (מחסן 4)",
    branchType: "harash",
  };
}

function parseSlangAndTech(raw: string): {
  slangKeywords: string;
  techSpec: string;
  manufacturerUrl?: string;
  coverageNote?: string;
  applicationMethod?: string;
  standard?: string;
} {
  const text = (raw || "").trim();
  if (!text) {
    return { slangKeywords: "", techSpec: "" };
  }

  // Extract first https:// or http:// URL (often wrapped in parentheses)
  const urlMatch = text.match(/https?:\/\/[^\s)>"']+/);
  const manufacturerUrl = urlMatch ? urlMatch[0].replace(/[.,;)]+$/, "") : undefined;

  // Split on "| מידע טכני:" or "| מפרט:"
  const splitMatch = text.split(/\|\s*(?:מידע טכני|מפרט)\s*:/i);
  const slangKeywords = (splitMatch[0] || "").trim();
  const techRaw = splitMatch.slice(1).join(" | ").trim();

  // Extract optional sub-hints for rich signage cards
  const coverageMatch = techRaw.match(/כיסוי\s*:\s*([^|]+)/i);
  const appMatch = techRaw.match(/יישום\s*:\s*([^|]+)/i);
  const stdMatch = techRaw.match(/(ת״י\s*[\d\s,/]+|תקן\s*[^\s|,]+)/i);

  return {
    slangKeywords,
    techSpec: techRaw,
    manufacturerUrl,
    coverageNote: coverageMatch?.[1]?.trim(),
    applicationMethod: appMatch?.[1]?.trim(),
    standard: stdMatch?.[1]?.trim(),
  };
}

function parseGvizJson(text: string): GvizTable | null {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) return null;
  const parsed = JSON.parse(text.slice(start, end + 1)) as { table?: GvizTable };
  return parsed.table ?? null;
}

async function fetchMediaFromGviz(): Promise<MediaRepoItem[]> {
  try {
    const res = await fetch(MEDIA_GVIZ_URL, {
      headers: { accept: "text/plain" },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];
    const text = await res.text();
    const table = parseGvizJson(text);
    if (!table?.rows?.length) return [];

    const items: MediaRepoItem[] = [];
    for (const row of table.rows) {
      const c = row.c || [];
      const mediaCode = cellText(c[0]);
      if (!mediaCode) continue;

      const eventType = cellText(c[1]);
      const lang = cellText(c[2]) || "he";
      const linkedSku = skuText(c[3]);
      const directUrl = cellText(c[4]);
      const startDate = cellText(c[5]) || undefined;
      const endDate = cellText(c[6]) || undefined;
      const priority = cellNum(c[7]) ?? 99;
      const active = isMediaFlagActive(c[8]?.v ?? c[8]?.f ?? false);
      const updatedBy = cellText(c[9]);
      const rawTriggers = cellText(c[10]);

      const normalizedUrl = normalizeMediaUrl(directUrl);

      items.push({
        mediaCode,
        eventType,
        lang,
        linkedSku,
        directUrl,
        normalizedUrl,
        startDate,
        endDate,
        priority,
        active,
        updatedBy,
        triggers: parseTriggers(rawTriggers),
        rawTriggers,
      });
    }

    return items
      .filter((item) => isMediaWithinSchedule(item))
      .sort((a, b) => a.priority - b.priority);
  } catch (err) {
    console.warn("Could not fetch מאגר_מדיה from Google Sheets gviz:", err);
    return [];
  }
}

function mapLogistRowToProduct(row: GvizRow, mediaItems: MediaRepoItem[]): Product | null {
  const c = row.c || [];
  const sku = skuText(c[0]);
  const name = cellText(c[1]);
  if (!sku || !name) return null;

  const category = cellText(c[2]) || "כללי";
  const unitLabel = cellText(c[3]) || "יחידה";
  const slangAndTechRaw = cellText(c[4]);
  const deposit = cellText(c[5]) || cellText(c[13]) || "ללא";
  const weightKg = cellNum(c[6]);
  const rawWarehouse = cellText(c[7]) || cellText(c[12]);
  const driver = cellText(c[8]);
  const mediaCode = cellText(c[14]) || undefined;
  const rawImageUrl = cellText(c[15]);
  const rawVideoUrl = cellText(c[16]) || undefined;

  const { slangKeywords, techSpec, manufacturerUrl, coverageNote, applicationMethod, standard } =
    parseSlangAndTech(slangAndTechRaw);

  const wh = mapWarehouseLabel(rawWarehouse);
  const validRawImg = rawImageUrl.startsWith("http") ? rawImageUrl : "";
  const resolvedImage = resolveProductImage(sku, validRawImg, mediaItems);

  const requiresPalletDeposit =
    deposit.includes("60060") || deposit.includes("60002") || deposit.includes("משטח");

  return {
    sku,
    name,
    category,
    unitLabel,
    brand: "ח. סבן",
    // Strictly zero prices in catalog & QR signage
    basePrice: 0,
    price: 0,
    slangKeywords,
    techSpec,
    manufacturerUrl,
    tdsUrl: manufacturerUrl,
    deposit,
    palletDeposit: deposit !== "ללא" ? deposit : undefined,
    requiresPalletDeposit,
    unitWeightKg: weightKg,
    unitWeight: weightKg ? `${weightKg} ק״ג` : "",
    preferredWarehouse: wh.label,
    warehouseLocation: wh.label,
    branchType: wh.branchType,
    driver: driver || undefined,
    mediaCode,
    image: resolvedImage,
    videoUrl: rawVideoUrl,
    mediaUrl: rawVideoUrl,
    marketingPhrase: slangKeywords || `${name} — אספקה ממחסני ח. סבן`,
    coverageNote: coverageNote || techSpec || slangKeywords || name,
    coveragePerUnitM2: 1,
    applicationMethod: applicationMethod || "",
    standard,
    substrates: [],
    companions: [],
    displayDuration: 25,
    isActive: true,
  };
}

async function fetchProductsFromAppsScript(mediaItems: MediaRepoItem[]): Promise<Product[] | null> {
  try {
    const res = await fetch(`${APPS_SCRIPT_ENDPOINT}?action=catalog_json`, {
      redirect: "follow",
      signal: AbortSignal.timeout(4500),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      status?: string;
      success?: boolean;
      products?: Array<Record<string, unknown>>;
    };

    const rawList = Array.isArray(data.products) ? data.products : [];
    if (rawList.length === 0) return null;

    const mapped: Product[] = [];
    for (const raw of rawList) {
      const sku = String(raw["sku"] ?? raw["מק״ט"] ?? "").trim();
      const name = String(raw["name"] ?? raw["שם"] ?? "").trim();
      if (!sku || !name) continue;

      const slangAndTechRaw = String(raw["slangAndTech"] ?? raw["keywords"] ?? "").trim();
      const parsed = parseSlangAndTech(slangAndTechRaw);
      const wh = mapWarehouseLabel(String(raw["warehouse"] ?? raw["preferredWarehouse"] ?? ""));
      const deposit = String(raw["deposit"] ?? raw["palletDeposit"] ?? "ללא").trim();
      const rawImage = String(raw["imageUrl"] ?? raw["image"] ?? "").trim();
      const weightKg = Number(raw["weightKg"] ?? raw["unitWeightKg"]) || undefined;

      mapped.push({
        sku,
        name,
        category: String(raw["category"] ?? "כללי").trim(),
        unitLabel: String(raw["unit"] ?? raw["unitLabel"] ?? "יחידה").trim(),
        brand: "ח. סבן",
        basePrice: 0,
        price: 0,
        slangKeywords: String(raw["keywords"] ?? parsed.slangKeywords ?? "").trim(),
        techSpec: String(raw["techSpec"] ?? parsed.techSpec ?? "").trim(),
        manufacturerUrl: parsed.manufacturerUrl,
        tdsUrl: parsed.manufacturerUrl,
        deposit,
        palletDeposit: deposit !== "ללא" ? deposit : undefined,
        requiresPalletDeposit:
          deposit.includes("60060") || deposit.includes("60002") || deposit.includes("משטח"),
        unitWeightKg: weightKg,
        unitWeight: weightKg ? `${weightKg} ק״ג` : "",
        preferredWarehouse: wh.label,
        warehouseLocation: wh.label,
        branchType: wh.branchType,
        driver: raw["driver"] ? String(raw["driver"]) : undefined,
        mediaCode: raw["mediaCode"] ? String(raw["mediaCode"]) : undefined,
        image: resolveProductImage(sku, rawImage.startsWith("http") ? rawImage : "", mediaItems),
        marketingPhrase: parsed.slangKeywords || `${name} — אספקה ממחסני ח. סבן`,
        coverageNote: parsed.coverageNote || parsed.techSpec || name,
        coveragePerUnitM2: 1,
        applicationMethod: parsed.applicationMethod || "",
        standard: parsed.standard,
        substrates: [],
        companions: [],
        displayDuration: 25,
        isActive: true,
      });
    }

    return mapped.length > 0 ? mapped : null;
  } catch (err) {
    console.warn("Apps Script catalog_json failed, falling back to GViz:", err);
    return null;
  }
}

async function fetchProductsFromLogistGviz(mediaItems: MediaRepoItem[]): Promise<Product[] | null> {
  try {
    const res = await fetch(LOGIST_GVIZ_URL, {
      headers: { accept: "text/plain" },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return null;
    const text = await res.text();
    const table = parseGvizJson(text);
    if (!table?.rows?.length) return null;

    const products = table.rows
      .map((row) => mapLogistRowToProduct(row, mediaItems))
      .filter((p): p is Product => p !== null);

    return products.length > 0 ? products : null;
  } catch (err) {
    console.warn("Could not fetch מילון_לוגיסט from Google Sheets gviz:", err);
    return null;
  }
}

export async function fetchSingleProductBySkuFromSheet(
  sku: string,
  mediaItems: MediaRepoItem[],
): Promise<Product | null> {
  const cleanSku = String(sku || "").trim();
  if (!cleanSku) return null;

  // 1. Try Apps Script ?action=product_by_sku&sku={SKU}
  try {
    const res = await fetch(
      `${APPS_SCRIPT_ENDPOINT}?action=product_by_sku&sku=${encodeURIComponent(cleanSku)}`,
      { redirect: "follow", signal: AbortSignal.timeout(3500) },
    );
    if (res.ok) {
      const data = (await res.json()) as {
        product?: Record<string, unknown>;
        products?: Array<Record<string, unknown>>;
      };
      const raw =
        data.product ||
        (Array.isArray(data.products) && data.products.length > 0 ? data.products[0] : null);
      if (raw && (raw["sku"] || raw["name"])) {
        const pSku = String(raw["sku"] ?? cleanSku).trim();
        const pName = String(raw["name"] ?? "").trim();
        if (pSku && pName) {
          const slangAndTechRaw = String(raw["slangAndTech"] ?? raw["keywords"] ?? "").trim();
          const parsed = parseSlangAndTech(slangAndTechRaw);
          const wh = mapWarehouseLabel(String(raw["warehouse"] ?? ""));
          const deposit = String(raw["deposit"] ?? "ללא").trim();
          const rawImage = String(raw["imageUrl"] ?? raw["image"] ?? "").trim();
          const weightKg = Number(raw["weightKg"]) || undefined;
          return {
            sku: pSku,
            name: pName,
            category: String(raw["category"] ?? "כללי").trim(),
            unitLabel: String(raw["unit"] ?? "יחידה").trim(),
            brand: "ח. סבן",
            basePrice: 0,
            price: 0,
            slangKeywords: String(raw["keywords"] ?? parsed.slangKeywords ?? "").trim(),
            techSpec: String(raw["techSpec"] ?? parsed.techSpec ?? "").trim(),
            manufacturerUrl: parsed.manufacturerUrl,
            tdsUrl: parsed.manufacturerUrl,
            deposit,
            palletDeposit: deposit !== "ללא" ? deposit : undefined,
            requiresPalletDeposit:
              deposit.includes("60060") || deposit.includes("60002") || deposit.includes("משטח"),
            unitWeightKg: weightKg,
            unitWeight: weightKg ? `${weightKg} ק״ג` : "",
            preferredWarehouse: wh.label,
            warehouseLocation: wh.label,
            branchType: wh.branchType,
            driver: raw["driver"] ? String(raw["driver"]) : undefined,
            image: resolveProductImage(
              pSku,
              rawImage.startsWith("http") ? rawImage : "",
              mediaItems,
            ),
            marketingPhrase: parsed.slangKeywords || pName,
            coverageNote: parsed.coverageNote || parsed.techSpec || pName,
            coveragePerUnitM2: 1,
            applicationMethod: parsed.applicationMethod || "",
            standard: parsed.standard,
            substrates: [],
            companions: [],
            displayDuration: 25,
            isActive: true,
          };
        }
      }
    }
  } catch {
    // Fallback to cached catalog below
  }

  return null;
}

/**
 * Fetches ALL active products from מילון_לוגיסט and active media from מאגר_מדיה
 * (Apps Script primary -> GViz JSON fallback -> local catalog fallback)
 */
export async function getLobbyProductsCached(): Promise<CacheEntry> {
  const now = Date.now();
  if (cache && now - cache.at < CACHE_TTL_MS && cache.products.length > 0) {
    return cache;
  }

  const media = await fetchMediaFromGviz();

  let source: CacheEntry["source"] = "apps_script";
  let products = await fetchProductsFromAppsScript(media);

  if (!products || products.length === 0) {
    source = "sheets_gviz";
    products = await fetchProductsFromLogistGviz(media);
  }

  if (!products || products.length === 0) {
    source = "fallback";
    products = PRODUCTS_CATALOG.map((p) => ({
      ...p,
      basePrice: 0,
      price: 0,
      salePrice: undefined,
      image: resolveProductImage(p.sku, p.image, media),
      isActive: true,
    }));
  }

  cache = {
    at: now,
    products,
    media,
    source,
  };
  return cache;
}
