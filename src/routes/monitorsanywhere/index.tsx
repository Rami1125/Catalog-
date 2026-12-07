import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { FullScreenVideoPlayer } from "@/components/signage/FullScreenVideoPlayer";
import { LobbyTvView } from "@/components/signage/LobbyTvView";
import { getLobbyProducts } from "@/lib/lobby.functions";
import { isMediaWithinSchedule, type MediaRepoItem } from "@/lib/media-repo";
import { subscribeSignageConfig } from "@/lib/signageCloudSync";
import {
  buildSignagePlaylist,
  DEFAULT_SIGNAGE_STUDIO_CONFIG,
  getStoredSignageStudioConfig,
  mergeSignageStudioConfig,
  resolveEnterTransitionClass,
  resolveExitTransitionClass,
  saveStoredSignageStudioConfig,
  SIGNAGE_STUDIO_CHANNEL,
  toVideoLibrarySettings,
  type SignageStudioConfig,
} from "@/lib/signageConfig";
import { isValidKioskProduct, type Product } from "@/lib/sku";
import { DEFAULT_LOBBY_VIDEOS, preloadVideo } from "@/lib/videoLibrary";
import type { LobbyVideoItem } from "@/types/video";

type MonitorsAnywhereSearch = {
  screen?: string;
  branch?: "all" | "harash" | "hatalmid";
  interval?: number;
  duration?: number;
};

function parsePositiveInt(val: unknown): number | undefined {
  const num = typeof val === "number" ? val : typeof val === "string" ? Number(val) : NaN;
  if (!Number.isFinite(num) || num < 1) return undefined;
  return Math.floor(num);
}

export const Route = createFileRoute("/monitorsanywhere/")({
  validateSearch: (search: Record<string, unknown>): MonitorsAnywhereSearch => {
    const branch =
      search["branch"] === "harash" || search["branch"] === "hatalmid"
        ? search["branch"]
        : undefined;
    const interval = parsePositiveInt(search["interval"]);
    const duration = parsePositiveInt(search["duration"]);
    return {
      ...(typeof search["screen"] === "string" && search["screen"].trim()
        ? { screen: search["screen"].trim() }
        : {}),
      ...(branch ? { branch } : {}),
      ...(interval !== undefined ? { interval } : {}),
      ...(duration !== undefined ? { duration } : {}),
    };
  },
  head: () => ({
    meta: [
      { title: "ח. סבן 1994 | שילוט מסכים MonitorsAnywhere 24/7" },
      {
        name: "description",
        content:
          "מסך שילוט לובי אוטומטי 24/7 בפורמט מסך רחב להטמעה ב-MonitorsAnywhere — שקופיות מוצרים חיות, קודי QR לסריקה וסרטוני תדמית.",
      },
    ],
    links: [
      {
        rel: "canonical",
        href: "https://catalog-seven-rho.vercel.app/monitorsanywhere",
      },
    ],
  }),
  loader: async () => {
    try {
      const res = await getLobbyProducts();
      return {
        products: res.products,
        media: res.media,
        whatsappNumber: res.whatsappNumber,
      };
    } catch {
      return {
        products: [] as Product[],
        media: [] as MediaRepoItem[],
        whatsappNumber: "972508860896",
      };
    }
  },
  component: MonitorsAnywhereSignagePage,
});

function buildMediaRepoVideos(
  mediaItems: MediaRepoItem[],
  defaultDurationSec: number,
): LobbyVideoItem[] {
  const active = mediaItems.filter((m) => isMediaWithinSchedule(m));
  const out: LobbyVideoItem[] = [];

  for (const item of active) {
    const url = (item.normalizedUrl || item.directUrl || "").trim();
    const ev = (item.eventType || "").toLowerCase();
    const isVideoFile = /\.(mp4|webm|mov)(\?|$)/i.test(url);
    const isVideoEvent = ev.includes("video") || ev.includes("וידאו") || ev.includes("סרטון");
    if (!url || (!isVideoFile && !isVideoEvent)) continue;

    out.push({
      id: `sheet-video-${item.mediaCode}`,
      title: item.rawTriggers || item.mediaCode || "ח. סבן חומרי בניין",
      subtitle: "שידור ישיר ממאגר המדיה · ח. סבן (1994) בע״מ",
      category: "תדמית ומיתוג",
      videoSrc: url,
      posterSrc: "/saban-builders.jpg",
      durationSec: defaultDurationSec || 12,
      branch: "סניף החרש 10 & התלמיד 6",
      enabled: true,
      sourceType:
        url.includes("drive.google.com") || url.includes("googleusercontent.com")
          ? "drive"
          : "local",
      fallbackSrc: "/videos/saban-builders.mp4",
    });
  }

  return out;
}

function MonitorsAnywhereSignagePage() {
  const search = Route.useSearch();
  const loaderData = Route.useLoaderData();

  const selectedScreen = search.screen || "MonitorsAnywhere · שילוט לובי 24/7";
  const branchFilter = search.branch || "all";

  const [products, setProducts] = useState<Product[]>(loaderData?.products || []);
  const [mediaItems, setMediaItems] = useState<MediaRepoItem[]>(loaderData?.media || []);
  const [whatsappNumber, setWhatsappNumber] = useState<string>(
    loaderData?.whatsappNumber || "972508860896",
  );
  const [isLoading, setIsLoading] = useState<boolean>(!loaderData?.products?.length);

  const [studioConfig, setStudioConfig] = useState<SignageStudioConfig>(
    DEFAULT_SIGNAGE_STUDIO_CONFIG,
  );
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isExitingSlide, setIsExitingSlide] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [consecutiveProductCount, setConsecutiveProductCount] = useState<number>(0);
  const [isCommercialActive, setIsCommercialActive] = useState<boolean>(false);
  const [activeCommercialVideo, setActiveCommercialVideo] = useState<LobbyVideoItem | null>(null);
  const [commercialIndex, setCommercialIndex] = useState<number>(0);
  const [isClient, setIsClient] = useState<boolean>(false);

  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isTransitioningRef = useRef<boolean>(false);

  // Hydrate studio config from localStorage, /api/signage-config, and BroadcastChannel
  const fetchRemoteStudioConfig = useCallback(async () => {
    try {
      const res = await fetch("/api/signage-config");
      if (!res.ok) return;
      const data = (await res.json()) as {
        success?: boolean;
        config?: Partial<SignageStudioConfig>;
      };
      if (data.success && data.config) {
        setStudioConfig((prev) => {
          const remoteTime = Date.parse(data.config?.updatedAt || "") || 0;
          const localTime = Date.parse(prev.updatedAt || "") || 0;
          if (
            remoteTime >= localTime ||
            prev.updatedAt === DEFAULT_SIGNAGE_STUDIO_CONFIG.updatedAt
          ) {
            const merged = mergeSignageStudioConfig(data.config);
            saveStoredSignageStudioConfig(merged);
            return merged;
          }
          return prev;
        });
      }
    } catch {
      // Offline / network fallback keeps local config active
    }
  }, []);

  useEffect(() => {
    setIsClient(true);
    const localCfg = getStoredSignageStudioConfig();
    setStudioConfig(localCfg);
    void fetchRemoteStudioConfig();

    const unsubscribeCloud = subscribeSignageConfig((cloudCfg) => {
      setStudioConfig((prev) => {
        const cloudTime = Date.parse(cloudCfg.updatedAt || "") || 0;
        const localTime = Date.parse(prev.updatedAt || "") || 0;
        if (cloudTime >= localTime || prev.updatedAt === DEFAULT_SIGNAGE_STUDIO_CONFIG.updatedAt) {
          saveStoredSignageStudioConfig(cloudCfg, cloudCfg.updatedAt);
          return cloudCfg;
        }
        return prev;
      });
    });

    let channel: BroadcastChannel | null = null;
    if ("BroadcastChannel" in window) {
      channel = new BroadcastChannel(SIGNAGE_STUDIO_CHANNEL);
      channel.onmessage = (event: MessageEvent) => {
        const msg = event.data as { type?: string; config?: SignageStudioConfig };
        if (msg?.type === "config_updated" && msg.config) {
          setStudioConfig(mergeSignageStudioConfig(msg.config));
        }
      };
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key && e.key.includes("saban_monitorsanywhere_studio")) {
        setStudioConfig(getStoredSignageStudioConfig());
      }
    };
    window.addEventListener("storage", onStorage);

    const cfgSyncTimer = setInterval(() => {
      void fetchRemoteStudioConfig();
    }, 30_000);

    return () => {
      unsubscribeCloud();
      channel?.close();
      window.removeEventListener("storage", onStorage);
      clearInterval(cfgSyncTimer);
    };
  }, [fetchRemoteStudioConfig]);

  const fetchLiveFeed = useCallback(async () => {
    try {
      const res = await getLobbyProducts();
      if (res?.products?.length) {
        setProducts(res.products);
        setIsLoading(false);
      }
      if (res?.media) {
        setMediaItems(res.media);
      }
      if (res?.whatsappNumber) {
        setWhatsappNumber(res.whatsappNumber);
      }
    } catch {
      // Keep running seamlessly on cached catalog during transient network drops
    }
  }, []);

  // Continuous 24/7 background catalog & media synchronization (60s normal, 15s recovery if empty)
  useEffect(() => {
    if (!products.length) {
      void fetchLiveFeed();
    }
    const intervalMs = products.length ? 60_000 : 15_000;
    const syncTimer = setInterval(() => {
      void fetchLiveFeed();
    }, intervalMs);
    return () => clearInterval(syncTimer);
  }, [fetchLiveFeed, products.length]);

  // Keep Screen Wake Lock active 24/7 so TV/kiosk browser never sleeps
  useEffect(() => {
    if (!isClient) return;
    let wakeLock: { release?: () => Promise<void> } | null = null;

    const acquire = async () => {
      try {
        const nav = navigator as Navigator & {
          wakeLock?: { request: (type: "screen") => Promise<{ release?: () => Promise<void> }> };
        };
        if (nav.wakeLock?.request) {
          wakeLock = await nav.wakeLock.request("screen");
        }
      } catch {
        // WakeLock may be restricted inside headless/embedded players
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        void acquire();
      }
    };

    void acquire();
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      void wakeLock?.release?.().catch(() => {});
    };
  }, [isClient]);

  // Base valid signage products scoped by branch
  const baseSignageProducts = useMemo(() => {
    const branchScoped =
      branchFilter === "all" ? products : products.filter((p) => p.branchType === branchFilter);
    const pool = branchScoped.length > 0 ? branchScoped : products;
    const valid = pool.filter(isValidKioskProduct);
    const withRealMedia = valid.filter((p) => p.hasRealImage);
    if (withRealMedia.length >= 3) return withRealMedia;
    if (valid.length > 0) return valid;
    return pool;
  }, [products, branchFilter]);

  // Assembled 24/7 playlist incorporating Product of the Month, Promo Cards, durations, and videoUrl overrides
  const signageProducts = useMemo(() => {
    return buildSignagePlaylist(baseSignageProducts, studioConfig);
  }, [baseSignageProducts, studioConfig]);

  useEffect(() => {
    if (signageProducts.length > 0 && currentIndex >= signageProducts.length) {
      setCurrentIndex(0);
    }
  }, [signageProducts.length, currentIndex]);

  const videoSettings = useMemo(() => {
    const base = toVideoLibrarySettings(studioConfig);
    return {
      ...base,
      ...(search.interval !== undefined ? { videoIntervalSlides: search.interval } : {}),
    };
  }, [studioConfig, search.interval]);

  const activeVideos = useMemo(() => {
    const sheetVideos = buildMediaRepoVideos(mediaItems, studioConfig.videoDurationSec);
    const studioLocalVideos = (studioConfig.videos || [])
      .filter((v) => v.enabled)
      .map((v) => ({
        ...v,
        durationSec: v.durationSec || studioConfig.videoDurationSec || 12,
      }));
    const combined = [...studioLocalVideos, ...sheetVideos];
    return combined.length > 0 ? combined : DEFAULT_LOBBY_VIDEOS;
  }, [mediaItems, studioConfig.videos, studioConfig.videoDurationSec]);

  const currentProduct: Product | undefined = useMemo(() => {
    if (!signageProducts.length) return products[0];
    return signageProducts[currentIndex] ?? signageProducts[0];
  }, [signageProducts, products, currentIndex]);

  const slideDurationSec =
    search.duration || currentProduct?.displayDuration || studioConfig.productDurationSec || 20;
  const videoIntervalSlides = search.interval || videoSettings.videoIntervalSlides || 3;

  // Compute current Enter or Exit CSS animation class
  const activeTransitionClass = isExitingSlide
    ? resolveExitTransitionClass(studioConfig.exitEffect, currentIndex)
    : resolveEnterTransitionClass(studioConfig.enterEffect, currentIndex);

  // Preload next slide image & upcoming commercial video for stutter-free 24/7 transitions
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (signageProducts.length > 1) {
      const nextProd = signageProducts[(currentIndex + 1) % signageProducts.length];
      if (nextProd?.image) {
        const img = new window.Image();
        img.referrerPolicy = "no-referrer";
        img.src = nextProd.image;
      }
    }
    if (activeVideos.length > 0) {
      const nextVid = activeVideos[commercialIndex % activeVideos.length];
      if (nextVid?.videoSrc) {
        void preloadVideo(nextVid.videoSrc);
      }
    }
  }, [signageProducts, currentIndex, activeVideos, commercialIndex]);

  // 24/7 Unattended Slide + Exit/Enter Transition + MP4 Interlude Engine
  useEffect(() => {
    if (isCommercialActive || !signageProducts.length) {
      return;
    }

    const tickMs = 100;
    const stepIncrement = (tickMs / (slideDurationSec * 1000)) * 100;

    const timer = setInterval(() => {
      if (isTransitioningRef.current) return;

      setProgress((prev) => {
        if (prev >= 100) {
          isTransitioningRef.current = true;
          setIsExitingSlide(true);

          exitTimerRef.current = setTimeout(() => {
            setIsExitingSlide(false);
            isTransitioningRef.current = false;

            setConsecutiveProductCount((oldCount) => {
              const nextCount = oldCount + 1;
              if (
                videoSettings.enableVideoInterludes &&
                nextCount >= videoIntervalSlides &&
                activeVideos.length > 0
              ) {
                const selectedVid = activeVideos[commercialIndex % activeVideos.length]!;
                setActiveCommercialVideo(selectedVid);
                setIsCommercialActive(true);
                setCommercialIndex((idx) => idx + 1);
                return 0;
              }
              return nextCount;
            });
            setCurrentIndex((idx) => (idx + 1) % signageProducts.length);
            setProgress(0);
          }, 440);

          return 100;
        }
        return prev + stepIncrement;
      });
    }, tickMs);

    return () => {
      clearInterval(timer);
      if (exitTimerRef.current) {
        clearTimeout(exitTimerRef.current);
        exitTimerRef.current = null;
      }
      isTransitioningRef.current = false;
    };
  }, [
    isCommercialActive,
    slideDurationSec,
    signageProducts.length,
    videoIntervalSlides,
    videoSettings.enableVideoInterludes,
    activeVideos,
    commercialIndex,
  ]);

  const handleCommercialFinished = useCallback(() => {
    setIsCommercialActive(false);
    setActiveCommercialVideo(null);
    setProgress(0);
    setIsExitingSlide(false);
    isTransitioningRef.current = false;
  }, []);

  return (
    <div
      dir="rtl"
      className="fixed inset-0 w-screen h-screen bg-[#0f172a] overflow-hidden select-none cursor-none"
    >
      {isCommercialActive && activeCommercialVideo && (
        <FullScreenVideoPlayer
          video={activeCommercialVideo}
          settings={videoSettings}
          onFinished={handleCommercialFinished}
          onClose={handleCommercialFinished}
          kioskMode={true}
        />
      )}

      <LobbyTvView
        mode="widescreen"
        isKiosk={true}
        products={signageProducts}
        currentIndex={currentIndex}
        isLoading={isLoading}
        isPaused={false}
        progress={progress}
        selectedScreen={selectedScreen}
        isClient={isClient}
        consecutiveProductCount={consecutiveProductCount}
        videoSettings={videoSettings}
        whatsappNumber={whatsappNumber}
        transitionClassName={activeTransitionClass}
        autoplayProductVideo={studioConfig.autoplayProductVideo}
        onTogglePause={() => {}}
        onPrev={() => {}}
        onNext={() => {}}
        onSelectProduct={() => {}}
        onExitWidescreen={() => {}}
        onOpenWidescreen={() => {}}
        onOpenVideoLibrary={() => {}}
        onManualTriggerCommercial={() => {}}
      />
    </div>
  );
}
