import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Eye,
  FolderOpen,
  ImagePlus,
  Loader2,
  MonitorPlay,
  Play,
  Plus,
  RotateCcw,
  Save,
  Search,
  Sliders,
  Sparkles,
  Trash2,
  Upload,
  Video,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { BroadcastMonitorPreview } from "@/components/signage-studio/BroadcastMonitorPreview";
import {
  CloudAuthStatusBar,
  DriveFolderBrowserModal,
  DriveUploadButton,
} from "@/components/signage-studio/DriveMediaUploader";
import { ProductOfMonthBuilder } from "@/components/signage-studio/ProductOfMonthBuilder";
import { PromoCardBuilder } from "@/components/signage-studio/PromoCardBuilder";
import { StudioUserGuideModal } from "@/components/signage-studio/StudioUserGuideModal";
import {
  getInMemoryDriveAccessToken,
  googleSignInForDrive,
  googleSignOut,
  initGoogleWorkspaceAuth,
} from "@/lib/firebaseClient";
import { uploadMediaFileToGoogleDrive, type DriveMediaEntry } from "@/lib/googleDriveUpload";
import { getLobbyProducts } from "@/lib/lobby.functions";
import { normalizeMediaUrl, normalizeVideoUrl } from "@/lib/media-repo";
import {
  readSignageConfigFromFirestore,
  saveSignageConfigToFirestore,
  subscribeSignageConfig,
} from "@/lib/signageCloudSync";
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
  const [guideOpen, setGuideOpen] = useState(false);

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

  // Cloud Auth & Drive Upload State
  const [authUserEmail, setAuthUserEmail] = useState<string | null>(null);
  const [hasDriveToken, setHasDriveToken] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isUploadingRepoVideo, setIsUploadingRepoVideo] = useState(false);
  const [repoUploadProgress, setRepoUploadProgress] = useState(0);
  const [driveBrowserOpen, setDriveBrowserOpen] = useState(false);

  // Product Media (imageUrl + videoUrl) Mapper State
  const [videoMapperSearch, setVideoMapperSearch] = useState("");
  const [videoMapperFilter, setVideoMapperFilter] = useState<
    "all" | "with_video" | "no_video" | "with_custom_image"
  >("all");
  const [customSkuVideoInput, setCustomSkuVideoInput] = useState<Record<string, string>>({});
  const [customSkuImageInput, setCustomSkuImageInput] = useState<Record<string, string>>({});

  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestConfigRef = useRef<SignageStudioConfig>(config);
  latestConfigRef.current = config;

  // Persist to Firestore (online primary) + server API + localStorage + BroadcastChannel
  const persistConfig = useCallback(async (nextConfig: SignageStudioConfig, showToast = true) => {
    setIsSaving(true);
    const savedLocal = saveStoredSignageStudioConfig(nextConfig);
    setConfig(savedLocal);
    latestConfigRef.current = savedLocal;

    let savedInFirestore = false;
    try {
      const cloudRes = await saveSignageConfigToFirestore(savedLocal);
      if (cloudRes.savedOnline) {
        savedInFirestore = true;
      }
    } catch (cloudErr) {
      console.warn("Firestore save warning:", cloudErr);
      if (showToast) {
        toast.error("שגיאה בשמירה לענן — בדוק הרשאות חשבון Google");
      }
    }

    try {
      await fetch("/api/signage-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ config: savedLocal }),
      });
    } catch {
      // Non-blocking server mirror
    }

    setHasUnsavedChanges(!savedInFirestore);
    setLastSavedLabel(new Date().toLocaleTimeString("he-IL"));
    setIsSaving(false);

    if (showToast) {
      if (savedInFirestore) {
        toast.success("נשמר אונליין בענן ושודר בזמן אמת למסכי MonitorsAnywhere");
      } else {
        toast.info("נשמר בדפדפן המקומי. התחבר עם Google כדי לשמור אונליין לכל המסכים.");
      }
    }
  }, []);

  useEffect(() => {
    const local = getStoredSignageStudioConfig();
    setConfig(local);
    latestConfigRef.current = local;

    const unsubAuth = initGoogleWorkspaceAuth(
      (user, hasToken) => {
        setAuthUserEmail(user.email || user.displayName || "מחובר");
        setHasDriveToken(hasToken || Boolean(getInMemoryDriveAccessToken()));
      },
      () => {
        setAuthUserEmail(null);
        setHasDriveToken(false);
      },
    );

    const applyIncomingIfNewer = (incoming: Partial<SignageStudioConfig> | null | undefined) => {
      if (!incoming) return;
      const merged = mergeSignageStudioConfig(incoming);
      setConfig((prev) => {
        const incomingTime = Date.parse(merged.updatedAt || "") || 0;
        const currentTime = Date.parse(prev.updatedAt || "") || 0;
        if (
          incomingTime > currentTime ||
          prev.updatedAt === DEFAULT_SIGNAGE_STUDIO_CONFIG.updatedAt
        ) {
          saveStoredSignageStudioConfig(merged, merged.updatedAt);
          latestConfigRef.current = merged;
          setLastSavedLabel(new Date(incomingTime || Date.now()).toLocaleTimeString("he-IL"));
          setHasUnsavedChanges(false);
          return merged;
        }
        return prev;
      });
    };

    // Real-time Firestore subscription + initial cloud read
    void readSignageConfigFromFirestore()
      .then((cloudCfg) => applyIncomingIfNewer(cloudCfg))
      .catch(() => {});

    const unsubCloud = subscribeSignageConfig((cloudCfg) => {
      applyIncomingIfNewer(cloudCfg);
    });

    // Server REST fallback hydration (only overrides if newer than local)
    void (async () => {
      try {
        const res = await fetch("/api/signage-config");
        if (!res.ok) return;
        const data = (await res.json()) as {
          success?: boolean;
          config?: Partial<SignageStudioConfig>;
        };
        if (data.success && data.config) {
          applyIncomingIfNewer(data.config);
        }
      } catch {
        // Keep local / cloud config if network unavailable
      }
    })();

    if (!loaderData?.products?.length) {
      void getLobbyProducts()
        .then((res) => {
          if (res?.products?.length) setProducts(res.products);
        })
        .catch(() => {});
    }

    return () => {
      unsubAuth();
      unsubCloud();
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [loaderData?.products?.length]);

  const handleGoogleSignIn = async () => {
    setIsSigningIn(true);
    try {
      const res = await googleSignInForDrive();
      if (res) {
        setAuthUserEmail(res.user.email || res.user.displayName || "מחובר");
        setHasDriveToken(true);
        toast.success("חוברת לחשבון Google — שמירה אונליין והעלאה ל-Google Drive פעילות");
        // Immediately sync any pending local edits up to Firestore
        if (hasUnsavedChanges) {
          void persistConfig(latestConfigRef.current, false);
        }
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "שגיאה בהתחברות לחשבון Google");
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleGoogleSignOut = async () => {
    await googleSignOut();
    setAuthUserEmail(null);
    setHasDriveToken(false);
    toast.info("התנתקת מחשבון Google");
  };

  const updateConfig = useCallback(
    (updater: (prev: SignageStudioConfig) => SignageStudioConfig) => {
      setConfig((prev) => {
        const next = updater(prev);
        const savedLocal = saveStoredSignageStudioConfig(next);
        latestConfigRef.current = savedLocal;
        setHasUnsavedChanges(true);

        if (autoSaveTimerRef.current) {
          clearTimeout(autoSaveTimerRef.current);
        }
        autoSaveTimerRef.current = setTimeout(() => {
          void persistConfig(latestConfigRef.current, false);
        }, 750);

        return savedLocal;
      });
    },
    [persistConfig],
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
        Boolean(config.productVideoOverrides?.[normalizeSku(p.sku)] || p.videoUrl),
      ).length,
    [products, config.productVideoOverrides],
  );

  const filteredMapperProducts = useMemo(() => {
    const q = videoMapperSearch.trim().toLowerCase();
    return products
      .filter((p) => {
        const normSku = normalizeSku(p.sku);
        const hasVid = Boolean(config.productVideoOverrides?.[normSku] || p.videoUrl);
        const hasCustomImg = Boolean(config.productImageOverrides?.[normSku]);
        if (videoMapperFilter === "with_video" && !hasVid) return false;
        if (videoMapperFilter === "no_video" && hasVid) return false;
        if (videoMapperFilter === "with_custom_image" && !hasCustomImg) return false;
        if (!q) return true;
        return (
          p.sku.toLowerCase().includes(q) ||
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
        );
      })
      .slice(0, 36);
  }, [
    products,
    videoMapperSearch,
    videoMapperFilter,
    config.productVideoOverrides,
    config.productImageOverrides,
  ]);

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
      sourceType:
        cleaned.includes("drive.google.com") || cleaned.includes("googleusercontent.com")
          ? "drive"
          : "local",
      fallbackSrc: "/videos/saban-builders.mp4",
      addedAt: new Date().toISOString(),
    };
    updateConfig((prev) => ({ ...prev, videos: [item, ...prev.videos] }));
    setNewVideoTitle("");
    setNewVideoSubtitle("");
    setNewVideoUrl("");
    toast.success(`הסרטון "${item.title}" נוסף למאגר ויישמר אונליין`);
  };

  const handleUploadVideoFileToDrive = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("video/")) {
      toast.error("יש לבחור קובץ וידאו בפורמט MP4 או WebM");
      return;
    }

    const title = newVideoTitle.trim() || file.name.replace(/\.[^/.]+$/, "");
    setIsUploadingRepoVideo(true);
    setRepoUploadProgress(4);

    try {
      const uploaded = await uploadMediaFileToGoogleDrive({
        file,
        kind: "video",
        title,
        onProgress: setRepoUploadProgress,
      });

      const item: LobbyVideoItem = {
        id: `drive-vid-${uploaded.fileId}`,
        title,
        subtitle:
          newVideoSubtitle.trim() ||
          `Google Drive (${Math.max(1, Math.round(file.size / 1024 / 1024))}MB)`,
        category: newVideoCategory,
        videoSrc: uploaded.directVideoUrl,
        driveFileId: uploaded.fileId,
        posterSrc: "/saban-builders.jpg",
        durationSec: Math.max(5, Math.min(60, newVideoDuration || 12)),
        branch: "כל הסניפים",
        enabled: true,
        isCustomUpload: true,
        sourceType: "drive",
        fallbackSrc: uploaded.alternateVideoUrl,
        addedAt: new Date().toISOString(),
      };

      const nextCfg: SignageStudioConfig = {
        ...latestConfigRef.current,
        videos: [item, ...latestConfigRef.current.videos.filter((v) => v.id !== item.id)],
      };
      setNewVideoTitle("");
      setNewVideoSubtitle("");
      setPreviewVideoId(item.id);
      setPreviewMode("video");
      await persistConfig(nextCfg, false);
      toast.success(`הסרטון "${title}" הועלה ל-Google Drive ונשמר אונליין לשידור!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "שגיאה בהעלאת הסרטון ל-Google Drive");
    } finally {
      setIsUploadingRepoVideo(false);
      setRepoUploadProgress(0);
    }
  };

  const handleImportDriveVideoEntry = (entry: DriveMediaEntry) => {
    if (entry.kind !== "video") return;
    const item: LobbyVideoItem = {
      id: `drive-vid-${entry.id}`,
      title: entry.name.replace(/\.[^/.]+$/, ""),
      subtitle: "שליפה ישירה ממאגר Google Drive",
      category: newVideoCategory,
      videoSrc: entry.directVideoUrl,
      driveFileId: entry.id,
      posterSrc: "/saban-builders.jpg",
      durationSec: Math.max(5, Math.min(60, newVideoDuration || 12)),
      branch: "כל הסניפים",
      enabled: true,
      isCustomUpload: true,
      sourceType: "drive",
      fallbackSrc: entry.alternateVideoUrl,
      addedAt: new Date().toISOString(),
    };
    updateConfig((prev) => ({
      ...prev,
      videos: [item, ...prev.videos.filter((v) => v.id !== item.id)],
    }));
    setPreviewVideoId(item.id);
    setPreviewMode("video");
    toast.success(`הסרטון "${item.title}" יובא מ-Google Drive ויישמר אונליין`);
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
      const nextMap = { ...(prev.productVideoOverrides || {}) };
      if (!cleanUrl) {
        delete nextMap[normSku];
      } else {
        nextMap[normSku] = cleanUrl;
      }
      return { ...prev, productVideoOverrides: nextMap };
    });
  };

  const handleSetProductImageOverride = (sku: string, url: string) => {
    const normSku = normalizeSku(sku);
    const cleanUrl = url.trim() ? normalizeMediaUrl(url) : "";
    updateConfig((prev) => {
      const nextMap = { ...(prev.productImageOverrides || {}) };
      if (!cleanUrl) {
        delete nextMap[normSku];
      } else {
        nextMap[normSku] = cleanUrl;
      }
      return { ...prev, productImageOverrides: nextMap };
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
                { id: "productVideos", label: "וידאו ותמונות מוצרים" },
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
              <span>
                {isSaving
                  ? "שומר אונליין..."
                  : hasUnsavedChanges
                    ? "שמור ושדר למסך"
                    : "מסונכרן אונליין"}
              </span>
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
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="px-3.5 py-2 rounded-xl border border-amber-500/40 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0"
            >
              <BookOpen className="size-3.5 text-amber-700" />
              <span>מדריך למשתמש</span>
            </button>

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

        {/* Cloud Save & Google Drive Connection Status */}
        <CloudAuthStatusBar
          userEmail={authUserEmail}
          hasDriveToken={hasDriveToken}
          isSigningIn={isSigningIn}
          isSaving={isSaving}
          lastSavedLabel={lastSavedLabel}
          onSignIn={() => void handleGoogleSignIn()}
          onSignOut={() => void handleGoogleSignOut()}
        />

        {/* Mobile / Tablet Section Switcher */}
        <div className="flex lg:hidden items-center gap-1.5 p-1 bg-slate-200/70 rounded-xl overflow-x-auto">
          {(
            [
              { id: "timing", label: "תזמון ומעברים" },
              { id: "videos", label: "מאגר MP4" },
              { id: "potm", label: "מוצר החודש" },
              { id: "promo", label: "מוצר במבצע" },
              { id: "productVideos", label: "וידאו ותמונות" },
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

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label
                      className={`flex items-center justify-center gap-2 h-11 rounded-xl border border-dashed border-amber-400 bg-amber-50/70 hover:bg-amber-100/70 text-xs font-bold text-amber-950 cursor-pointer ${
                        isUploadingRepoVideo ? "opacity-75 pointer-events-none" : ""
                      }`}
                    >
                      {isUploadingRepoVideo ? (
                        <>
                          <Loader2 className="size-4 animate-spin text-amber-700" />
                          <span className="tabular-nums">
                            מעלה ל-Google Drive ({repoUploadProgress}%)
                          </span>
                        </>
                      ) : (
                        <>
                          <Video className="size-4 text-amber-700" />
                          <span>העלה MP4 / WebM ישירות ל-Google Drive</span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="video/mp4,video/webm,video/*"
                        onChange={(e) => void handleUploadVideoFileToDrive(e)}
                        disabled={isUploadingRepoVideo}
                        className="hidden"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() => setDriveBrowserOpen(true)}
                      className="flex items-center justify-center gap-2 h-11 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 cursor-pointer"
                    >
                      <FolderOpen className="size-4 text-amber-600" />
                      <span>בחר סרטון קיים מתיקיית Google Drive</span>
                    </button>
                  </div>

                  {isUploadingRepoVideo && (
                    <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full bg-amber-500 transition-all duration-150"
                        style={{ width: `${repoUploadProgress}%` }}
                      />
                    </div>
                  )}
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

            {/* TAB 5: IN-SLIDE AUTO-PLAY videoUrl & DRIVE IMAGE MAPPER */}
            {activeTab === "productVideos" && (
              <div className="space-y-5">
                <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
                  <div className="flex items-center justify-between gap-3 flex-wrap border-b border-slate-100 pb-3">
                    <div>
                      <h2 className="text-base font-bold text-slate-900">
                        העלאת תמונות מוצרים וסרטוני וידאו ל-Google Drive לשידור בזמן אמת
                      </h2>
                      <p className="text-xs text-slate-500">
                        העלה תמונת מוצר או סרטון MP4 לכל מק״ט — הקבצים נשמרים ב-Google Drive
                        ומתעדכנים אונליין מיד בשקופיות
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

                    <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
                      {(
                        [
                          { id: "all", label: "הכל" },
                          { id: "with_video", label: "עם וידאו" },
                          { id: "no_video", label: "ללא וידאו" },
                          { id: "with_custom_image", label: "תמונה מותאמת" },
                        ] as const
                      ).map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setVideoMapperFilter(f.id)}
                          className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${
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

                  <div className="space-y-3 max-h-[680px] overflow-y-auto pr-1">
                    {filteredMapperProducts.map((prod) => {
                      const normSku = normalizeSku(prod.sku);
                      const overrideUrl = config.productVideoOverrides?.[normSku] || "";
                      const effectiveUrl = overrideUrl || prod.videoUrl || "";
                      const draftInput =
                        customSkuVideoInput[normSku] !== undefined
                          ? customSkuVideoInput[normSku]
                          : effectiveUrl;

                      const overrideImgUrl = config.productImageOverrides?.[normSku] || "";
                      const effectiveImgUrl = overrideImgUrl || prod.image || "";
                      const draftImgInput =
                        customSkuImageInput[normSku] !== undefined
                          ? customSkuImageInput[normSku]
                          : effectiveImgUrl;

                      return (
                        <div
                          key={prod.sku}
                          className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3"
                        >
                          <div className="flex items-center justify-between gap-3 flex-wrap">
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                src={effectiveImgUrl || "/assets/product-adhesive-bag.jpg"}
                                alt={prod.name}
                                referrerPolicy="no-referrer"
                                className="size-12 rounded-lg object-contain bg-white border border-slate-100 p-0.5 shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 flex-wrap">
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
                                  {overrideImgUrl && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="text-amber-700 font-semibold">
                                        תמונת Drive פעילה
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

                          {/* Product Image Upload to Google Drive */}
                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center pt-1 border-t border-slate-100">
                            <span className="sm:col-span-2 text-[11px] font-bold text-slate-700 flex items-center gap-1">
                              <ImagePlus className="size-3.5 text-amber-600" />
                              <span>תמונת מוצר:</span>
                            </span>
                            <input
                              type="text"
                              dir="ltr"
                              value={draftImgInput}
                              onChange={(e) =>
                                setCustomSkuImageInput((m) => ({
                                  ...m,
                                  [normSku]: e.target.value,
                                }))
                              }
                              onBlur={() => {
                                if (customSkuImageInput[normSku] !== undefined) {
                                  handleSetProductImageOverride(
                                    prod.sku,
                                    customSkuImageInput[normSku] || "",
                                  );
                                }
                              }}
                              placeholder="קישור תמונה או העלה ל-Google Drive..."
                              className="sm:col-span-6 h-9 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-mono text-slate-800"
                            />
                            <div className="sm:col-span-4 flex items-center gap-1.5 justify-end">
                              <DriveUploadButton
                                kind="image"
                                compact
                                label="העלה תמונה ל-Drive"
                                linkedSku={prod.sku}
                                titleHint={prod.name}
                                onUploaded={(res) => {
                                  setCustomSkuImageInput((m) => ({
                                    ...m,
                                    [normSku]: res.directImageUrl,
                                  }));
                                  handleSetProductImageOverride(prod.sku, res.directImageUrl);
                                  setPreviewProductSku(prod.sku);
                                  setPreviewMode("slide");
                                }}
                              />
                              {overrideImgUrl && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setCustomSkuImageInput((m) => {
                                      const copy = { ...m };
                                      delete copy[normSku];
                                      return copy;
                                    });
                                    handleSetProductImageOverride(prod.sku, "");
                                  }}
                                  className="px-2 h-9 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600 text-[11px] cursor-pointer"
                                  title="חזור לתמונת ברירת מחדל"
                                >
                                  נקה
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Product Video Upload to Google Drive / Playlist Picker */}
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
                              className="sm:col-span-4 h-9 px-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-800"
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
                              className="sm:col-span-4 h-9 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-mono text-slate-800"
                            />

                            <div className="sm:col-span-4 flex items-center gap-1.5 justify-end">
                              <DriveUploadButton
                                kind="video"
                                compact
                                label="העלה סרטון ל-Drive"
                                linkedSku={prod.sku}
                                titleHint={prod.name}
                                onUploaded={(res) => {
                                  setCustomSkuVideoInput((m) => ({
                                    ...m,
                                    [normSku]: res.directVideoUrl,
                                  }));
                                  handleSetProductVideoOverride(prod.sku, res.directVideoUrl);
                                  setPreviewProductSku(prod.sku);
                                  setPreviewMode("slide");
                                }}
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  handleSetProductVideoOverride(prod.sku, draftInput || "");
                                  setPreviewProductSku(prod.sku);
                                  setPreviewMode("slide");
                                }}
                                className="h-9 px-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-amber-400 text-xs font-bold cursor-pointer shrink-0"
                              >
                                שייך
                              </button>
                            </div>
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

      <StudioUserGuideModal
        isOpen={guideOpen}
        onClose={() => setGuideOpen(false)}
        onJumpToTab={(tab) => setActiveTab(tab)}
      />

      <DriveFolderBrowserModal
        isOpen={driveBrowserOpen}
        filterKind="video"
        onClose={() => setDriveBrowserOpen(false)}
        onSelect={handleImportDriveVideoEntry}
      />
    </div>
  );
}
