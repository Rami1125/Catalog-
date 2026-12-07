import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowUp,
  Award,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Eye,
  Film,
  MonitorPlay,
  Play,
  Plus,
  RotateCcw,
  Save,
  Search,
  Sliders,
  Sparkles,
  Tag,
  Trash2,
  Upload,
  Video,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { BroadcastMonitorPreview } from "@/components/signage-studio/BroadcastMonitorPreview";
import { ProductOfMonthBuilder } from "@/components/signage-studio/ProductOfMonthBuilder";
import { PromoCardBuilder } from "@/components/signage-studio/PromoCardBuilder";
import { getLobbyProducts } from "@/lib/lobby.functions";
import { normalizeVideoUrl } from "@/lib/media-repo";
import {
  buildSignagePlaylist,
  DEFAULT_SIGNAGE_STUDIO_CONFIG,
  ENTER_TRANSITION_OPTIONS,
  EXIT_TRANSITION_OPTIONS,
  getStoredSignageStudioConfig,
  mergeSignageStudioConfig,
  saveStoredSignageStudioConfig,
  type SignagePromoCard,
  type SignageStudioConfig,
} from "@/lib/signageConfig";
import { normalizeSku, type Product } from "@/lib/sku";
import { DEFAULT_LOBBY_VIDEOS } from "@/lib/videoLibrary";
import type { LobbyVideoItem } from "@/types/video";

type StudioTab = "timing" | "videos" | "potm" | "promo" | "productVideos";

export const Route = createFileRoute("/monitorsanywhere/admin")({
  head: () => ({
    meta: [
      { title: "סטודיו ניהול שילוט MonitorsAnywhere | ח. סבן 1994" },
      {
        name: "description",
        content:
          "ממשק ניהול מאחורי הקלעים למסכי השילוט של ח. סבן — שליטה בזמני הצגה, אפקטי עלייה ועזיבה, מאגר סרטוני MP4, מוצר החודש וכרטיסי מבצע.",
      },
    ],
  }),
  loader: async () => {
    try {
      const res = await getLobbyProducts();
      return {
        products: res.products,
      };
    } catch {
      return {
        products: [] as Product[],
      };
    }
  },
  component: MonitorsAnywhereAdminStudioPage,
});

function MonitorsAnywhereAdminStudioPage() {
  const loaderData = Route.useLoaderData();
  const [products, setProducts] = useState<Product[]>(loaderData?.products || []);
  const [config, setConfig] = useState<SignageStudioConfig>(DEFAULT_SIGNAGE_STUDIO_CONFIG);
  const [activeTab, setActiveTab] = useState<StudioTab>("timing");
  const [isSaving, setIsSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [lastSavedLabel, setLastSavedLabel] = useState<string>("");
  const [copiedLink, setCopiedLink] = useState(false);

  // Preview Monitor State
  const [previewMode, setPreviewMode] = useState<"slide" | "potm" | "promo" | "video">("slide");
  const [previewProductSku, setPreviewProductSku] = useState<string>("");
  const [previewPromoId, setPreviewPromoId] = useState<string>("");
  const [previewVideoId, setPreviewVideoId] = useState<string>("");
  const [transitionTestCounter, setTransitionTestCounter] = useState<number>(0);

  // Local MP4 Upload / Add Form State
  const [newVideoTitle, setNewVideoTitle] = useState("");
  const [newVideoSubtitle, setNewVideoSubtitle] = useState("");
  const [newVideoUrl, setNewVideoUrl] = useState("");
  const [newVideoDuration, setNewVideoDuration] = useState(12);
  const [newVideoCategory, setNewVideoCategory] =
    useState<LobbyVideoItem["category"]>("תדמית ומיתוג");

  // Product videoUrl Mapper State
  const [videoMapperSearch, setVideoMapperSearch] = useState("");
  const [videoMapperFilter, setVideoMapperFilter] = useState<"all" | "with_video" | "no_video">(
    "all",
  );
  const [customSkuVideoInput, setCustomSkuVideoInput] = useState<Record<string, string>>({});

  useEffect(() => {
    const local = getStoredSignageStudioConfig();
    setConfig(local);

    void (async () => {
      try {
        const res = await fetch("/api/signage-config");
        if (!res.ok) return;
        const data = (await res.json()) as {
          success?: boolean;
          config?: Partial<SignageStudioConfig>;
        };
        if (data.success && data.config) {
          const merged = mergeSignageStudioConfig(data.config);
          setConfig(merged);
          saveStoredSignageStudioConfig(merged);
        }
      } catch {
        // Keep local config if network unavailable
      }
    })();

    if (!loaderData?.products?.length) {
      void getLobbyProducts()
        .then((res) => {
          if (res?.products?.length) setProducts(res.products);
        })
        .catch(() => {});
    }
  }, [loaderData?.products?.length]);

  const persistConfig = useCallback(async (nextConfig: SignageStudioConfig, showToast = true) => {
    setIsSaving(true);
    const savedLocal = saveStoredSignageStudioConfig(nextConfig);
    setConfig(savedLocal);
    try {
      const res = await fetch("/api/signage-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ config: savedLocal }),
      });
      if (res.ok) {
        const data = (await res.json()) as { config?: SignageStudioConfig };
        if (data.config) {
          const synced = mergeSignageStudioConfig(data.config);
          saveStoredSignageStudioConfig(synced);
          setConfig(synced);
        }
      }
      setHasUnsavedChanges(false);
      setLastSavedLabel(new Date().toLocaleTimeString("he-IL"));
      if (showToast) {
        toast.success("הגדרות השילוט נשמרו ושודרו למסכי MonitorsAnywhere");
      }
    } catch {
      setHasUnsavedChanges(false);
      setLastSavedLabel(new Date().toLocaleTimeString("he-IL"));
      if (showToast) {
        toast.success("נשמר מקומית ושודר למסך הפעיל");
      }
    } finally {
      setIsSaving(false);
    }
  }, []);

  const updateConfig = useCallback(
    (updater: (prev: SignageStudioConfig) => SignageStudioConfig) => {
      setConfig((prev) => {
        const next = updater(prev);
        saveStoredSignageStudioConfig(next);
        setHasUnsavedChanges(true);
        return next;
      });
    },
    [],
  );

  // Build live assembled playlist to derive authentic preview slides
  const livePlaylist = useMemo(() => buildSignagePlaylist(products, config), [products, config]);

  const previewProduct = useMemo(() => {
    if (previewMode === "potm") {
      return (
        livePlaylist.find((p) => p.signageCardType === "product_of_month") ||
        products.find((p) => normalizeSku(p.sku) === normalizeSku(config.productOfTheMonth.sku))
      );
    }
    if (previewMode === "promo") {
      if (previewPromoId) {
        const targetCard = config.promoCards.find((c) => c.id === previewPromoId);
        if (targetCard) {
          const match = livePlaylist.find(
            (p) => p.signageCardType === "promo" && p.name.trim() === targetCard.title.trim(),
          );
          if (match) return match;
        }
      }
      return livePlaylist.find((p) => p.signageCardType === "promo");
    }
    if (previewProductSku) {
      return livePlaylist.find((p) => normalizeSku(p.sku) === normalizeSku(previewProductSku));
    }
    return livePlaylist.find((p) => Boolean(p.videoUrl)) || livePlaylist[0] || products[0];
  }, [
    previewMode,
    previewPromoId,
    previewProductSku,
    livePlaylist,
    products,
    config.productOfTheMonth.sku,
    config.promoCards,
  ]);

  const previewVideo = useMemo(() => {
    if (previewVideoId) {
      return config.videos.find((v) => v.id === previewVideoId);
    }
    return config.videos.find((v) => v.enabled) || config.videos[0];
  }, [config.videos, previewVideoId]);

  const productsWithVideoCount = useMemo(
    () =>
      products.filter((p) =>
        Boolean(config.productVideoOverrides[normalizeSku(p.sku)] || p.videoUrl),
      ).length,
    [products, config.productVideoOverrides],
  );

  const filteredMapperProducts = useMemo(() => {
    const q = videoMapperSearch.trim().toLowerCase();
    return products
      .filter((p) => {
        const hasVid = Boolean(config.productVideoOverrides[normalizeSku(p.sku)] || p.videoUrl);
        if (videoMapperFilter === "with_video" && !hasVid) return false;
        if (videoMapperFilter === "no_video" && hasVid) return false;
        if (!q) return true;
        return (
          p.sku.toLowerCase().includes(q) ||
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
        );
      })
      .slice(0, 36);
  }, [products, videoMapperSearch, videoMapperFilter, config.productVideoOverrides]);

  const handleAddLocalVideoUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = normalizeVideoUrl(newVideoUrl);
    if (!cleaned) {
      toast.error("נא להזין נתיב או קישור תקין לקובץ MP4");
      return;
    }
    const item: LobbyVideoItem = {
      id: `studio-vid-${Date.now()}`,
      title: newVideoTitle.trim() || "סרטון שילוט חדש",
      subtitle: newVideoSubtitle.trim() || "סרטון MP4 ממאגר השילוט של ח. סבן",
      category: newVideoCategory,
      videoSrc: cleaned,
      posterSrc: "/saban-builders.jpg",
      durationSec: Math.max(5, Math.min(60, newVideoDuration || 12)),
      branch: "סניף החרש 10 & התלמיד 6",
      enabled: true,
      isCustomUpload: true,
      sourceType: cleaned.includes("drive.google.com") ? "drive" : "local",
      fallbackSrc: "/videos/saban-builders.mp4",
      addedAt: new Date().toISOString(),
    };
    updateConfig((prev) => ({ ...prev, videos: [item, ...prev.videos] }));
    setNewVideoTitle("");
    setNewVideoSubtitle("");
    setNewVideoUrl("");
    toast.success(`הסרטון "${item.title}" נוסף למאגר`);
  };

  const handleUploadVideoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("video/")) {
      toast.error("יש לבחור קובץ וידאו בפורמט MP4 או WebM");
      return;
    }
    const blobUrl = URL.createObjectURL(file);
    const title = newVideoTitle.trim() || file.name.replace(/\.[^/.]+$/, "");
    const item: LobbyVideoItem = {
      id: `upload-vid-${Date.now()}`,
      title,
      subtitle: `קובץ מקומי (${Math.max(1, Math.round(file.size / 1024 / 1024))}MB)`,
      category: newVideoCategory,
      videoSrc: blobUrl,
      posterSrc: "/saban-builders.jpg",
      durationSec: Math.max(5, Math.min(60, newVideoDuration || 12)),
      branch: "כל הסניפים",
      enabled: true,
      isCustomUpload: true,
      sourceType: "local",
      fallbackSrc: "/videos/saban-builders.mp4",
      addedAt: new Date().toISOString(),
    };
    updateConfig((prev) => ({ ...prev, videos: [item, ...prev.videos] }));
    setNewVideoTitle("");
    toast.success(`הקובץ "${title}" נטען ומוכן לשידור`);
  };

  const moveVideo = (idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= config.videos.length) return;
    updateConfig((prev) => {
      const copy = [...prev.videos];
      const [moved] = copy.splice(idx, 1);
      if (moved) copy.splice(targetIdx, 0, moved);
      return { ...prev, videos: copy };
    });
  };

  const handleSetProductVideoOverride = (sku: string, url: string) => {
    const normSku = normalizeSku(sku);
    const cleanUrl = url.trim() ? normalizeVideoUrl(url) : "";
    updateConfig((prev) => {
      const nextMap = { ...prev.productVideoOverrides };
      if (!cleanUrl) {
        delete nextMap[normSku];
      } else {
        nextMap[normSku] = cleanUrl;
      }
      return { ...prev, productVideoOverrides: nextMap };
    });
  };

  const handlePreviewPromoCard = (card: SignagePromoCard) => {
    setPreviewPromoId(card.id);
    setPreviewMode("promo");
    setTransitionTestCounter((c) => c + 1);
  };

  const magicSignageUrl = "https://catalog-seven-rho.vercel.app/monitorsanywhere";

  return (
    <div dir="rtl" className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans">
      {/* Top Bar Contract: Brand / Nav Links / Primary CTA */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-6 py-3.5">
        <div className="mx-auto max-w-[1440px] flex items-center justify-between gap-8">
          <div className="flex items-center gap-3 whitespace-nowrap shrink-0">
            <Link
              to="/"
              className="text-base font-black tracking-tight text-slate-900 hover:text-amber-600 transition-colors"
            >
              ח. סבן · סטודיו MonitorsAnywhere
            </Link>
          </div>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-600">
            {(
              [
                { id: "timing", label: "תזמון ומעברים" },
                { id: "videos", label: "מאגר סרטוני MP4" },
                { id: "potm", label: "מוצר החודש" },
                { id: "promo", label: "כרטיס מבצע" },
                { id: "productVideos", label: "וידאו בשקופית" },
              ] as const
            ).map((navItem) => (
              <button
                key={navItem.id}
                type="button"
                onClick={() => setActiveTab(navItem.id)}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === navItem.id
                    ? "border-amber-500 text-slate-950 font-bold"
                    : "border-transparent hover:text-slate-900"
                }`}
              >
                {navItem.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => void persistConfig(config, true)}
              disabled={isSaving}
              className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                hasUnsavedChanges
                  ? "bg-amber-500 hover:bg-amber-600 text-slate-950"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200"
              }`}
            >
              <Save className="size-3.5" />
              <span>{isSaving ? "שומר..." : hasUnsavedChanges ? "שמור ושדר למסך" : "נשמר"}</span>
            </button>

            <a
              href="/monitorsanywhere"
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 rounded-lg text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <MonitorPlay className="size-3.5 text-amber-400" />
              <span>פתח מסך שידור 24/7</span>
              <ExternalLink className="size-3 opacity-70" />
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 sm:px-6 py-6 space-y-6">
        {/* Clean Editorial Header & Quick Link Strip */}
        <div className="flex items-end justify-between gap-4 flex-wrap border-b border-slate-200 pb-5">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500">
              ח. סבן חומרי בניין (1994) בע״מ · ניהול מאחורי הקלעים למסכי סניפים
              {lastSavedLabel ? ` · עודכן ${lastSavedLabel}` : ""}
            </p>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
              מרכז שליטה ועיצוב שקופיות MonitorsAnywhere
            </h1>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600">
              <span className="font-mono text-slate-800 select-all" dir="ltr">
                {magicSignageUrl}
              </span>
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard?.writeText(magicSignageUrl);
                  setCopiedLink(true);
                  setTimeout(() => setCopiedLink(false), 2000);
                }}
                className="text-amber-700 hover:text-amber-900 font-bold flex items-center gap-1 cursor-pointer"
              >
                {copiedLink ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                <span>{copiedLink ? "הועתק" : "העתק"}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile / Tablet Section Switcher */}
        <div className="flex lg:hidden items-center gap-1.5 p-1 bg-slate-200/70 rounded-xl overflow-x-auto">
          {(
            [
              { id: "timing", label: "תזמון ומעברים" },
              { id: "videos", label: "מאגר MP4" },
              { id: "potm", label: "מוצר החודש" },
              { id: "promo", label: "מוצר במבצע" },
              { id: "productVideos", label: "וידאו בשקופית" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-2 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === tab.id ? "bg-white text-slate-950 shadow-2xs" : "text-slate-600"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 2-Column Studio Grid: Controls (7 cols) + Sticky Live Broadcast Monitor (5 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Active Management Panel */}
          <div className="lg:col-span-7 space-y-6">
            {/* TAB 1: TIMING, 3/4 PRODUCT CADENCE & ENTER/EXIT TRANSITIONS */}
            {activeTab === "timing" && (
              <div className="space-y-6">
                {/* Product & Video Duration Pickers */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-5">
                  <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
                    <Clock className="size-4 text-amber-600" />
                    <h2 className="text-base font-bold text-slate-900">
                      בורר זמן הצגת מוצר וסרטון
                    </h2>
                  </div>

                  {/* Product Slide Duration */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold text-slate-900">זמן הצגת שקופית מוצר</p>
                        <p className="text-xs text-slate-500">
                          משך השהייה של כל כרטיס מוצר לפני המעבר לשקופית הבאה
                        </p>
                      </div>
                      <span className="font-mono text-lg font-black text-slate-950 tabular-nums">
                        {config.productDurationSec} שניות
                      </span>
                    </div>

                    <input
                      type="range"
                      min={6}
                      max={60}
                      step={1}
                      value={config.productDurationSec}
                      onChange={(e) =>
                        updateConfig((p) => ({ ...p, productDurationSec: Number(e.target.value) }))
                      }
                      className="w-full accent-amber-500"
                    />

                    <div className="flex items-center gap-2 flex-wrap">
                      {[10, 15, 20, 25, 35, 45].map((sec) => (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => updateConfig((p) => ({ ...p, productDurationSec: sec }))}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer tabular-nums ${
                            config.productDurationSec === sec
                              ? "bg-slate-900 text-amber-400 border-slate-900"
                              : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                          }`}
                        >
                          {sec} שנ׳
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Video Interlude Cadence: 3 / 4 Products */}
                  <div className="pt-4 border-t border-slate-100 space-y-3">
                    <div className="flex items-center justify-between gap-4 flex-wrap">
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          ניגון סרטון MP4 מקומי מהמאגר בין מוצרים
                        </p>
                        <p className="text-xs text-slate-500">
                          בחר כל כמה מוצרים (לדוגמה כל 3 או 4 מוצרים) יתנגן סרטון מעברון במסך מלא
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          updateConfig((p) => ({
                            ...p,
                            enableVideoInterludes: !p.enableVideoInterludes,
                          }))
                        }
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                          config.enableVideoInterludes
                            ? "bg-[#047857] text-white"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {config.enableVideoInterludes ? "מעברוני MP4 פעילים" : "מעברוני MP4 כבויים"}
                      </button>
                    </div>

                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() =>
                            updateConfig((p) => ({
                              ...p,
                              enableVideoInterludes: true,
                              videoIntervalSlides: n,
                            }))
                          }
                          className={`py-2.5 px-2 rounded-xl border text-center transition-colors cursor-pointer tabular-nums ${
                            config.videoIntervalSlides === n
                              ? "bg-slate-900 text-amber-400 border-slate-900 font-black"
                              : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 font-semibold"
                          }`}
                        >
                          <span className="text-xs block">כל {n}</span>
                          <span className="text-[10px] opacity-75 block">
                            {n === 3 || n === 4 ? "מומלץ" : "מוצרים"}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Video Duration Picker */}
                  <div className="pt-4 border-t border-slate-100 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold text-slate-900">זמן הצגת סרטון מעברון</p>
                        <p className="text-xs text-slate-500">
                          אורך ברירת המחדל לניגון סרטון MP4 בין סבבי המוצרים
                        </p>
                      </div>
                      <span className="font-mono text-lg font-black text-slate-950 tabular-nums">
                        {config.videoDurationSec} שניות
                      </span>
                    </div>

                    <input
                      type="range"
                      min={5}
                      max={45}
                      step={1}
                      value={config.videoDurationSec}
                      onChange={(e) =>
                        updateConfig((p) => ({ ...p, videoDurationSec: Number(e.target.value) }))
                      }
                      className="w-full accent-amber-500"
                    />

                    <div className="flex items-center justify-between gap-3 flex-wrap pt-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        {[8, 12, 15, 20, 30].map((sec) => (
                          <button
                            key={sec}
                            type="button"
                            onClick={() => updateConfig((p) => ({ ...p, videoDurationSec: sec }))}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer tabular-nums ${
                              config.videoDurationSec === sec
                                ? "bg-slate-900 text-amber-400 border-slate-900"
                                : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                            }`}
                          >
                            {sec} שנ׳
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          updateConfig((p) => ({
                            ...p,
                            videoAudioMuted: !p.videoAudioMuted,
                          }))
                        }
                        className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer"
                      >
                        {config.videoAudioMuted ? (
                          <>
                            <VolumeX className="size-3.5 text-slate-500" />
                            <span>מושתק (אוטומטי בדפדפן)</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="size-3.5 text-[#047857]" />
                            <span>סאונד פעיל</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* In-Slide Auto-Play Product videoUrl Toggle */}
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4 flex-wrap">
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        ניגון סרטון אוטומטי בתוך שקופית מוצר (עמודת videoUrl)
                      </p>
                      <p className="text-xs text-slate-500">
                        כשקיים סרטון בעמודת videoUrl במילון_לוגיסט או בשיוך ידני — יתנגן אוטומטית
                        יחד עם תמונת המוצר
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        updateConfig((p) => ({
                          ...p,
                          autoplayProductVideo: !p.autoplayProductVideo,
                        }))
                      }
                      className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                        config.autoplayProductVideo
                          ? "bg-[#047857] text-white"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {config.autoplayProductVideo ? "פעיל אוטומטית" : "כבוי (תמונה בלבד)"}
                    </button>
                  </div>
                </section>

                {/* Enter & Exit Transition Effects */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-5">
                  <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2.5">
                      <Sliders className="size-4 text-amber-600" />
                      <h2 className="text-base font-bold text-slate-900">
                        אפקטי עלייה (כניסה) ועזיבה (יציאה) בין שקופיות
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setPreviewMode("slide");
                        setTransitionTestCounter((c) => c + 1);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Play className="size-3.5 fill-slate-950" />
                      <span>נגן הדגמה במוניטור</span>
                    </button>
                  </div>

                  {/* Enter Effect Grid */}
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-bold text-slate-700">
                      01. אפקט עלייה של השקופית החדשה
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {ENTER_TRANSITION_OPTIONS.map((opt) => {
                        const selected = config.enterEffect === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              updateConfig((p) => ({ ...p, enterEffect: opt.id }));
                              setPreviewMode("slide");
                              setTransitionTestCounter((c) => c + 1);
                            }}
                            className={`p-3 rounded-xl border text-right transition-colors cursor-pointer ${
                              selected
                                ? "border-amber-500 bg-amber-50/60"
                                : "border-slate-200 bg-white hover:bg-slate-50"
                            }`}
                          >
                            <p className="text-xs font-bold text-slate-900">{opt.label}</p>
                            <p className="text-[11px] text-slate-500 mt-0.5">{opt.description}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Exit Effect Grid */}
                  <div className="space-y-2.5 pt-3 border-t border-slate-100">
                    <h3 className="text-xs font-bold text-slate-700">
                      02. אפקט עזיבה של השקופית היוצאת
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {EXIT_TRANSITION_OPTIONS.map((opt) => {
                        const selected = config.exitEffect === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              updateConfig((p) => ({ ...p, exitEffect: opt.id }));
                              setPreviewMode("slide");
                              setTransitionTestCounter((c) => c + 1);
                            }}
                            className={`p-3 rounded-xl border text-right transition-colors cursor-pointer ${
                              selected
                                ? "border-amber-500 bg-amber-50/60"
                                : "border-slate-200 bg-white hover:bg-slate-50"
                            }`}
                          >
                            <p className="text-xs font-bold text-slate-900">{opt.label}</p>
                            <p className="text-[11px] text-slate-500 mt-0.5">{opt.description}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </section>
              </div>
            )}

            {/* TAB 2: LOCAL MP4 REPOSITORY MANAGER */}
            {activeTab === "videos" && (
              <div className="space-y-6">
                {/* Video Add / Upload Tool */}
                <form
                  onSubmit={handleAddLocalVideoUrl}
                  className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2.5">
                      <Upload className="size-4 text-amber-600" />
                      <h2 className="text-base font-bold text-slate-900">
                        הוספת סרטון MP4 מקומי או קישור למאגר
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => updateConfig((p) => ({ ...p, videos: DEFAULT_LOBBY_VIDEOS }))}
                      className="text-xs font-semibold text-slate-500 hover:text-slate-900 flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="size-3.5" />
                      <span>איפוס ברירת מחדל</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={newVideoTitle}
                      onChange={(e) => setNewVideoTitle(e.target.value)}
                      placeholder="כותרת הסרטון (לדוגמה: מבצע דבקים ומלט)"
                      className="h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />

                    <input
                      type="text"
                      value={newVideoUrl}
                      onChange={(e) => setNewVideoUrl(e.target.value)}
                      placeholder="נתיב /videos/clip.mp4 או קישור MP4 ישיר"
                      dir="ltr"
                      className="h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={newVideoSubtitle}
                      onChange={(e) => setNewVideoSubtitle(e.target.value)}
                      placeholder="תיאור קצר לסרגל התחתון"
                      className="h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />

                    <select
                      value={newVideoCategory}
                      onChange={(e) =>
                        setNewVideoCategory(e.target.value as LobbyVideoItem["category"])
                      }
                      className="h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    >
                      <option value="תדמית ומיתוג">תדמית ומיתוג</option>
                      <option value="אפליקציה ודיגיטל">אפליקציה ודיגיטל</option>
                      <option value="גבס ובידוד">גבס ובידוד</option>
                      <option value="שירות ודלפק">שירות ודלפק</option>
                      <option value="מותאם אישית">מותאם אישית</option>
                    </select>

                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={5}
                        max={60}
                        value={newVideoDuration}
                        onChange={(e) => setNewVideoDuration(Number(e.target.value))}
                        className="w-20 h-10 px-2.5 rounded-xl border border-slate-200 bg-white text-sm font-mono tabular-nums text-center"
                      />
                      <span className="text-xs text-slate-500 shrink-0">שנ׳</span>
                      <button
                        type="submit"
                        className="flex-1 h-10 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-400 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="size-4" />
                        <span>הוסף</span>
                      </button>
                    </div>
                  </div>

                  <label className="flex items-center justify-center gap-2 h-10 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer">
                    <Video className="size-4 text-amber-600" />
                    <span>או בחר קובץ MP4 / WebM ישירות מהמחשב</span>
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/*"
                      onChange={handleUploadVideoFile}
                      className="hidden"
                    />
                  </label>
                </form>

                {/* Discovered & Custom Video Playlist */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        מאגר סרטוני MP4 מקומיים ({config.videos.length})
                      </h3>
                      <p className="text-xs text-slate-500">
                        מתנגנים כל {config.videoIntervalSlides} שקופיות מוצר בסבב השידור
                      </p>
                    </div>
                    <span className="text-xs font-mono font-bold text-slate-600 tabular-nums">
                      פעילים: {config.videos.filter((v) => v.enabled).length} /{" "}
                      {config.videos.length}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {config.videos.map((vid, idx) => (
                      <div
                        key={vid.id}
                        className={`rounded-xl border p-3.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-4 transition-colors ${
                          vid.enabled
                            ? "border-slate-200 bg-white"
                            : "border-slate-200 bg-slate-50 opacity-70"
                        }`}
                      >
                        <div className="relative w-full sm:w-40 aspect-video rounded-lg overflow-hidden bg-slate-950 shrink-0">
                          <video
                            src={vid.videoSrc}
                            poster={vid.posterSrc}
                            muted
                            playsInline
                            preload="metadata"
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setPreviewVideoId(vid.id);
                              setPreviewMode("video");
                            }}
                            className="absolute inset-0 bg-slate-950/35 hover:bg-slate-950/15 flex items-center justify-center text-white transition-colors cursor-pointer"
                            title="נגן במוניטור התצוגה המקדימה"
                          >
                            <Play className="size-7 fill-amber-400 text-amber-400" />
                          </button>
                        </div>

                        <div className="flex-1 min-w-0 space-y-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <input
                              type="text"
                              value={vid.title}
                              onChange={(e) =>
                                updateConfig((p) => ({
                                  ...p,
                                  videos: p.videos.map((v) =>
                                    v.id === vid.id ? { ...v, title: e.target.value } : v,
                                  ),
                                }))
                              }
                              className="flex-1 min-w-[180px] h-8 px-2.5 rounded-lg border border-slate-200 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                            />
                            <span
                              className="text-[11px] font-mono text-slate-500 truncate max-w-[190px]"
                              dir="ltr"
                            >
                              {vid.videoSrc}
                            </span>
                          </div>

                          <div className="flex items-center justify-between gap-3 flex-wrap text-xs">
                            <div className="flex items-center gap-2 text-slate-500">
                              <span>{vid.category}</span>
                              <span aria-hidden="true">·</span>
                              <label className="inline-flex items-center gap-1.5">
                                <span>משך:</span>
                                <input
                                  type="number"
                                  min={4}
                                  max={60}
                                  value={vid.durationSec}
                                  onChange={(e) =>
                                    updateConfig((p) => ({
                                      ...p,
                                      videos: p.videos.map((v) =>
                                        v.id === vid.id
                                          ? { ...v, durationSec: Number(e.target.value) || 12 }
                                          : v,
                                      ),
                                    }))
                                  }
                                  className="w-14 h-7 px-1.5 rounded-md border border-slate-200 font-mono text-center tabular-nums text-slate-900"
                                />
                                <span>שנ׳</span>
                              </label>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => moveVideo(idx, -1)}
                                disabled={idx === 0}
                                className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                                title="העלה בסדר ההשמעה"
                              >
                                <ArrowUp className="size-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveVideo(idx, 1)}
                                disabled={idx === config.videos.length - 1}
                                className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                                title="הורד בסדר ההשמעה"
                              >
                                <ArrowDown className="size-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateConfig((p) => ({
                                    ...p,
                                    videos: p.videos.map((v) =>
                                      v.id === vid.id ? { ...v, enabled: !v.enabled } : v,
                                    ),
                                  }))
                                }
                                className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                                  vid.enabled
                                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                    : "bg-slate-100 text-slate-600 border border-slate-200"
                                }`}
                              >
                                {vid.enabled ? "פעיל" : "מושהה"}
                              </button>
                              {vid.isCustomUpload && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateConfig((p) => ({
                                      ...p,
                                      videos: p.videos.filter((v) => v.id !== vid.id),
                                    }))
                                  }
                                  className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                                  title="מחק סרטון"
                                >
                                  <Trash2 className="size-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {/* TAB 3: PRODUCT OF THE MONTH UTILITY */}
            {activeTab === "potm" && (
              <ProductOfMonthBuilder
                value={config.productOfTheMonth}
                products={products}
                videos={config.videos}
                onChange={(nextPotm) =>
                  updateConfig((p) => ({ ...p, productOfTheMonth: nextPotm }))
                }
                onPreview={() => {
                  setPreviewMode("potm");
                  setTransitionTestCounter((c) => c + 1);
                }}
              />
            )}

            {/* TAB 4: PROMO & PRODUCT CARD BUILDER */}
            {activeTab === "promo" && (
              <PromoCardBuilder
                cards={config.promoCards}
                products={products}
                videos={config.videos}
                onChange={(cards) => updateConfig((p) => ({ ...p, promoCards: cards }))}
                onPreviewCard={handlePreviewPromoCard}
              />
            )}

            {/* TAB 5: IN-SLIDE AUTO-PLAY videoUrl MAPPER */}
            {activeTab === "productVideos" && (
              <div className="space-y-5">
                <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
                  <div className="flex items-center justify-between gap-3 flex-wrap border-b border-slate-100 pb-3">
                    <div>
                      <h2 className="text-base font-bold text-slate-900">
                        ניגון וידאו אוטומטי בתוך שקופית מוצר (videoUrl)
                      </h2>
                      <p className="text-xs text-slate-500">
                        מוצרים עם ערך בעמודת videoUrl (מהגליון או משיוך כאן) מנגנים סרטון אוטומטית
                        יחד עם תמונת המוצר
                      </p>
                    </div>
                    <span className="text-xs font-mono font-bold text-slate-700 tabular-nums">
                      {productsWithVideoCount} מוצרים עם וידאו פעיל
                    </span>
                  </div>

                  <div className="flex items-center gap-3 flex-wrap">
                    <div className="relative flex-1 min-w-[220px]">
                      <Search className="size-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={videoMapperSearch}
                        onChange={(e) => setVideoMapperSearch(e.target.value)}
                        placeholder="חפש מק״ט, שם מוצר או קטגוריה..."
                        className="w-full h-10 pr-9 pl-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>

                    <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                      {(
                        [
                          { id: "all", label: "הכל" },
                          { id: "with_video", label: "עם videoUrl" },
                          { id: "no_video", label: "ללא וידאו" },
                        ] as const
                      ).map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setVideoMapperFilter(f.id)}
                          className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                            videoMapperFilter === f.id
                              ? "bg-white text-slate-900 shadow-2xs"
                              : "text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2.5 max-h-[620px] overflow-y-auto pr-1">
                    {filteredMapperProducts.map((prod) => {
                      const normSku = normalizeSku(prod.sku);
                      const overrideUrl = config.productVideoOverrides[normSku] || "";
                      const effectiveUrl = overrideUrl || prod.videoUrl || "";
                      const draftInput =
                        customSkuVideoInput[normSku] !== undefined
                          ? customSkuVideoInput[normSku]
                          : effectiveUrl;

                      return (
                        <div
                          key={prod.sku}
                          className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-3 flex-wrap">
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                src={prod.image || "/assets/product-adhesive-bag.jpg"}
                                alt={prod.name}
                                referrerPolicy="no-referrer"
                                className="size-10 rounded-lg object-contain bg-white border border-slate-100 p-0.5 shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                                  <span className="font-mono font-bold text-slate-700 tabular-nums">
                                    מק״ט {prod.sku}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span className="truncate">{prod.category}</span>
                                  {prod.videoUrl && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="text-[#047857] font-semibold">
                                        מוגדר בגליון
                                      </span>
                                    </>
                                  )}
                                </div>
                                <p className="text-xs font-bold text-slate-900 truncate">
                                  {prod.name}
                                </p>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                setPreviewProductSku(prod.sku);
                                setPreviewMode("slide");
                                setTransitionTestCounter((c) => c + 1);
                              }}
                              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-800 flex items-center gap-1.5 cursor-pointer shrink-0"
                            >
                              <Eye className="size-3.5" />
                              <span>צפה בשקופית</span>
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                            <select
                              value={
                                config.videos.some((v) => v.videoSrc === effectiveUrl)
                                  ? effectiveUrl
                                  : ""
                              }
                              onChange={(e) => {
                                const val = e.target.value;
                                setCustomSkuVideoInput((m) => ({ ...m, [normSku]: val }));
                                handleSetProductVideoOverride(prod.sku, val);
                              }}
                              className="sm:col-span-5 h-9 px-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-800"
                            >
                              <option value="">בחר MP4 מהמאגר...</option>
                              {config.videos.map((v) => (
                                <option key={v.id} value={v.videoSrc}>
                                  {v.title}
                                </option>
                              ))}
                            </select>

                            <input
                              type="text"
                              dir="ltr"
                              value={draftInput}
                              onChange={(e) =>
                                setCustomSkuVideoInput((m) => ({
                                  ...m,
                                  [normSku]: e.target.value,
                                }))
                              }
                              onBlur={() =>
                                handleSetProductVideoOverride(prod.sku, draftInput || "")
                              }
                              placeholder="או הדבק קישור MP4 / Google Drive לעמודת videoUrl..."
                              className="sm:col-span-5 h-9 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-mono text-slate-800"
                            />

                            <button
                              type="button"
                              onClick={() => {
                                handleSetProductVideoOverride(prod.sku, draftInput || "");
                                setPreviewProductSku(prod.sku);
                                setPreviewMode("slide");
                              }}
                              className="sm:col-span-2 h-9 px-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-amber-400 text-xs font-bold cursor-pointer"
                            >
                              שייך
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}
          </div>

          {/* Sticky Live 16:9 Studio Broadcast Monitor */}
          <aside className="lg:col-span-5 lg:sticky lg:top-20 space-y-4">
            <BroadcastMonitorPreview
              config={config}
              previewMode={previewMode}
              {...(previewProduct ? { previewProduct } : {})}
              {...(previewVideo ? { previewVideo } : {})}
              onChangePreviewMode={setPreviewMode}
              transitionTestCounter={transitionTestCounter}
              onTriggerTransitionTest={() => setTransitionTestCounter((c) => c + 1)}
            />

            {/* Quick Summary Cards */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 grid grid-cols-3 gap-3 text-center">
              <div>
                <span className="text-[11px] text-slate-500 block">שקופיות פעילות</span>
                <span className="text-lg font-black text-slate-900 tabular-nums">
                  {livePlaylist.length}
                </span>
              </div>
              <div className="border-x border-slate-100">
                <span className="text-[11px] text-slate-500 block">סרטוני MP4 פעילים</span>
                <span className="text-lg font-black text-slate-900 tabular-nums">
                  {config.videos.filter((v) => v.enabled).length}
                </span>
              </div>
              <div>
                <span className="text-[11px] text-slate-500 block">מוצרים עם וידאו</span>
                <span className="text-lg font-black text-amber-600 tabular-nums">
                  {productsWithVideoCount}
                </span>
              </div>
            </div>

            {/* Direct Branch Screen URLs */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <Sparkles className="size-3.5 text-amber-600" />
                <span>קישורי שידור ישיר למסכי סניפים</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <a
                  href="/monitorsanywhere?branch=harash"
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 font-semibold flex items-center justify-between"
                >
                  <span>סניף החרש 10 (מחסן 4)</span>
                  <ExternalLink className="size-3.5 text-slate-400" />
                </a>
                <a
                  href="/monitorsanywhere?branch=hatalmid"
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 font-semibold flex items-center justify-between"
                >
                  <span>סניף התלמיד 6 (מחסן 1)</span>
                  <ExternalLink className="size-3.5 text-slate-400" />
                </a>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
