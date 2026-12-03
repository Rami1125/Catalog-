import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import {
  CheckCircle2,
  ExternalLink,
  Layers,
  MapPin,
  Package,
  Plus,
  QrCode,
  RefreshCw,
  Search,
  Settings,
  Smartphone,
  Store,
  Trash2,
  Tv,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { QuickMediaAdminModal } from "@/components/admin/QuickMediaAdminModal";
import { QrOrderDrawer } from "@/components/cart/QrOrderDrawer";
import { MediaHeroCarousel } from "@/components/catalog/MediaHeroCarousel";
import { ClientAppView } from "@/components/client/ClientAppView";
import { NoaChat } from "@/components/noa/NoaChat";
import { PaintTintOrderCard } from "@/components/paint";
import { PWAInstallButton } from "@/components/pwa/PWAInstallButton";
import { FullScreenVideoPlayer } from "@/components/signage/FullScreenVideoPlayer";
import { LobbyTvView } from "@/components/signage/LobbyTvView";
import { VideoLibraryDrawer } from "@/components/signage/VideoLibraryDrawer";
import { Button } from "@/components/ui/button";
import {
  clearDispatchQueue,
  DispatchOrder,
  readDispatchQueue,
  whatsappLink,
} from "@/lib/counter-dispatch";
import type { MediaRepoItem } from "@/lib/media-repo";
import { normalizeSku, type Product } from "@/lib/products";
import { addItemToQrCart } from "@/lib/qr-cart";
import {
  getStoredVideoSettings,
  getStoredVideos,
  preloadVideo,
  saveStoredVideoSettings,
  saveStoredVideos,
} from "@/lib/videoLibrary";
import type { LobbyVideoItem, VideoLibrarySettings } from "@/types/video";

type SearchParams = {
  mode?: string;
  screen?: string;
  sku?: string;
};

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): SearchParams => ({
    mode: typeof search.mode === "string" ? search.mode : undefined,
    screen: typeof search.screen === "string" ? search.screen : undefined,
    sku: typeof search.sku === "string" ? search.sku : undefined,
  }),
  loader: async () => {
    try {
      const { getLobbyProductsCached } = await import("@/lib/lobby.server");
      const res = await getLobbyProductsCached();
      return {
        products: res.products,
        media: res.media,
        source: res.source,
      };
    } catch {
      return {
        products: [] as Product[],
        media: [] as MediaRepoItem[],
        source: "fallback" as const,
      };
    }
  },
  component: Index,
});

type ScreenMode = "catalog" | "tv" | "widescreen" | "pos" | "client";

// Arabic -> Hebrew slang search expansion map
const ARABIC_TO_HEBREW_TRIGGERS: Array<[RegExp, string]> = [
  [/اسمنت|إسمنت/g, "מלט"],
  [/رمل/g, "חול"],
  [/جبس/g, "גבס"],
  [/صمغ|غراء/g, "דבק"],
  [/عزل/g, "איטום"],
  [/طوب|بلوك/g, "בלוק"],
  [/دهان|بويه/g, "צבע"],
  [/حديد/g, "ברזל"],
  [/برغي|مسامير/g, "בורג"],
  [/مرحبا|اهلا/g, ""],
];

function expandSearchQuery(raw: string): string {
  let q = raw.trim().toLowerCase();
  for (const [pattern, replacement] of ARABIC_TO_HEBREW_TRIGGERS) {
    if (pattern.test(q)) {
      q = q.replace(pattern, replacement).trim();
    }
  }
  return q;
}

const PAGE_BATCH_SIZE = 48;

export function Index() {
  const search = Route.useSearch();
  const loaderData = Route.useLoaderData();
  const directSku = normalizeSku(search.sku);

  const initialMode: ScreenMode =
    search.mode === "widescreen"
      ? "widescreen"
      : search.mode === "tv"
        ? "tv"
        : search.mode === "pos"
          ? "pos"
          : search.mode === "client"
            ? "client"
            : "catalog";

  const [viewMode, setViewMode] = useState<ScreenMode>(initialMode);
  const [products, setProducts] = useState<Product[]>(loaderData?.products || []);
  const [mediaItems, setMediaItems] = useState<MediaRepoItem[]>(loaderData?.media || []);
  const [dataSource, setDataSource] = useState<string>(loaderData?.source || "sheets_gviz");
  const [isLoading, setIsLoading] = useState<boolean>(!loaderData?.products?.length);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Catalog Filters
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("הכל");
  const [warehouseFilter, setWarehouseFilter] = useState<"all" | "harash" | "hatalmid">("all");
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_BATCH_SIZE);
  const [addedSkuToast, setAddedSkuToast] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Admin Media Sync Modal
  const [adminOpen, setAdminOpen] = useState<boolean>(false);

  // TV & Widescreen Carousel State
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [selectedScreen] = useState<string>(search.screen || "מסך לובי מרכזי");
  const [consecutiveProductCount, setConsecutiveProductCount] = useState<number>(0);
  const [isCommercialActive, setIsCommercialActive] = useState<boolean>(false);
  const [activeCommercialVideo, setActiveCommercialVideo] = useState<LobbyVideoItem | null>(null);
  const [commercialIndex, setCommercialIndex] = useState<number>(0);
  const [videoSettings, setVideoSettings] = useState<VideoLibrarySettings>(getStoredVideoSettings);
  const [videos, setVideos] = useState<LobbyVideoItem[]>(getStoredVideos);
  const [videoLibraryOpen, setVideoLibraryOpen] = useState<boolean>(false);

  // POS Queue & Client Hydration
  const [dispatchQueue, setDispatchQueue] = useState<DispatchOrder[]>([]);
  const [isClient, setIsClient] = useState<boolean>(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (search.mode === "widescreen") setViewMode("widescreen");
    else if (search.mode === "tv") setViewMode("tv");
    else if (search.mode === "pos") setViewMode("pos");
    else if (search.mode === "client") setViewMode("client");
    else if (search.mode === "catalog") setViewMode("catalog");
  }, [search.mode]);

  const fetchCatalogData = useCallback(async (forceRefresh = false) => {
    try {
      if (forceRefresh) setIsRefreshing(true);
      const mod = await import("@/lib/lobby.functions");
      const res = forceRefresh ? await mod.refreshLobbyCatalog() : await mod.getLobbyProducts();
      if (res?.products?.length) {
        setProducts(res.products);
        setDataSource(res.source);
      }
      if (res?.media) {
        setMediaItems(res.media);
      }
    } catch (err) {
      console.error("Failed to load מילון_לוגיסט:", err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  // Always hydrate fresh data on client mount
  useEffect(() => {
    fetchCatalogData(false);
  }, [fetchCatalogData]);

  // Preload commercial videos
  useEffect(() => {
    const enabledVideos = videos.filter((v) => v.enabled);
    if (enabledVideos.length > 0) {
      const nextVid = enabledVideos[commercialIndex % enabledVideos.length];
      if (nextVid?.videoSrc) preloadVideo(nextVid.videoSrc);
    }
  }, [videos, commercialIndex]);

  // Sync POS queue
  useEffect(() => {
    const updateQueue = () => setDispatchQueue(readDispatchQueue());
    updateQueue();
    const interval = setInterval(updateQueue, 3000);
    return () => clearInterval(interval);
  }, []);

  const currentProduct: Product | undefined = useMemo(() => {
    if (!products.length) return undefined;
    return products[currentIndex] ?? products[0];
  }, [products, currentIndex]);

  const slideDurationSec = currentProduct?.displayDuration || 25;

  // TV Rotation Timer
  useEffect(() => {
    if (
      isPaused ||
      isCommercialActive ||
      (viewMode !== "tv" && viewMode !== "widescreen") ||
      !products.length
    ) {
      return;
    }

    const intervalMs = 100;
    const stepIncrement = (intervalMs / (slideDurationSec * 1000)) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setConsecutiveProductCount((oldCount) => {
            const nextCount = oldCount + 1;
            const threshold = videoSettings.videoIntervalSlides || 3;
            if (videoSettings.enableVideoInterludes && nextCount >= threshold) {
              const enabledVideos = videos.filter((v) => v.enabled);
              if (enabledVideos.length > 0) {
                const selectedVid = enabledVideos[commercialIndex % enabledVideos.length]!;
                setActiveCommercialVideo(selectedVid);
                setIsCommercialActive(true);
                setCommercialIndex((idx) => idx + 1);
                return 0;
              }
            }
            return nextCount;
          });
          setCurrentIndex((idx) => (idx + 1) % products.length);
          return 0;
        }
        return prev + stepIncrement;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [
    isPaused,
    isCommercialActive,
    slideDurationSec,
    products.length,
    viewMode,
    videoSettings.enableVideoInterludes,
    videoSettings.videoIntervalSlides,
    videos,
    commercialIndex,
  ]);

  const handleCommercialFinished = useCallback(() => {
    setIsCommercialActive(false);
    setActiveCommercialVideo(null);
    setProgress(0);
  }, []);

  const handleManualTriggerCommercial = useCallback(() => {
    const enabledVideos = videos.filter((v) => v.enabled);
    if (enabledVideos.length > 0) {
      const selectedVid = enabledVideos[commercialIndex % enabledVideos.length]!;
      setActiveCommercialVideo(selectedVid);
      setIsCommercialActive(true);
      setCommercialIndex((i) => i + 1);
      setConsecutiveProductCount(0);
    }
  }, [videos, commercialIndex]);

  // Catalog category counts
  const categoryList = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of products) {
      const cat = (p.category || "כללי").trim();
      counts.set(cat, (counts.get(cat) || 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count }));
  }, [products]);

  // Filtered Catalog Products (Slang + Arabic Triggers + Category + Branch)
  const filteredProducts = useMemo(() => {
    const expanded = expandSearchQuery(searchQuery);
    const tokens = expanded.split(/\s+/).filter(Boolean);

    return products.filter((p) => {
      if (warehouseFilter !== "all" && p.branchType !== warehouseFilter) {
        return false;
      }
      if (selectedCategory !== "הכל" && p.category !== selectedCategory) {
        return false;
      }
      if (tokens.length === 0) return true;

      const haystack =
        `${p.sku} ${p.name} ${p.category} ${p.slangKeywords || ""} ${p.techSpec || ""}`.toLowerCase();
      return tokens.every((tok) => haystack.includes(tok));
    });
  }, [products, searchQuery, selectedCategory, warehouseFilter]);

  // Reset visible count on filter change
  useEffect(() => {
    setVisibleCount(PAGE_BATCH_SIZE);
  }, [searchQuery, selectedCategory, warehouseFilter]);

  const visibleProducts = useMemo(
    () => filteredProducts.slice(0, visibleCount),
    [filteredProducts, visibleCount],
  );

  const handleAddProduct = (p: Product) => {
    addItemToQrCart(
      {
        sku: p.sku,
        name: p.name,
        unitLabel: p.unitLabel || "יח׳",
        warehouse: p.preferredWarehouse || undefined,
        deposit: p.deposit || undefined,
        weightKg: p.unitWeightKg,
        image: p.image,
      },
      1,
    );
    setAddedSkuToast(p.sku);
    toast.success(`נוסף להזמנה: ${p.name}`, {
      description: `מק״ט ${p.sku}`,
    });
    setTimeout(() => setAddedSkuToast((curr) => (curr === p.sku ? null : curr)), 1800);
  };

  // Redirect ?sku=XYZ directly to /product/$sku QR signage page
  if (directSku) {
    return <Navigate to="/product/$sku" params={{ sku: directSku }} replace />;
  }

  // Widescreen Fullscreen Signage
  if (viewMode === "widescreen") {
    return (
      <>
        {isCommercialActive && activeCommercialVideo && (
          <FullScreenVideoPlayer
            video={activeCommercialVideo}
            settings={videoSettings}
            onFinished={handleCommercialFinished}
            onClose={handleCommercialFinished}
          />
        )}
        <VideoLibraryDrawer
          isOpen={videoLibraryOpen}
          onClose={() => setVideoLibraryOpen(false)}
          videos={videos}
          settings={videoSettings}
          onUpdateVideos={(v) => {
            setVideos(v);
            saveStoredVideos(v);
          }}
          onUpdateSettings={(s) => {
            setVideoSettings(s);
            saveStoredVideoSettings(s);
          }}
          onPlayVideoNow={(vid) => {
            setActiveCommercialVideo(vid);
            setIsCommercialActive(true);
            setIsPaused(true);
          }}
        />
        <LobbyTvView
          mode="widescreen"
          products={products}
          currentIndex={currentIndex}
          isLoading={isLoading}
          isPaused={isPaused}
          progress={progress}
          selectedScreen={selectedScreen}
          isClient={isClient}
          consecutiveProductCount={consecutiveProductCount}
          videoSettings={videoSettings}
          onTogglePause={() => setIsPaused((p) => !p)}
          onPrev={() => {
            setCurrentIndex((i) => (i - 1 + products.length) % Math.max(1, products.length));
            setProgress(0);
          }}
          onNext={() => {
            setCurrentIndex((i) => (i + 1) % Math.max(1, products.length));
            setProgress(0);
          }}
          onSelectProduct={(idx) => {
            setCurrentIndex(idx);
            setProgress(0);
          }}
          onExitWidescreen={() => setViewMode("tv")}
          onOpenWidescreen={() => setViewMode("widescreen")}
          onOpenVideoLibrary={() => setVideoLibraryOpen(true)}
          onManualTriggerCommercial={handleManualTriggerCommercial}
        />
      </>
    );
  }

  const firstSampleSku = currentProduct?.sku || products[0]?.sku || "10001";

  return (
    <div dir="rtl" className="min-h-screen bg-[#f8fafc] text-[#0f172a] flex flex-col pb-24">
      {isCommercialActive && activeCommercialVideo && (
        <FullScreenVideoPlayer
          video={activeCommercialVideo}
          settings={videoSettings}
          onFinished={handleCommercialFinished}
          onClose={handleCommercialFinished}
        />
      )}

      <VideoLibraryDrawer
        isOpen={videoLibraryOpen}
        onClose={() => setVideoLibraryOpen(false)}
        videos={videos}
        settings={videoSettings}
        onUpdateVideos={(v) => {
          setVideos(v);
          saveStoredVideos(v);
        }}
        onUpdateSettings={(s) => {
          setVideoSettings(s);
          saveStoredVideoSettings(s);
        }}
        onPlayVideoNow={(vid) => {
          setActiveCommercialVideo(vid);
          setIsCommercialActive(true);
          setIsPaused(true);
        }}
      />

      {/* Top Navigation Bar (Clean Slate-900 Header with Saban Amber Badge) */}
      <header className="sticky top-0 z-30 bg-[#0f172a] text-white border-b border-slate-800 px-4 py-3">
        <div className="mx-auto max-w-7xl flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <span className="inline-flex items-center justify-center rounded-lg bg-[#f59e0b] text-[#0f172a] font-black text-xs px-2.5 py-1">
              סבן
            </span>
            <span className="text-sm sm:text-base font-bold tracking-tight text-white">
              ח. סבן חומרי בניין
            </span>
          </div>

          {/* Mode Toggle Tabs */}
          <nav className="flex items-center gap-1.5 overflow-x-auto py-0.5">
            <button
              type="button"
              onClick={() => setViewMode("catalog")}
              className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                viewMode === "catalog"
                  ? "bg-[#059669] text-white"
                  : "bg-slate-800/80 text-slate-300 hover:text-white"
              }`}
            >
              <Package className="size-3.5" />
              <span>קטלוג מלא ({products.length.toLocaleString()})</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode("tv")}
              className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                viewMode === "tv"
                  ? "bg-[#f59e0b] text-[#0f172a]"
                  : "bg-slate-800/80 text-slate-300 hover:text-white"
              }`}
            >
              <Tv className="size-3.5" />
              <span>מסך שילוט לובי</span>
            </button>

            <Link
              to="/product/$sku"
              params={{ sku: firstSampleSku }}
              className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-800/80 text-slate-300 hover:text-white flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            >
              <QrCode className="size-3.5" />
              <span>תצוגת שילוט מוצר (QR)</span>
            </Link>

            <button
              type="button"
              onClick={() => setViewMode("pos")}
              className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                viewMode === "pos"
                  ? "bg-white text-[#0f172a]"
                  : "bg-slate-800/80 text-slate-300 hover:text-white"
              }`}
            >
              <Store className="size-3.5" />
              <span>דלפק ({dispatchQueue.length})</span>
            </button>
          </nav>

          {/* Actions: Refresh, Admin Gear, PWA */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => fetchCatalogData(true)}
              disabled={isRefreshing}
              className="size-10 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              title="רענן קטלוג ממילון_לוגיסט"
              aria-label="רענן קטלוג"
            >
              <RefreshCw
                className={`size-4 ${isRefreshing ? "animate-spin text-[#f59e0b]" : ""}`}
              />
            </button>

            <button
              type="button"
              onClick={() => setAdminOpen(true)}
              className="size-10 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              title="ניהול מדיה מהיר (אדמין)"
              aria-label="ניהול מדיה מהיר"
            >
              <Settings className="size-4" />
            </button>

            <PWAInstallButton />
          </div>
        </div>

        {viewMode === "tv" && (
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-[#f59e0b] transition-all duration-100 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </header>

      {/* MODE 1: FAST CONTRACTOR & CUSTOMER PRODUCT CATALOG */}
      {viewMode === "catalog" && (
        <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-5 space-y-6">
          {/* Dynamic Top Hero & Branch Banners from מאגר_מדיה */}
          <MediaHeroCarousel
            mediaItems={mediaItems}
            activeWarehouseFilter={warehouseFilter}
            onSelectWarehouseFilter={setWarehouseFilter}
            onQuickSearchTerm={(term) => setSearchQuery(term)}
          />

          {/* Search & Filter Toolbar */}
          <section className="rounded-3xl bg-white border border-slate-200 p-4 sm:p-5 space-y-4">
            <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
              {/* Smart Slang + Arabic Search Input */}
              <div className="relative flex-1">
                <Search className="size-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="חיפוש חכם לפי שם, מק״ט, כינוי בשטח או ערבית (למשל: סיקה, מלט, اسمنت, رمل, جبس)..."
                  className="w-full h-12 pr-10 pl-10 rounded-2xl border border-slate-200 bg-[#f8fafc] text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#059669]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 size-8 rounded-lg text-slate-400 hover:text-slate-700 flex items-center justify-center cursor-pointer"
                    aria-label="נקה חיפוש"
                  >
                    <X className="size-4" />
                  </button>
                )}
              </div>

              {/* Warehouse Segmented Filter */}
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-2xl shrink-0">
                {(
                  [
                    { id: "all", label: "כל הסניפים" },
                    { id: "harash", label: "החרש 10 (מחסן 4)" },
                    { id: "hatalmid", label: "התלמיד 6 (מחסן 1)" },
                  ] as const
                ).map((wh) => (
                  <button
                    key={wh.id}
                    type="button"
                    onClick={() => setWarehouseFilter(wh.id)}
                    className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                      warehouseFilter === wh.id
                        ? "bg-white text-[#0f172a] shadow-xs"
                        : "text-slate-600 hover:text-[#0f172a]"
                    }`}
                  >
                    {wh.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Horizontal Category Filter Bar */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setSelectedCategory("הכל")}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === "הכל"
                    ? "bg-[#0f172a] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                הכל ({products.length.toLocaleString()})
              </button>
              {categoryList.map((cat) => (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => setSelectedCategory(cat.name)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedCategory === cat.name
                      ? "bg-[#0f172a] text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {cat.name} ({cat.count})
                </button>
              ))}
            </div>

            {/* Results summary line (unboxed metadata) */}
            <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-100">
              <span className="tabular-nums">
                מציג{" "}
                <strong className="text-slate-900">
                  {visibleProducts.length.toLocaleString()}
                </strong>{" "}
                מתוך{" "}
                <strong className="text-slate-900">
                  {filteredProducts.length.toLocaleString()}
                </strong>{" "}
                מוצרים תואמים
                {dataSource === "sheets_gviz" || dataSource === "apps_script"
                  ? " · מסונכרן למילון לוגיסט"
                  : ""}
              </span>
              {(searchQuery || selectedCategory !== "הכל" || warehouseFilter !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("הכל");
                    setWarehouseFilter("all");
                  }}
                  className="text-xs font-bold text-[#059669] hover:underline cursor-pointer"
                >
                  אפס סינון
                </button>
              )}
            </div>
          </section>

          {/* Loading Skeleton */}
          {isLoading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="rounded-3xl bg-white border border-slate-200 p-4 space-y-3 animate-pulse"
                >
                  <div className="aspect-[4/3] rounded-2xl bg-slate-100" />
                  <div className="h-4 bg-slate-100 rounded w-3/4" />
                  <div className="h-3 bg-slate-100 rounded w-1/2" />
                </div>
              ))}
            </div>
          )}

          {/* Empty Search State */}
          {!isLoading && filteredProducts.length === 0 && (
            <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center space-y-3">
              <Package className="size-12 text-slate-300 mx-auto" />
              <h3 className="text-base font-bold text-slate-900">לא נמצאו מוצרים תואמים</h3>
              <p className="text-sm text-slate-500">
                נסה לחפש מילה אחרת, מספר מק״ט, או להסיר את סינון המחסן.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("הכל");
                  setWarehouseFilter("all");
                }}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0f172a] text-white text-xs font-bold cursor-pointer"
              >
                הצג את כל {products.length.toLocaleString()} המוצרים
              </button>
            </div>
          )}

          {/* Product Grid */}
          {!isLoading && visibleProducts.length > 0 && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {visibleProducts.map((product) => {
                  const hasAdded = addedSkuToast === product.sku;
                  const isImgFailed = Boolean(failedImages[product.sku]);
                  const hasDeposit =
                    product.deposit &&
                    product.deposit !== "ללא" &&
                    (product.deposit.includes("60060") || product.deposit.includes("60002"));

                  return (
                    <article
                      key={product.sku}
                      className="rounded-3xl bg-white border border-slate-200 overflow-hidden flex flex-col justify-between hover:border-slate-300 transition-colors"
                    >
                      {/* Clickable Image -> QR Shelf Signage Page */}
                      <div>
                        <Link
                          to="/product/$sku"
                          params={{ sku: product.sku }}
                          className="relative block aspect-[4/3] bg-white border-b border-slate-100 p-4 flex items-center justify-center group"
                        >
                          {product.image && !isImgFailed ? (
                            <img
                              src={product.image}
                              alt={product.name}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setFailedImages((prev) => ({ ...prev, [product.sku]: true }))
                              }
                              className="max-h-full max-w-full object-contain group-hover:scale-[1.03] transition-transform duration-200"
                            />
                          ) : (
                            <div className="flex flex-col items-center justify-center text-slate-300 space-y-1">
                              <Package className="size-12 stroke-1" />
                              <span className="text-[11px] font-mono text-slate-400">
                                מק״ט {product.sku}
                              </span>
                            </div>
                          )}
                        </Link>

                        <div className="p-4 space-y-2">
                          {/* Unboxed Metadata Line */}
                          <div className="flex items-center gap-1.5 text-xs text-slate-500 flex-wrap">
                            <span className="font-mono font-semibold text-slate-700 tabular-nums">
                              מק״ט {product.sku}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="truncate max-w-[140px]">{product.category}</span>
                          </div>

                          <Link
                            to="/product/$sku"
                            params={{ sku: product.sku }}
                            className="block text-base font-bold text-[#0f172a] hover:text-[#059669] transition-colors leading-snug line-clamp-2"
                          >
                            {product.name}
                          </Link>

                          {product.slangKeywords && (
                            <p className="text-xs text-slate-500 line-clamp-1">
                              {product.slangKeywords}
                            </p>
                          )}

                          <div className="pt-1 flex items-center justify-between text-xs text-slate-600 gap-2">
                            <span className="tabular-nums font-medium">
                              {product.unitLabel}
                              {product.unitWeightKg ? ` · ${product.unitWeightKg} ק״ג` : ""}
                            </span>
                            <span className="flex items-center gap-1 text-[11px] text-slate-500 truncate">
                              <MapPin className="size-3 shrink-0 text-amber-500" />
                              <span>
                                {product.branchType === "hatalmid" ? "התלמיד 6" : "החרש 10"}
                              </span>
                            </span>
                          </div>

                          {hasDeposit && (
                            <p className="text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200/80 rounded-lg px-2.5 py-1">
                              <Layers className="size-3 inline ml-1" />
                              {product.deposit}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Card Footer Actions (Price-Free) */}
                      <div className="p-4 pt-0 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleAddProduct(product)}
                          className="flex-1 min-h-[44px] rounded-xl bg-[#059669] hover:bg-emerald-700 text-white text-xs font-bold px-3 py-2 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          {hasAdded ? (
                            <>
                              <CheckCircle2 className="size-4" />
                              <span>נוסף להזמנה</span>
                            </>
                          ) : (
                            <>
                              <Plus className="size-4" />
                              <span>הוסף להזמנה</span>
                            </>
                          )}
                        </button>

                        <Link
                          to="/product/$sku"
                          params={{ sku: product.sku }}
                          className="min-h-[44px] px-3 rounded-xl border border-slate-200 bg-[#f8fafc] hover:bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center gap-1 shrink-0"
                          title="פתח תצוגת שילוט מדף (QR)"
                        >
                          <QrCode className="size-3.5" />
                          <span>מפרט</span>
                          <ExternalLink className="size-3 opacity-60" />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Load More Button for remaining products out of 2,180 */}
              {visibleProducts.length < filteredProducts.length && (
                <div className="flex flex-col items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + PAGE_BATCH_SIZE)}
                    className="min-h-[48px] px-8 py-3 rounded-2xl bg-[#0f172a] hover:bg-slate-800 text-white text-sm font-bold transition-colors cursor-pointer tabular-nums"
                  >
                    טען עוד מוצרים ({filteredProducts.length - visibleProducts.length} נוספים)
                  </button>
                </div>
              )}
            </>
          )}

          <footer className="pt-4 pb-2 text-center text-xs text-slate-500">
            ח. סבן (1994) בע״מ • סניף החרש 10: 09-7402575 • סניף התלמיד 6: 09-7602010
          </footer>
        </main>
      )}

      {/* MODE 2: LOBBY TV SIGNAGE (All 2,180+ products) */}
      {viewMode === "tv" && (
        <LobbyTvView
          mode="tv"
          products={products}
          currentIndex={currentIndex}
          isLoading={isLoading}
          isPaused={isPaused}
          progress={progress}
          selectedScreen={selectedScreen}
          isClient={isClient}
          consecutiveProductCount={consecutiveProductCount}
          videoSettings={videoSettings}
          onTogglePause={() => setIsPaused((p) => !p)}
          onPrev={() => {
            setCurrentIndex((i) => (i - 1 + products.length) % Math.max(1, products.length));
            setProgress(0);
          }}
          onNext={() => {
            setCurrentIndex((i) => (i + 1) % Math.max(1, products.length));
            setProgress(0);
          }}
          onSelectProduct={(idx) => {
            setCurrentIndex(idx);
            setProgress(0);
          }}
          onExitWidescreen={() => setViewMode("tv")}
          onOpenWidescreen={() => setViewMode("widescreen")}
          onOpenVideoLibrary={() => setVideoLibraryOpen(true)}
          onManualTriggerCommercial={handleManualTriggerCommercial}
        />
      )}

      {/* MODE 3: COUNTER POS */}
      {viewMode === "pos" && (
        <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a] flex items-center gap-2">
                <Store className="size-6 text-[#f59e0b]" />
                <span>עמדת דלפק מכירות — תור הזמנות</span>
              </h2>
              <p className="text-sm text-slate-500 mt-0.5">
                הזמנות שהתקבלו מסריקות QR והכנה לליקוט
              </p>
            </div>

            <Button
              variant="outline"
              onClick={() => {
                clearDispatchQueue();
                setDispatchQueue([]);
                toast.info("תור ההזמנות אופס בהצלחה");
              }}
              disabled={dispatchQueue.length === 0}
              className="rounded-xl text-xs flex items-center gap-1.5 h-10"
            >
              <Trash2 className="size-3.5" />
              <span>נקה תור הזמנות</span>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {dispatchQueue.map((order) =>
              order.tintDetails ? (
                <div key={order.id} className="col-span-1 md:col-span-2 lg:col-span-2">
                  <PaintTintOrderCard order={order.tintDetails} />
                </div>
              ) : (
                <div
                  key={order.id}
                  className="rounded-3xl border border-slate-200 bg-white p-5 space-y-3"
                >
                  <div>
                    <span className="text-xs font-mono text-slate-500">{order.id}</span>
                    <h4 className="font-bold text-base text-[#0f172a]">{order.productName}</h4>
                    <span className="text-xs font-mono text-[#059669]">מק״ט: {order.sku}</span>
                  </div>
                  <div className="rounded-2xl bg-[#f8fafc] p-3 text-sm space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-500">כמות:</span>
                      <span className="font-bold tabular-nums">
                        {order.quantity} {order.unitLabel}
                      </span>
                    </div>
                  </div>
                  <a
                    href={whatsappLink(
                      `שלום, לגבי פנייתך לדלפק סבן על ${order.productName} (כמות: ${order.quantity}).`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full h-10 rounded-xl bg-[#059669] text-white text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    <Smartphone className="size-3.5" />
                    <span>שוחח בוואטסאפ</span>
                  </a>
                </div>
              ),
            )}
          </div>
        </main>
      )}

      {/* MODE 4: CLIENT APP */}
      {viewMode === "client" && (
        <div className="relative z-30 min-h-screen">
          <ClientAppView />
        </div>
      )}

      {/* Persistent Floating Bottom QR Order Drawer */}
      {(viewMode === "catalog" || viewMode === "tv") && (
        <QrOrderDrawer
          mediaItems={mediaItems}
          onStartNewScan={() => {
            setSearchQuery("");
            setSelectedCategory("הכל");
            setWarehouseFilter("all");
            setViewMode("catalog");
          }}
        />
      )}

      {/* Noa Assistant Widget in TV/POS modes */}
      {(viewMode === "tv" || viewMode === "pos") && (
        <NoaChat product={currentProduct} screenId={selectedScreen} />
      )}

      {/* Quick Media Admin Modal */}
      <QuickMediaAdminModal
        isOpen={adminOpen}
        onClose={() => setAdminOpen(false)}
        defaultSku={viewMode === "tv" ? currentProduct?.sku : ""}
        onSynced={() => fetchCatalogData(true)}
      />
    </div>
  );
}
