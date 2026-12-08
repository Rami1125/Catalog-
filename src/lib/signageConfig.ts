import { normalizeMediaUrl, normalizeVideoUrl } from "./media-repo";
import { normalizeSku, type Product } from "./sku";
import type { LobbyVideoItem, VideoLibrarySettings } from "../types/video";
import { DEFAULT_LOBBY_VIDEOS, DEFAULT_VIDEO_SETTINGS } from "./videoLibrary";

export type SlideEnterEffectId =
  "auto" | "slide-push" | "zoom-depth" | "shutter-wipe" | "flip-perspective" | "lift-rise";

export type SlideExitEffectId =
  "auto" | "exit-slide-out" | "exit-zoom-fade" | "exit-blur-out" | "exit-curtain-up";

export interface SignageTransitionOption<T extends string> {
  id: T;
  label: string;
  description: string;
  className: string;
}

export const ENTER_TRANSITION_OPTIONS: SignageTransitionOption<SlideEnterEffectId>[] = [
  {
    id: "auto",
    label: "גיוון אוטומטי",
    description: "החלפה מתחלפת בין כל אפקטי הכניסה לפי מספר השקופית",
    className: "animate-slide-push",
  },
  {
    id: "slide-push",
    label: "דחיפה צידית חלקה",
    description: "כניסה אופקית רכה מימין לשמאל בהתאמה ל-RTL",
    className: "animate-slide-push",
  },
  {
    id: "zoom-depth",
    label: "עומק קולנועי (Zoom)",
    description: "התקרבות הדרגתית מתוך הרקע המטושטש",
    className: "animate-zoom-depth",
  },
  {
    id: "shutter-wipe",
    label: "חשיפת תריס אדריכלית",
    description: "פתיחת מסך מדורגת מצד ימין לשמאל",
    className: "animate-shutter-wipe",
  },
  {
    id: "flip-perspective",
    label: "פרספקטיבה תלת-ממדית",
    description: "הטיית פרספקטיבה חדה ועדינה במעבר שקופית",
    className: "animate-flip-perspective",
  },
  {
    id: "lift-rise",
    label: "עלייה אנכית מהרצפה",
    description: "הצפה אלגנטית כלפי מעלה עם ייצוב חלק",
    className: "animate-lift-rise",
  },
];

export const EXIT_TRANSITION_OPTIONS: SignageTransitionOption<SlideExitEffectId>[] = [
  {
    id: "auto",
    label: "גיוון אוטומטי",
    description: "בחירה אוטומטית של אפקט העזיבה התואם",
    className: "animate-exit-slide-out",
  },
  {
    id: "exit-slide-out",
    label: "החלקה ודעיכה החוצה",
    description: "יציאה אופקית חלקה עם טשטוש קל",
    className: "animate-exit-slide-out",
  },
  {
    id: "exit-zoom-fade",
    label: "התפוגגות בהגדלה",
    description: "התרחבות רכה והיעלמות שקופה",
    className: "animate-exit-zoom-fade",
  },
  {
    id: "exit-blur-out",
    label: "טשטוש והתמוססות",
    description: "התפוגגות אטמוספרית כלפי מעלה",
    className: "animate-exit-blur-out",
  },
  {
    id: "exit-curtain-up",
    label: "הרמת מסך אלגנטית",
    description: "סגירת תריס כלפי מעלה לקראת השקופית הבאה",
    className: "animate-exit-curtain-up",
  },
];

export interface ProductOfTheMonthConfig {
  enabled: boolean;
  sku: string;
  badgeText: string;
  customHeadline: string;
  customSummary: string;
  highlightNote: string;
  durationSec: number;
  imageUrl?: string;
  videoUrl: string;
  injectEverySlides: number; // e.g., 3 -> show every 3rd position or pinned first when 0
}

export interface SignagePromoCard {
  id: string;
  enabled: boolean;
  cardType: "promo" | "contractor_benefit" | "new_arrival" | "custom_product";
  linkedSku?: string;
  title: string;
  promoLabel: string;
  promoDetails: string;
  description: string;
  category: string;
  unitText: string;
  metricText: string;
  branchLabel: "סניף החרש 10 (מחסן 4)" | "סניף התלמיד 6 (מחסן 1)" | "כל הסניפים";
  imageUrl: string;
  videoUrl: string;
  durationSec: number;
  createdAt: string;
}

export interface SignageStudioConfig {
  version: number;
  updatedAt: string;
  productDurationSec: number;
  videoDurationSec: number;
  videoIntervalSlides: number; // e.g., 3 or 4 slides between local MP4 interludes
  enableVideoInterludes: boolean;
  autoplayProductVideo: boolean;
  videoAudioMuted: boolean;
  enterEffect: SlideEnterEffectId;
  exitEffect: SlideExitEffectId;
  productOfTheMonth: ProductOfTheMonthConfig;
  promoCards: SignagePromoCard[];
  productVideoOverrides: Record<string, string>;
  productImageOverrides: Record<string, string>;
  videos: LobbyVideoItem[];
}

export const SIGNAGE_STUDIO_STORAGE_KEY = "saban_monitorsanywhere_studio_v1";
export const SIGNAGE_STUDIO_CHANNEL = "saban-signage-studio-sync";

export const DEFAULT_SIGNAGE_STUDIO_CONFIG: SignageStudioConfig = {
  version: 1,
  updatedAt: new Date(0).toISOString(),
  productDurationSec: 20,
  videoDurationSec: 12,
  videoIntervalSlides: 3,
  enableVideoInterludes: true,
  autoplayProductVideo: true,
  videoAudioMuted: true,
  enterEffect: "slide-push",
  exitEffect: "exit-slide-out",
  productOfTheMonth: {
    enabled: false,
    sku: "",
    badgeText: "מוצר החודש · בחירת המקצוענים",
    customHeadline: "",
    customSummary: "",
    highlightNote: "זמין לאיסוף מיידי מהמגרש ובהזמנה ישירה מהדלפק",
    durationSec: 25,
    imageUrl: "",
    videoUrl: "",
    injectEverySlides: 4,
  },
  promoCards: [],
  productVideoOverrides: {},
  productImageOverrides: {},
  videos: DEFAULT_LOBBY_VIDEOS,
};

export function resolveEnterTransitionClass(
  effect: SlideEnterEffectId,
  slideIndex: number,
): string {
  const concrete = ENTER_TRANSITION_OPTIONS.filter((o) => o.id !== "auto");
  if (effect === "auto") {
    return concrete[slideIndex % concrete.length]?.className || "animate-slide-push";
  }
  return ENTER_TRANSITION_OPTIONS.find((o) => o.id === effect)?.className || "animate-slide-push";
}

export function resolveExitTransitionClass(effect: SlideExitEffectId, slideIndex: number): string {
  const concrete = EXIT_TRANSITION_OPTIONS.filter((o) => o.id !== "auto");
  if (effect === "auto") {
    return concrete[slideIndex % concrete.length]?.className || "animate-exit-slide-out";
  }
  return (
    EXIT_TRANSITION_OPTIONS.find((o) => o.id === effect)?.className || "animate-exit-slide-out"
  );
}

export function getStoredSignageStudioConfig(): SignageStudioConfig {
  if (typeof window === "undefined") return DEFAULT_SIGNAGE_STUDIO_CONFIG;
  try {
    const raw = localStorage.getItem(SIGNAGE_STUDIO_STORAGE_KEY);
    if (!raw) return DEFAULT_SIGNAGE_STUDIO_CONFIG;
    const parsed = JSON.parse(raw) as Partial<SignageStudioConfig>;
    return mergeSignageStudioConfig(parsed);
  } catch {
    return DEFAULT_SIGNAGE_STUDIO_CONFIG;
  }
}

export function mergeSignageStudioConfig(
  incoming?: Partial<SignageStudioConfig> | null,
): SignageStudioConfig {
  if (!incoming) return DEFAULT_SIGNAGE_STUDIO_CONFIG;
  return {
    ...DEFAULT_SIGNAGE_STUDIO_CONFIG,
    ...incoming,
    productOfTheMonth: {
      ...DEFAULT_SIGNAGE_STUDIO_CONFIG.productOfTheMonth,
      ...(incoming.productOfTheMonth && typeof incoming.productOfTheMonth === "object"
        ? incoming.productOfTheMonth
        : {}),
    },
    promoCards: Array.isArray(incoming.promoCards) ? incoming.promoCards : [],
    productVideoOverrides:
      incoming.productVideoOverrides &&
      typeof incoming.productVideoOverrides === "object" &&
      !Array.isArray(incoming.productVideoOverrides)
        ? incoming.productVideoOverrides
        : {},
    productImageOverrides:
      incoming.productImageOverrides &&
      typeof incoming.productImageOverrides === "object" &&
      !Array.isArray(incoming.productImageOverrides)
        ? incoming.productImageOverrides
        : {},
    videos:
      Array.isArray(incoming.videos) &&
      incoming.videos.filter((v) => v?.videoSrc && !v.videoSrc.startsWith("blob:")).length > 0
        ? incoming.videos.filter((v) => v?.videoSrc && !v.videoSrc.startsWith("blob:"))
        : DEFAULT_LOBBY_VIDEOS,
  };
}

export function saveStoredSignageStudioConfig(
  config: SignageStudioConfig,
  preservedUpdatedAt?: string,
): SignageStudioConfig {
  const normalized: SignageStudioConfig = {
    ...config,
    updatedAt: preservedUpdatedAt || new Date().toISOString(),
  };
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(SIGNAGE_STUDIO_STORAGE_KEY, JSON.stringify(normalized));
      if ("BroadcastChannel" in window) {
        const ch = new BroadcastChannel(SIGNAGE_STUDIO_CHANNEL);
        ch.postMessage({ type: "config_updated", config: normalized });
        ch.close();
      }
    } catch {
      // Ignore storage quota issues
    }
  }
  return normalized;
}

export function toVideoLibrarySettings(cfg: SignageStudioConfig): VideoLibrarySettings {
  return {
    ...DEFAULT_VIDEO_SETTINGS,
    enableVideoInterludes: cfg.enableVideoInterludes,
    videoIntervalSlides: cfg.videoIntervalSlides,
    videoAudioMuted: cfg.videoAudioMuted,
    autoSkipWhenEnded: true,
    aspectMode: "cover",
    adDurationSeconds: cfg.videoDurationSec,
  };
}

/**
 * Resolves the active product video URL (backstage override -> sheet videoUrl).
 */
export function resolveProductSlideVideoUrl(
  product: Product | undefined,
  cfg?: SignageStudioConfig,
): string {
  if (!product) return "";
  const sku = normalizeSku(product.sku);
  const override = sku ? cfg?.productVideoOverrides?.[sku] : undefined;
  const candidate = override || product.videoUrl || product.mediaUrl || "";
  return normalizeVideoUrl(candidate);
}

/**
 * Builds the live 24/7 playlist for /monitorsanywhere combining:
 * - Catalog products (with per-SKU videoUrl overrides + configured slide duration)
 * - Product of the Month spotlight card (inserted on cadence or first)
 * - Enabled Promo / Custom Product cards
 */
export function buildSignagePlaylist(
  catalogProducts: Product[],
  cfg: SignageStudioConfig,
): Product[] {
  const durationSec = Math.max(5, Math.min(120, cfg.productDurationSec || 20));

  const enrichedBase: Product[] = catalogProducts.map((p) => {
    const sku = normalizeSku(p.sku);
    const overrideVideo = sku ? cfg.productVideoOverrides?.[sku] : undefined;
    const overrideImage = sku ? cfg.productImageOverrides?.[sku] : undefined;
    const normalizedVid = normalizeVideoUrl(overrideVideo || p.videoUrl || "");
    const normalizedImg = overrideImage ? normalizeMediaUrl(overrideImage) : "";
    return {
      ...p,
      ...(normalizedImg ? { image: normalizedImg, hasRealImage: true } : {}),
      displayDuration: durationSec,
      ...(normalizedVid ? { videoUrl: normalizedVid, mediaUrl: normalizedVid } : {}),
    };
  });

  // Build Product of the Month card if enabled
  let potmSlide: Product | null = null;
  if (cfg.productOfTheMonth.enabled && cfg.productOfTheMonth.sku) {
    const potmSku = normalizeSku(cfg.productOfTheMonth.sku);
    const matched = enrichedBase.find((p) => normalizeSku(p.sku) === potmSku);
    if (matched) {
      const vid = normalizeVideoUrl(cfg.productOfTheMonth.videoUrl || matched.videoUrl || "");
      const img =
        (cfg.productOfTheMonth.imageUrl ? normalizeMediaUrl(cfg.productOfTheMonth.imageUrl) : "") ||
        matched.image;
      potmSlide = {
        ...matched,
        ...(img ? { image: img } : {}),
        hasRealImage: true,
        signageCardType: "product_of_month",
        promoLabel: cfg.productOfTheMonth.badgeText || "מוצר החודש · בחירת המקצוענים",
        customHeadline: cfg.productOfTheMonth.customHeadline || matched.name,
        promoDetails:
          cfg.productOfTheMonth.highlightNote || "מוצר החודש של ח. סבן — זמין לאיסוף מיידי בדלפק",
        marketingPhrase:
          cfg.productOfTheMonth.customSummary ||
          matched.marketingPhrase ||
          matched.techSpec ||
          matched.name,
        displayDuration: cfg.productOfTheMonth.durationSec || durationSec,
        ...(vid ? { videoUrl: vid, mediaUrl: vid } : {}),
      };
    }
  }

  // Build enabled Promo Cards
  const promoSlides: Product[] = cfg.promoCards
    .filter((card) => card.enabled && card.title.trim())
    .map((card) => {
      const linked = card.linkedSku
        ? enrichedBase.find((p) => normalizeSku(p.sku) === normalizeSku(card.linkedSku))
        : undefined;
      const vid = normalizeVideoUrl(card.videoUrl || linked?.videoUrl || "");
      const img =
        normalizeMediaUrl(card.imageUrl) || linked?.image || "/assets/product-adhesive-bag.jpg";
      return {
        ...(linked || {}),
        sku: linked?.sku || `PROMO-${card.id.slice(-6)}`,
        name: card.title.trim(),
        category: card.category || linked?.category || "מבצע קבלנים",
        unitLabel: card.unitText || linked?.unitLabel || "יחידה",
        unitWeight: card.unitText || linked?.unitWeight || "מבצע סניף",
        coverageNote: card.metricText || linked?.coverageNote || card.description,
        preferredWarehouse:
          card.branchLabel === "כל הסניפים"
            ? "סניף החרש 10 & התלמיד 6"
            : card.branchLabel || linked?.preferredWarehouse || "סניף החרש 10 (מחסן 4)",
        branchType: card.branchLabel?.includes("התלמיד") ? "hatalmid" : "harash",
        image: img,
        hasRealImage: true,
        marketingPhrase: card.description || card.promoDetails || card.title,
        techSpec: card.description || linked?.techSpec || "",
        slangKeywords: card.promoDetails || linked?.slangKeywords || "",
        signageCardType: "promo" as const,
        promoLabel:
          card.promoLabel ||
          (card.cardType === "contractor_benefit"
            ? "הטבת קבלנים"
            : card.cardType === "new_arrival"
              ? "חדש במגרש"
              : "מוצר במבצע"),
        promoDetails: card.promoDetails || "",
        customHeadline: card.title.trim(),
        displayDuration: card.durationSec || durationSec,
        isActive: true,
        ...(vid ? { videoUrl: vid, mediaUrl: vid } : {}),
      };
    });

  // Merge spotlights into playlist deterministically so they appear frequently without blocking regular products
  const result: Product[] = [];
  if (potmSlide) {
    result.push(potmSlide);
  }
  if (promoSlides.length > 0 && enrichedBase.length === 0) {
    return [...result, ...promoSlides];
  }

  const injectInterval = Math.max(2, cfg.productOfTheMonth.injectEverySlides || 4);
  let promoCursor = 0;

  for (let i = 0; i < enrichedBase.length; i++) {
    const prod = enrichedBase[i]!;
    result.push(prod);

    if (promoSlides.length > 0 && (i + 1) % 3 === 0) {
      result.push(promoSlides[promoCursor % promoSlides.length]!);
      promoCursor++;
    }

    if (potmSlide && (i + 1) % injectInterval === 0) {
      result.push(potmSlide);
    }
  }

  // If catalog is smaller than 3 and promoSlides exist, append remaining promoSlides
  while (promoCursor < promoSlides.length) {
    result.push(promoSlides[promoCursor]!);
    promoCursor++;
  }

  return result;
}
