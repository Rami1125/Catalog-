// ============================================================================
// Media Repository (מאגר_מדיה) & URL Normalization Engine
// Sheet ID: 1FsLseQrKbIj_AvlE6-dW4J12Gr88P3uaoFVBjEcUjsw
// ============================================================================

export interface MediaRepoItem {
  mediaCode: string;
  eventType: string;
  lang: string;
  linkedSku: string;
  directUrl: string;
  normalizedUrl: string;
  startDate?: string;
  endDate?: string;
  priority: number;
  active: boolean;
  updatedBy: string;
  triggers: string[];
  rawTriggers: string;
}

/**
 * Converts Google Drive sharing / thumbnail / open / uc links into embeddable
 * direct image URLs (`https://lh3.googleusercontent.com/d/{FILE_ID}=w1200`),
 * while keeping GitHub raw (`raw.githubusercontent.com`) and `ibb.co` links intact.
 */
export function normalizeMediaUrl(rawUrl: string | undefined | null): string {
  if (!rawUrl) return "";
  const url = String(rawUrl).trim();
  if (!url) return "";

  if (url.includes("saban-smart-signage.vercel.app/assets/")) {
    return url.replace(/https?:\/\/saban-smart-signage\.vercel\.app\/assets\//, "/assets/");
  }

  // Keep local assets intact
  if (url.startsWith("/assets/") || url.startsWith("/")) {
    return url;
  }

  // Keep GitHub raw and ibb.co intact
  if (url.includes("raw.githubusercontent.com") || url.includes("ibb.co")) {
    return url;
  }

  // Transform Google Drive URLs
  if (url.includes("drive.google.com")) {
    // Pattern 1: /file/d/{FILE_ID}/...
    const fileMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (fileMatch && fileMatch[1]) {
      return `https://lh3.googleusercontent.com/d/${fileMatch[1]}=w1200`;
    }

    // Pattern 2: ?id={FILE_ID} or &id={FILE_ID} (thumbnail, uc, open)
    const idMatch = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (idMatch && idMatch[1]) {
      return `https://lh3.googleusercontent.com/d/${idMatch[1]}=w1200`;
    }
  }

  // Validate http(s) URL
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }

  return "";
}

export function isMediaFlagActive(raw: unknown): boolean {
  if (raw === true || raw === 1) return true;
  if (raw === false || raw === 0 || raw === null || raw === undefined) return false;
  const s = String(raw).trim().toLowerCase();
  return s === "true" || s === "כן" || s === "1" || s === "yes" || s === "active";
}

function parseSheetDate(raw: unknown): Date | null {
  if (!raw) return null;
  const s = String(raw).trim();
  if (!s) return null;

  // Handle Google GViz Date(YYYY,M,D) where month is 0-indexed
  const gvizMatch = s.match(/^Date\((\d+),(\d+),(\d+)/);
  if (gvizMatch) {
    const y = Number(gvizMatch[1]);
    const m = Number(gvizMatch[2]);
    const d = Number(gvizMatch[3]);
    const dt = new Date(y, m, d);
    return Number.isNaN(dt.getTime()) ? null : dt;
  }

  const parsed = new Date(s);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function isMediaWithinSchedule(
  item: Pick<MediaRepoItem, "startDate" | "endDate" | "active">,
  now: Date = new Date(),
): boolean {
  if (!item.active) return false;
  const start = parseSheetDate(item.startDate);
  const end = parseSheetDate(item.endDate);
  if (start && now.getTime() < start.getTime()) return false;
  if (end) {
    // Include entire endDate day
    const endOfDay = new Date(end.getTime());
    endOfDay.setHours(23, 59, 59, 999);
    if (now.getTime() > endOfDay.getTime()) return false;
  }
  return true;
}

export function parseTriggers(raw: string): string[] {
  if (!raw) return [];
  return raw
    .split(/[,،|;\n]+/)
    .map((t) => t.trim())
    .filter(Boolean);
}

/**
 * Cross-Tab Image Resolution:
 * 1. Active matching linkedSku (מק"ט_מקושר) or mediaCode === "SKU_" + sku from מאגר_מדיה
 * 2. imageUrl from מילון_לוגיסט (normalized via normalizeMediaUrl)
 * 3. Branded fallback graphic (WELCOME_CARD or clean Saban placeholder)
 */
export function resolveProductImage(
  sku: string,
  catalogImageUrl: string | undefined,
  mediaItems: MediaRepoItem[],
): string {
  const cleanSku = String(sku || "").trim();
  const activeMedia = mediaItems.filter((m) => isMediaWithinSchedule(m));

  const skuMatch = activeMedia.find(
    (m) =>
      (m.linkedSku && m.linkedSku.trim() === cleanSku) ||
      m.mediaCode.trim().toUpperCase() === `SKU_${cleanSku.toUpperCase()}`,
  );

  if (skuMatch?.normalizedUrl) {
    return skuMatch.normalizedUrl;
  }

  const normalizedCatalog = normalizeMediaUrl(catalogImageUrl);
  if (normalizedCatalog) {
    return normalizedCatalog;
  }

  const welcomeFallback = activeMedia.find(
    (m) => m.mediaCode.trim().toUpperCase() === "WELCOME_CARD",
  );
  if (welcomeFallback?.normalizedUrl) {
    return welcomeFallback.normalizedUrl;
  }

  return "/assets/product-adhesive-bag.jpg";
}
