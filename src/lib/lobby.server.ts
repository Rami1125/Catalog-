// ============================================================================
// Server Data Loader: מילון_לוגיסט + מאגר_מדיה Bi-Directional Sync
// Server-only module: never imported into client route bundles.
// ============================================================================

import {
  isMediaFlagActive,
  isMediaWithinSchedule,
  normalizeMediaUrl,
  normalizeVideoUrl,
  parseTriggers,
  resolveProductImageWithMeta,
  type MediaRepoItem,
} from "./media-repo";
import { PRODUCTS_CATALOG } from "./products";
import { normalizeSku, type Product } from "./sku";

export const SABAN_SPREADSHEET_ID = "1FsLseQrKbIj_AvlE6-dW4J12Gr88P3uaoFVBjEcUjsw";
export const LOGIST_TAB_NAME = "מילון_לוגיסט";
export const MEDIA_TAB_NAME = "מאגר_מדיה";

const ENV_WEBHOOK = process.env["GOOGLE_SHEETS_WEBHOOK_URL"];
export const APPS_SCRIPT_ENDPOINT =
  ENV_WEBHOOK && ENV_WEBHOOK.startsWith("http")
    ? ENV_WEBHOOK
    : "https://script.google.com/macros/s/AKfycbxanu62n0on5fxgh2pkFNY-E4x4NwOm9dW6THfvOz11DIIi0kJq2YgvLgg0OAkJJneJ/exec";

export function getConfiguredWhatsappNumber(): string {
  const raw = (process.env["WHATSAPP_ORDER_NUMBER"] || "972508860896").replace(/\D/g, "");
  return raw || "972508860896";
}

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
    return normalizeSku(String(cell.f).trim());
  }
  if (cell.v === null || cell.v === undefined) return "";
  return normalizeSku(String(cell.v).trim());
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
      label: "סניף התלמיד 6 (מחסן 1)",
      branchType: "hatalmid",
    };
  }
  return {
    label: "סניף החרש 10 (מחסן 4)",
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
  dryingTime?: string;
} {
  const text = (raw || "").trim();
  if (!text) {
    return { slangKeywords: "", techSpec: "" };
  }

  const urlMatch = text.match(/https?:\/\/[^\s)>"']+/);
  const manufacturerUrl = urlMatch ? urlMatch[0].replace(/[.,;)]+$/, "") : undefined;

  const splitMatch = text.split(/\|\s*(?:מידע טכני|מפרט)\s*:/i);
  const slangKeywords = (splitMatch[0] || "").trim();
  const techRaw = splitMatch.slice(1).join(" | ").trim();

  const coverageMatch = techRaw.match(/כיסוי\s*:\s*([^|]+)/i);
  const appMatch = techRaw.match(/יישום\s*:\s*([^|]+)/i);
  const stdMatch = techRaw.match(/(ת״י\s*[\d\s,/]+|תקן\s*[^\s|,]+)/i);
  const dryMatch = techRaw.match(/(?:ייבוש|התייצבות)\s*:\s*([^|,.]+)/i);

  return {
    slangKeywords,
    techSpec: techRaw,
    ...(manufacturerUrl ? { manufacturerUrl } : {}),
    ...(coverageMatch?.[1]?.trim() ? { coverageNote: coverageMatch[1].trim() } : {}),
    ...(appMatch?.[1]?.trim() ? { applicationMethod: appMatch[1].trim() } : {}),
    ...(stdMatch?.[1]?.trim() ? { standard: stdMatch[1].trim() } : {}),
    ...(dryMatch?.[1]?.trim() ? { dryingTime: dryMatch[1].trim() } : {}),
  };
}

function parseGvizJson(text: string): GvizTable | null {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) return null;
  const parsed = JSON.parse(text.slice(start, end + 1)) as { table?: GvizTable };
  return parsed.table ?? null;
}

function buildPriceFreeProduct(params: {
  sku: string;
  name: string;
  category: string;
  unitLabel: string;
  slangKeywords: string;
  techSpec: string;
  manufacturerUrl?: string;
  coverageNote?: string;
  applicationMethod?: string;
  standard?: string;
  dryingTime?: string;
  deposit: string;
  weightKg?: number;
  warehouseRaw: string;
  driver?: string;
  mediaCode?: string;
  rawImageUrl: string;
  videoUrl?: string;
  mediaItems: MediaRepoItem[];
}): Product {
  const wh = mapWarehouseLabel(params.warehouseRaw);
  const validRawImg =
    params.rawImageUrl.startsWith("http") || params.rawImageUrl.startsWith("/")
      ? params.rawImageUrl
      : "";
  const imgMeta = resolveProductImageWithMeta(params.sku, validRawImg, params.mediaItems);
  const requiresPalletDeposit =
    params.deposit.includes("60060") ||
    params.deposit.includes("60002") ||
    params.deposit.includes("משטח");

  return {
    sku: params.sku,
    name: params.name,
    category: params.category || "כללי",
    unitLabel: params.unitLabel || "יחידה",
    supplier: "ח. סבן",
    slangKeywords: params.slangKeywords,
    techSpec: params.techSpec,
    ...(params.manufacturerUrl
      ? {
          manufacturerUrl: params.manufacturerUrl,
          ...(/\.pdf(\?|$)/i.test(params.manufacturerUrl)
            ? { tdsUrl: params.manufacturerUrl }
            : {}),
        }
      : {}),
    deposit: params.deposit,
    ...(params.deposit !== "ללא" ? { palletDeposit: params.deposit } : {}),
    requiresPalletDeposit,
    ...(typeof params.weightKg === "number"
      ? { unitWeightKg: params.weightKg, unitWeight: `${params.weightKg} ק״ג` }
      : { unitWeight: "" }),
    preferredWarehouse: wh.label,
    warehouseLocation: wh.label,
    branchType: wh.branchType,
    ...(params.driver ? { driver: params.driver } : {}),
    ...(params.mediaCode ? { mediaCode: params.mediaCode } : {}),
    image: imgMeta.url,
    hasRealImage: imgMeta.hasRealImage,
    ...(params.videoUrl
      ? (() => {
          const cleanVid = normalizeVideoUrl(params.videoUrl);
          return cleanVid ? { videoUrl: cleanVid, mediaUrl: cleanVid } : {};
        })()
      : {}),
    marketingPhrase: params.slangKeywords || `${params.name} — אספקה ממחסני ח. סבן`,
    coverageNote: params.coverageNote || params.techSpec || params.slangKeywords || params.name,
    coveragePerUnitM2: 1,
    applicationMethod: params.applicationMethod || "",
    ...(params.standard ? { standard: params.standard } : {}),
    ...(params.dryingTime ? { dryingTime: params.dryingTime } : {}),
    substrates: [],
    companions: [],
    displayDuration: 25,
    isActive: true,
  };
}

async function fetchMediaFromGviz(): Promise<MediaRepoItem[]> {
  try {
    const res = await fetch(MEDIA_GVIZ_URL, {
      headers: { accept: "text/plain" },
      signal: AbortSignal.timeout(3000),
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
        ...(startDate ? { startDate } : {}),
        ...(endDate ? { endDate } : {}),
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

function mapLogistRowToProduct(
  row: GvizRow,
  mediaItems: MediaRepoItem[],
  videoColIdx = 16,
): Product | null {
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
  const driver = cellText(c[8]) || undefined;
  const mediaCode = cellText(c[14]) || undefined;
  const rawImageUrl = cellText(c[15]);
  const rawVideoUrl = cellText(c[videoColIdx]) || cellText(c[16]) || undefined;

  const parsed = parseSlangAndTech(slangAndTechRaw);

  return buildPriceFreeProduct({
    sku,
    name,
    category,
    unitLabel,
    slangKeywords: parsed.slangKeywords,
    techSpec: parsed.techSpec,
    ...(parsed.manufacturerUrl ? { manufacturerUrl: parsed.manufacturerUrl } : {}),
    ...(parsed.coverageNote ? { coverageNote: parsed.coverageNote } : {}),
    ...(parsed.applicationMethod ? { applicationMethod: parsed.applicationMethod } : {}),
    ...(parsed.standard ? { standard: parsed.standard } : {}),
    ...(parsed.dryingTime ? { dryingTime: parsed.dryingTime } : {}),
    deposit,
    ...(typeof weightKg === "number" ? { weightKg } : {}),
    warehouseRaw: rawWarehouse,
    ...(driver ? { driver } : {}),
    ...(mediaCode ? { mediaCode } : {}),
    rawImageUrl,
    ...(rawVideoUrl ? { videoUrl: rawVideoUrl } : {}),
    mediaItems,
  });
}

async function fetchProductsFromAppsScript(mediaItems: MediaRepoItem[]): Promise<Product[] | null> {
  try {
    const res = await fetch(`${APPS_SCRIPT_ENDPOINT}?action=catalog_json`, {
      redirect: "follow",
      signal: AbortSignal.timeout(2800),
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
      const sku = normalizeSku(raw["sku"] ?? raw["מק״ט"] ?? "");
      const name = String(raw["name"] ?? raw["שם"] ?? "").trim();
      if (!sku || !name) continue;

      const slangAndTechRaw = String(raw["slangAndTech"] ?? raw["keywords"] ?? "").trim();
      const parsed = parseSlangAndTech(slangAndTechRaw);
      const deposit = String(raw["deposit"] ?? raw["palletDeposit"] ?? "ללא").trim();
      const rawImage = String(raw["imageUrl"] ?? raw["image"] ?? "").trim();
      const weightKg = Number(raw["weightKg"] ?? raw["unitWeightKg"]) || undefined;
      const driver = raw["driver"] ? String(raw["driver"]) : undefined;
      const mediaCode = raw["mediaCode"] ? String(raw["mediaCode"]) : undefined;
      const videoUrl = raw["videoUrl"] ? String(raw["videoUrl"]) : undefined;

      mapped.push(
        buildPriceFreeProduct({
          sku,
          name,
          category: String(raw["category"] ?? "כללי").trim(),
          unitLabel: String(raw["unit"] ?? raw["unitLabel"] ?? "יחידה").trim(),
          slangKeywords: String(raw["keywords"] ?? parsed.slangKeywords ?? "").trim(),
          techSpec: String(raw["techSpec"] ?? parsed.techSpec ?? "").trim(),
          ...(parsed.manufacturerUrl ? { manufacturerUrl: parsed.manufacturerUrl } : {}),
          ...(parsed.coverageNote ? { coverageNote: parsed.coverageNote } : {}),
          ...(parsed.applicationMethod ? { applicationMethod: parsed.applicationMethod } : {}),
          ...(parsed.standard ? { standard: parsed.standard } : {}),
          ...(parsed.dryingTime ? { dryingTime: parsed.dryingTime } : {}),
          deposit,
          ...(typeof weightKg === "number" ? { weightKg } : {}),
          warehouseRaw: String(raw["warehouse"] ?? raw["preferredWarehouse"] ?? ""),
          ...(driver ? { driver } : {}),
          ...(mediaCode ? { mediaCode } : {}),
          rawImageUrl: rawImage,
          ...(videoUrl ? { videoUrl } : {}),
          mediaItems,
        }),
      );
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
      signal: AbortSignal.timeout(4200),
    });
    if (!res.ok) return null;
    const text = await res.text();
    const table = parseGvizJson(text);
    if (!table?.rows?.length) return null;

    const videoColIdx = table.cols?.findIndex((col) =>
      /videoUrl|video|וידאו|סרטון/i.test(col.label || ""),
    );
    const resolvedVideoIdx = videoColIdx !== undefined && videoColIdx >= 0 ? videoColIdx : 16;

    const products = table.rows
      .map((row) => mapLogistRowToProduct(row, mediaItems, resolvedVideoIdx))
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
  const cleanSku = normalizeSku(sku);
  if (!cleanSku) return null;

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
        const pSku = normalizeSku(raw["sku"] ?? cleanSku);
        const pName = String(raw["name"] ?? "").trim();
        if (pSku && pName) {
          const slangAndTechRaw = String(raw["slangAndTech"] ?? raw["keywords"] ?? "").trim();
          const parsed = parseSlangAndTech(slangAndTechRaw);
          const deposit = String(raw["deposit"] ?? "ללא").trim();
          const rawImage = String(raw["imageUrl"] ?? raw["image"] ?? "").trim();
          const weightKg = Number(raw["weightKg"]) || undefined;
          const driver = raw["driver"] ? String(raw["driver"]) : undefined;
          const videoUrl = raw["videoUrl"] ? String(raw["videoUrl"]) : undefined;

          return buildPriceFreeProduct({
            sku: pSku,
            name: pName,
            category: String(raw["category"] ?? "כללי").trim(),
            unitLabel: String(raw["unit"] ?? "יחידה").trim(),
            slangKeywords: String(raw["keywords"] ?? parsed.slangKeywords ?? "").trim(),
            techSpec: String(raw["techSpec"] ?? parsed.techSpec ?? "").trim(),
            ...(parsed.manufacturerUrl ? { manufacturerUrl: parsed.manufacturerUrl } : {}),
            ...(parsed.coverageNote ? { coverageNote: parsed.coverageNote } : {}),
            ...(parsed.applicationMethod ? { applicationMethod: parsed.applicationMethod } : {}),
            ...(parsed.standard ? { standard: parsed.standard } : {}),
            ...(parsed.dryingTime ? { dryingTime: parsed.dryingTime } : {}),
            deposit,
            ...(typeof weightKg === "number" ? { weightKg } : {}),
            warehouseRaw: String(raw["warehouse"] ?? ""),
            ...(driver ? { driver } : {}),
            rawImageUrl: rawImage,
            ...(videoUrl ? { videoUrl } : {}),
            mediaItems,
          });
        }
      }
    }
  } catch {
    // Fallback cleanly
  }

  return null;
}

function applyMediaItemsToProducts(products: Product[], mediaItems: MediaRepoItem[]): Product[] {
  if (!mediaItems.length) return products;
  return products.map((p) => {
    const rawCandidate = p.hasRealImage && p.image ? p.image : undefined;
    const imgMeta = resolveProductImageWithMeta(p.sku, rawCandidate, mediaItems);
    return {
      ...p,
      image: imgMeta.url,
      hasRealImage: imgMeta.hasRealImage,
    };
  });
}

function buildFallbackCatalog(media: MediaRepoItem[]): Product[] {
  return PRODUCTS_CATALOG.map((p) => {
    const imgMeta = resolveProductImageWithMeta(p.sku, p.image, media);
    return {
      sku: normalizeSku(p.sku),
      name: p.name,
      category: String(p.category || "כללי"),
      unitLabel: p.unitLabel,
      supplier: "ח. סבן",
      ...(p.brand && p.brand !== "ח. סבן" ? { brand: p.brand } : {}),
      ...(p.description ? { description: p.description } : {}),
      ...(p.warehouseLocation ? { warehouseLocation: p.warehouseLocation } : {}),
      ...(p.preferredWarehouse ? { preferredWarehouse: String(p.preferredWarehouse) } : {}),
      ...(p.branchType ? { branchType: p.branchType } : {}),
      ...(typeof p.unitWeightKg === "number" ? { unitWeightKg: p.unitWeightKg } : {}),
      ...(p.unitWeight ? { unitWeight: p.unitWeight } : {}),
      ...(typeof p.requiresPalletDeposit === "boolean"
        ? { requiresPalletDeposit: p.requiresPalletDeposit }
        : {}),
      ...(typeof p.palletCapacity === "number" ? { palletCapacity: p.palletCapacity } : {}),
      ...(p.slangKeywords ? { slangKeywords: p.slangKeywords } : {}),
      ...(p.techSpec ? { techSpec: p.techSpec } : {}),
      ...(p.marketingPhrase ? { marketingPhrase: p.marketingPhrase } : {}),
      ...(p.coverageNote ? { coverageNote: p.coverageNote } : {}),
      ...(typeof p.coveragePerUnitM2 === "number"
        ? { coveragePerUnitM2: p.coveragePerUnitM2 }
        : {}),
      ...(p.applicationMethod ? { applicationMethod: p.applicationMethod } : {}),
      ...(p.standard ? { standard: p.standard } : {}),
      ...(p.companions ? { companions: p.companions } : {}),
      image: imgMeta.url,
      hasRealImage: imgMeta.hasRealImage,
      displayDuration: p.displayDuration || 25,
      isActive: true,
    };
  });
}

export async function getLobbyProductsCached(): Promise<CacheEntry> {
  const now = Date.now();
  if (cache && now - cache.at < CACHE_TTL_MS && cache.products.length > 0) {
    return cache;
  }

  const fetchLive = async (): Promise<{
    media: MediaRepoItem[];
    products: Product[] | null;
    source: CacheEntry["source"];
  }> => {
    const [mediaRes, gvizRes] = await Promise.allSettled([
      fetchMediaFromGviz(),
      fetchProductsFromLogistGviz([]),
    ]);

    const media = mediaRes.status === "fulfilled" ? mediaRes.value : [];
    let products = gvizRes.status === "fulfilled" ? gvizRes.value : null;
    let source: CacheEntry["source"] = "sheets_gviz";

    if (!products || products.length === 0) {
      const appsProducts = await fetchProductsFromAppsScript(media);
      if (appsProducts && appsProducts.length > 0) {
        products = appsProducts;
        source = "apps_script";
      }
    }

    if (products && products.length > 0) {
      products = applyMediaItemsToProducts(products, media);
    }

    return { media, products, source };
  };

  let media: MediaRepoItem[] = [];
  let products: Product[] | null = null;
  let source: CacheEntry["source"] = "fallback";

  try {
    const liveResult = await Promise.race([
      fetchLive(),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 4800)),
    ]);
    if (liveResult) {
      media = liveResult.media;
      products = liveResult.products;
      source = liveResult.source;
    }
  } catch {
    // Fall back cleanly
  }

  if (!products || products.length === 0) {
    source = "fallback";
    products = buildFallbackCatalog(media);
  }

  cache = {
    at: source === "fallback" ? now - (CACHE_TTL_MS - 5000) : now,
    products,
    media,
    source,
  };
  return cache;
}
