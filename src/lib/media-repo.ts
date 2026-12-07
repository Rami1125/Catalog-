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

export function extractGoogleDriveFileId(rawUrl: string | undefined | null): string {
  if (!rawUrl) return "";
  const url = String(rawUrl).trim();
  if (!url) return "";

  const lh3Match = url.match(/lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/);
  if (lh3Match?.[1]) return lh3Match[1];

  if (url.includes("drive.google.com")) {
    const fileMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (fileMatch?.[1]) return fileMatch[1];

    const idMatch = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (idMatch?.[1]) return idMatch[1];
  }

  return "";
}

/**
 * Converts Google Drive sharing / thumbnail / open / uc links into embeddable
 * direct image URLs (`https://lh3.googleusercontent.com/d/{FILE_ID}=w1200`),
 * while keeping local assets, GitHub raw, and ibb.co links intact.
 */
export function normalizeMediaUrl(rawUrl: string | undefined | null): string {
  if (!rawUrl) return "";
  const url = String(rawUrl).trim();
  if (!url) return "";

  if (url.includes("/assets/")) {
    const assetMatch = url.match(/\/assets\/[^\s"'?#]+/);
    if (assetMatch) return assetMatch[0];
  }

  if (url.startsWith("/")) {
    return url;
  }

  if (url.includes("raw.githubusercontent.com") || url.includes("ibb.co")) {
    return url;
  }

  const driveId = extractGoogleDriveFileId(url);
  if (driveId) {
    return `https://lh3.googleusercontent.com/d/${driveId}=w1200`;
  }

  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }

  return "";
}

/**
 * Normalizes video URLs (local /videos/*.mp4, direct MP4/WebM URLs, or Google Drive links)
 * without appending image-resizing parameters like `=w1200`.
 */
export function normalizeVideoUrl(rawUrl: string | undefined | null): string {
  if (!rawUrl) return "";
  const url = String(rawUrl).trim();
  if (!url) return "";

  if (url.startsWith("/")) {
    return url;
  }

  const driveId = extractGoogleDriveFileId(url);
  if (driveId) {
    return `https://lh3.googleusercontent.com/d/${driveId}`;
  }

  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }

  return "";
}

/**
 * Returns an alternate direct-stream URL for Google Drive videos so <video> elements
 * can seamlessly try uc?export=download if lh3 streaming is blocked or vice-versa.
 */
export function getAlternateDriveVideoUrl(rawUrl: string | undefined | null): string {
  if (!rawUrl) return "";
  const driveId = extractGoogleDriveFileId(rawUrl);
  if (!driveId) return "";
  if (rawUrl.includes("drive.google.com/uc")) {
    return `https://lh3.googleusercontent.com/d/${driveId}`;
  }
  return `https://drive.google.com/uc?export=download&id=${driveId}`;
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

export function resolveProductImageWithMeta(
  sku: string,
  catalogImageUrl: string | undefined,
  mediaItems: MediaRepoItem[],
): { url: string; hasRealImage: boolean } {
  const cleanSku = String(sku || "").trim();
  const activeMedia = mediaItems.filter((m) => isMediaWithinSchedule(m));

  const skuMatch = activeMedia.find(
    (m) =>
      (m.linkedSku && m.linkedSku.trim() === cleanSku) ||
      m.mediaCode.trim().toUpperCase() === `SKU_${cleanSku.toUpperCase()}`,
  );

  if (skuMatch?.normalizedUrl) {
    return { url: skuMatch.normalizedUrl, hasRealImage: true };
  }

  const normalizedCatalog = normalizeMediaUrl(catalogImageUrl);
  if (normalizedCatalog && normalizedCatalog !== "/assets/product-adhesive-bag.jpg") {
    return { url: normalizedCatalog, hasRealImage: true };
  }

  const welcomeFallback = activeMedia.find(
    (m) => m.mediaCode.trim().toUpperCase() === "WELCOME_CARD",
  );
  if (welcomeFallback?.normalizedUrl) {
    return { url: welcomeFallback.normalizedUrl, hasRealImage: false };
  }

  return {
    url: normalizedCatalog || "/assets/product-adhesive-bag.jpg",
    hasRealImage: false,
  };
}

export function resolveProductImage(
  sku: string,
  catalogImageUrl: string | undefined,
  mediaItems: MediaRepoItem[],
): string {
  return resolveProductImageWithMeta(sku, catalogImageUrl, mediaItems).url;
}
