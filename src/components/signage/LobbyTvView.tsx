import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Copy,
  Droplets,
  Film,
  Maximize2,
  MessageCircle,
  Minimize2,
  MonitorPlay,
  Package,
  Pause,
  PhoneCall,
  Play,
  QrCode,
  Ruler,
  Search,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { Fragment, useEffect, useMemo, useState, type CSSProperties } from "react";

import { SabanLogo } from "@/components/brand/SabanLogo";
import { NoaAvatar } from "@/components/noa/NoaAvatar";
import { ProductMarketingSloganOverlay } from "@/components/signage/ProductMarketingSloganOverlay";
import { SlideProductMediaStage } from "@/components/signage/SlideProductMediaStage";
import { Button } from "@/components/ui/button";
import { whatsappLink } from "@/lib/counter-dispatch";
import { extractKioskMarketingPhrase, type Product } from "@/lib/sku";
import type { VideoLibrarySettings } from "@/types/video";

export const SLIDE_TRANSITION_EFFECTS = [
  {
    id: "slide-push",
    label: "גלישה חלקה",
    className: "animate-slide-push",
  },
  {
    id: "zoom-depth",
    label: "זום עומק",
    className: "animate-zoom-depth",
  },
  {
    id: "shutter-wipe",
    label: "חשיפת וילון",
    className: "animate-shutter-wipe",
  },
  {
    id: "flip-perspective",
    label: "הטיית תלת-ממד",
    className: "animate-flip-perspective",
  },
  {
    id: "lift-rise",
    label: "עלייה רכה",
    className: "animate-lift-rise",
  },
] as const;

interface LobbyTvViewProps {
  mode: "tv" | "widescreen";
  isKiosk?: boolean;
  products: Product[];
  currentIndex: number;
  isLoading: boolean;
  isPaused: boolean;
  progress: number;
  selectedScreen: string;
  isClient: boolean;
  consecutiveProductCount: number;
  videoSettings: VideoLibrarySettings;
  whatsappNumber?: string;
  transitionClassName?: string;
  autoplayProductVideo?: boolean;
  onTogglePause: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSelectProduct: (index: number) => void;
  onExitWidescreen: () => void;
  onOpenWidescreen: () => void;
  onOpenVideoLibrary: () => void;
  onManualTriggerCommercial: () => void;
}

const CANONICAL_ORIGIN = "https://catalog-seven-rho.vercel.app";

const NUMBER_UNIT_REGEX =
  /(\d+(?:[.,]\d+)?\s*(?:מ״ר|מ"ר|ק״ג|ק"ג|ס״מ|ס"מ|מ״מ|מ"מ|ליטר|דקות|שעות|ללוח|לוחות|לוח|שקים|שק|יח׳|%))/g;

function highlightNumbersAndUnits(text: string) {
  const parts = text.split(NUMBER_UNIT_REGEX);
  return parts.map((part, idx) => {
    if (!part) return null;
    if (NUMBER_UNIT_REGEX.test(part)) {
      NUMBER_UNIT_REGEX.lastIndex = 0;
      return (
        <span key={idx} className="text-[#f59e0b] font-black">
          {part}
        </span>
      );
    }
    NUMBER_UNIT_REGEX.lastIndex = 0;
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

function useCountUpValue(targetNumber: number | null, triggerKey: string): number | null {
  const [value, setValue] = useState<number | null>(targetNumber);

  useEffect(() => {
    if (targetNumber === null || !Number.isFinite(targetNumber) || targetNumber <= 0) {
      setValue(targetNumber);
      return;
    }

    let frameId = 0;
    const durationMs = 750;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - ratio, 3);
      const nextVal = targetNumber * eased;
      setValue(Number.isInteger(targetNumber) ? Math.round(nextVal) : Number(nextVal.toFixed(1)));
      if (ratio < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    setValue(0);
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [targetNumber, triggerKey]);

  return value;
}

function parseFirstNumber(raw?: string): number | null {
  if (!raw) return null;
  const m = raw.match(/\d+(?:[.,]\d+)?/);
  if (!m) return null;
  const num = Number(m[0].replace(",", "."));
  return Number.isFinite(num) ? num : null;
}

function resolveAmbientVideoSrc(product?: Product): string {
  const raw = (product?.videoUrl || product?.mediaUrl || "").trim();
  if (raw && /\.(mp4|webm|mov)(\?|$)/i.test(raw)) {
    return raw;
  }
  const cat = (product?.category || "").trim();
  if (/גבס|תקרה|פרופיל/i.test(cat)) return "/videos/saban-drywall.mp4";
  if (/שירות|מחשבון|ייעוץ/i.test(cat)) return "/videos/saban-noa-ai.mp4";
  return "/videos/saban-builders.mp4";
}

function Kiosk1920SlideStage({
  currentProduct,
  currentIndex,
  totalProducts,
  slideDurationSec,
  progress,
  selectedScreen,
  isClient,
  qrUrl,
  transitionClassName,
  autoplayProductVideo = true,
}: {
  currentProduct: Product;
  currentIndex: number;
  totalProducts: number;
  slideDurationSec: number;
  progress: number;
  selectedScreen: string;
  isClient: boolean;
  qrUrl: string;
  transitionClassName?: string;
  autoplayProductVideo?: boolean;
}) {
  const slideKey = `${currentProduct.sku}-${currentIndex}`;
  const isProductOfMonth = currentProduct.signageCardType === "product_of_month";
  const isPromoCard = currentProduct.signageCardType === "promo";
  const marketingPhrase = useMemo(
    () => extractKioskMarketingPhrase(currentProduct),
    [currentProduct],
  );

  const coverageNum =
    typeof currentProduct.coveragePerUnitM2 === "number" && currentProduct.coveragePerUnitM2 > 0
      ? currentProduct.coveragePerUnitM2
      : parseFirstNumber(currentProduct.coverageNote);
  const animatedCoverage = useCountUpValue(coverageNum, slideKey);

  const dryingNum = parseFirstNumber(currentProduct.dryingTime);
  const animatedDrying = useCountUpValue(dryingNum, slideKey);

  const weightNum =
    typeof currentProduct.unitWeightKg === "number" && currentProduct.unitWeightKg > 0
      ? currentProduct.unitWeightKg
      : parseFirstNumber(currentProduct.unitWeight);
  const animatedWeight = useCountUpValue(weightNum, slideKey);

  const coverageDisplay =
    animatedCoverage !== null
      ? `${animatedCoverage} מ״ר ל${currentProduct.unitLabel}`
      : currentProduct.coverageNote || `עבודה יעילה ל${currentProduct.unitLabel}`;

  const dryingDisplay = currentProduct.dryingTime
    ? animatedDrying !== null
      ? currentProduct.dryingTime.replace(/\d+(?:[.,]\d+)?/, String(animatedDrying))
      : currentProduct.dryingTime
    : currentProduct.openTime || "ייבוש מהיר בשטח";

  const weightDisplay =
    animatedWeight !== null
      ? `${currentProduct.unitLabel} · ${animatedWeight} ק״ג`
      : currentProduct.unitWeight || currentProduct.unitLabel;

  const ambientVideoSrc = resolveAmbientVideoSrc(currentProduct);

  return (
    <div
      dir="rtl"
      className="fixed inset-0 w-screen h-screen bg-[#0f172a] text-white flex flex-col justify-between overflow-hidden select-none cursor-none font-sans z-50"
    >
      {/* Continuous localized ambient background video behind frosted glass layer */}
      <video
        key={ambientVideoSrc}
        src={ambientVideoSrc}
        poster="/saban-builders.jpg"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        onError={(e) => {
          const el = e.currentTarget;
          if (!el.src.includes("/videos/saban-builders.mp4")) {
            el.src = "/videos/saban-builders.mp4";
          }
        }}
        className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-50 scale-[1.03] z-0"
      />

      {/* Top Linear DisplayDuration Progress Bar */}
      <div className="relative z-10 w-full h-2 bg-slate-900/80 overflow-hidden shrink-0">
        <div
          className="h-full bg-gradient-to-r from-[#f59e0b] via-amber-400 to-[#047857] transition-all duration-100 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Minimal Header Strip — Zero interactive controls */}
      <header className="relative z-10 w-full px-6 lg:px-10 py-3 lg:py-3.5 flex items-center justify-between border-b border-white/15 bg-[#0f172a]/70 backdrop-blur-md shrink-0">
        <SabanLogo size="md" showTagline={true} />

        <div className="flex items-center gap-4">
          <div className="rounded-2xl bg-[#047857]/25 backdrop-blur-sm border border-[#047857]/60 px-4 py-2 text-xs lg:text-sm font-black text-emerald-300 flex items-center gap-2">
            <ShieldCheck className="size-4 text-[#047857]" />
            <span>{currentProduct.preferredWarehouse || "סניף החרש 10 (מחסן 4)"}</span>
          </div>

          <div className="font-mono text-sm lg:text-base font-black bg-slate-950/80 backdrop-blur-sm text-[#f59e0b] border border-[#f59e0b]/40 px-4 py-2 rounded-2xl tabular-nums">
            מק״ט {currentProduct.sku} · {currentIndex + 1} / {totalProducts}
          </div>
        </div>
      </header>

      {/* Main 1920x1080 Kiosk Focal Stage — Semi-transparent blurred glass over continuous video */}
      <main
        key={slideKey}
        className={`relative z-10 flex-1 px-6 lg:px-10 py-4 lg:py-5 grid grid-cols-12 gap-5 lg:gap-7 items-stretch min-h-0 overflow-hidden bg-[#0f172a]/65 backdrop-blur-md ${
          transitionClassName || "animate-in fade-in duration-700"
        }`}
      >
        {/* Product Details & Rotating Segmented Slogans (8 Columns) */}
        <div className="col-span-8 flex flex-col justify-between gap-2.5 lg:gap-3.5 min-h-0 overflow-hidden">
          <div
            className="animate-kiosk-stagger shrink-0 space-y-2"
            style={{ animationDelay: "0ms" }}
          >
            <div className="flex items-center gap-3 flex-wrap">
              {(isProductOfMonth || isPromoCard) && (
                <span
                  className={`rounded-xl px-4 py-1 text-xs lg:text-sm font-black shadow-sm ${
                    isProductOfMonth
                      ? "bg-gradient-to-l from-amber-400 to-amber-500 text-slate-950"
                      : "bg-emerald-500 text-slate-950"
                  }`}
                >
                  {currentProduct.promoLabel ||
                    (isProductOfMonth ? "מוצר החודש · בחירת המקצוענים" : "מוצר במבצע")}
                </span>
              )}
              <span className="rounded-xl bg-[#f59e0b] text-[#0f172a] px-3.5 py-1 text-xs lg:text-sm font-black">
                {currentProduct.category}
              </span>
              {currentProduct.brand && (
                <span className="rounded-xl bg-slate-900/75 backdrop-blur-sm border border-white/15 text-slate-200 px-3.5 py-1 text-xs lg:text-sm font-bold">
                  {currentProduct.brand}
                </span>
              )}
              <span className="rounded-xl bg-[#047857]/90 text-white px-4 py-1 text-xs lg:text-sm font-black">
                {currentProduct.promoDetails || "זמין לאיסוף מיידי בדלפק הקבלנים"}
              </span>
            </div>

            {/* Headline scaled for 16:9 widescreen displays without crowding lower blocks */}
            <h2 className="text-3xl lg:text-4xl xl:text-[3.25rem] 2xl:text-[4rem] font-black text-white leading-[1.08] tracking-tight line-clamp-2">
              {currentProduct.customHeadline || currentProduct.name}
            </h2>
          </div>

          {/* Highlighted concise marketing phrase + Slogan Overlay (bounded flex slot, never hidden by cards below) */}
          <div
            className="animate-kiosk-stagger flex-1 min-h-0 flex flex-col justify-center gap-2 lg:gap-2.5 overflow-hidden"
            style={{ animationDelay: "120ms" }}
          >
            <p className="text-lg lg:text-xl xl:text-2xl font-bold text-slate-100 leading-snug line-clamp-2 shrink-0">
              {highlightNumbersAndUnits(marketingPhrase)}
            </p>

            {/* Rotating Segmented Marketing Slogan Layer (Zero buttons) */}
            <ProductMarketingSloganOverlay product={currentProduct} variant="kiosk" />
          </div>

          {/* 3 Animated Count-Up Chips (כיסוי / זמן ייבוש / אריזה) — Anchored shrink-0 bottom row, Zero Overlap */}
          <div className="shrink-0 grid grid-cols-3 gap-3 lg:gap-4 items-stretch relative z-10">
            <div
              className="relative overflow-hidden rounded-3xl bg-slate-900/70 backdrop-blur-md border border-white/15 border-t-2 border-t-[#f59e0b]/80 p-3.5 lg:p-4 flex items-center gap-3 lg:gap-3.5 animate-kiosk-chip"
              style={
                {
                  "--chip-enter-delay": "180ms",
                  "--chip-glow-delay": "0.8s",
                } as CSSProperties
              }
            >
              <span className="size-10 lg:size-11 rounded-2xl bg-[#f59e0b]/15 border border-[#f59e0b]/40 text-[#f59e0b] flex items-center justify-center shrink-0">
                <Ruler className="size-5" />
              </span>
              <div className="min-w-0">
                <span className="text-[11px] lg:text-xs font-bold text-slate-300 block">
                  כיסוי מוערך
                </span>
                <span className="text-base lg:text-lg xl:text-xl font-black text-white tabular-nums truncate block">
                  {coverageDisplay}
                </span>
              </div>
            </div>

            <div
              className="relative overflow-hidden rounded-3xl bg-slate-900/70 backdrop-blur-md border border-white/15 border-t-2 border-t-emerald-400/80 p-3.5 lg:p-4 flex items-center gap-3 lg:gap-3.5 animate-kiosk-chip"
              style={
                {
                  "--chip-enter-delay": "320ms",
                  "--chip-glow-delay": "3.8s",
                } as CSSProperties
              }
            >
              <span className="size-10 lg:size-11 rounded-2xl bg-[#047857]/25 border border-[#047857]/60 text-emerald-300 flex items-center justify-center shrink-0">
                <Droplets className="size-5" />
              </span>
              <div className="min-w-0">
                <span className="text-[11px] lg:text-xs font-bold text-slate-300 block">
                  זמן ייבוש / עבודה
                </span>
                <span className="text-base lg:text-lg xl:text-xl font-black text-white tabular-nums truncate block">
                  {dryingDisplay}
                </span>
              </div>
            </div>

            <div
              className="relative overflow-hidden rounded-3xl bg-slate-900/70 backdrop-blur-md border border-white/15 border-t-2 border-t-[#f59e0b]/80 p-3.5 lg:p-4 flex items-center gap-3 lg:gap-3.5 animate-kiosk-chip"
              style={
                {
                  "--chip-enter-delay": "460ms",
                  "--chip-glow-delay": "6.8s",
                } as CSSProperties
              }
            >
              <span className="size-10 lg:size-11 rounded-2xl bg-slate-800/90 border border-slate-600 text-[#f59e0b] flex items-center justify-center shrink-0">
                <Package className="size-5" />
              </span>
              <div className="min-w-0">
                <span className="text-[11px] lg:text-xs font-bold text-slate-300 block">
                  אריזה ומידה
                </span>
                <span className="text-base lg:text-lg xl:text-xl font-black text-white tabular-nums truncate block">
                  {weightDisplay}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Dedicated Media Showcase (Auto-playing product videoUrl or Ken Burns Photo Frame) + Corner QR (4 Columns) */}
        <div
          className="col-span-4 flex flex-col justify-between gap-4 min-h-0 animate-kiosk-stagger"
          style={{ animationDelay: "360ms" }}
        >
          <SlideProductMediaStage
            product={currentProduct}
            autoplayVideo={autoplayProductVideo}
            variant="kiosk"
          />

          <div className="rounded-3xl bg-slate-900/75 backdrop-blur-md border border-white/15 p-4 lg:p-5 flex items-center justify-between gap-4 shrink-0">
            <div className="space-y-1 text-right">
              <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#f59e0b]">
                <QrCode className="size-4" />
                <span>סרוק מהמדף למפרט והזמנה</span>
              </span>
              <p className="text-sm lg:text-base font-black text-white leading-tight">
                מחשבון מ״ר + הזמנה לליקוט בדלפק
              </p>
              <p className="text-xs text-slate-300 font-mono">
                {selectedScreen} · {slideDurationSec} שנ׳
              </p>
            </div>

            <div className="rounded-2xl bg-white p-2.5 shadow-xl shrink-0">
              {isClient ? (
                <QRCodeSVG value={qrUrl} size={116} level="Q" includeMargin={false} />
              ) : (
                <div className="size-[116px] rounded-xl bg-slate-100 flex items-center justify-center">
                  <QrCode className="size-10 text-slate-400" />
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export function LobbyTvView({
  mode,
  isKiosk = false,
  products,
  currentIndex,
  isLoading,
  isPaused,
  progress,
  selectedScreen,
  isClient,
  consecutiveProductCount,
  videoSettings,
  whatsappNumber = "972508860896",
  transitionClassName,
  autoplayProductVideo = true,
  onTogglePause,
  onPrev,
  onNext,
  onSelectProduct,
  onExitWidescreen,
  onOpenWidescreen,
  onOpenVideoLibrary,
  onManualTriggerCommercial,
}: LobbyTvViewProps) {
  const [jumpQuery, setJumpQuery] = useState("");
  const [copiedMagicLink, setCopiedMagicLink] = useState(false);
  const currentProduct = products[currentIndex] ?? products[0];
  const slideDurationSec = currentProduct?.displayDuration || 25;
  const currentTransition =
    SLIDE_TRANSITION_EFFECTS[currentIndex % SLIDE_TRANSITION_EFFECTS.length]!;

  const qrUrl = useMemo(() => {
    if (!currentProduct) return CANONICAL_ORIGIN;
    return `${CANONICAL_ORIGIN}/product/${encodeURIComponent(
      currentProduct.sku,
    )}?source=lobby_qr&warehouse=auto&screen_id=${encodeURIComponent(selectedScreen)}`;
  }, [currentProduct, selectedScreen]);

  // Windowed thumbnail slice (max 10 items) so large catalogs stay fast in DOM
  const windowedThumbs = useMemo(() => {
    if (products.length <= 10) {
      return products.map((p, idx) => ({ product: p, index: idx }));
    }
    const items: Array<{ product: Product; index: number }> = [];
    const total = products.length;
    for (let offset = -4; offset <= 5; offset++) {
      const idx = (currentIndex + offset + total) % total;
      const p = products[idx];
      if (p) items.push({ product: p, index: idx });
    }
    return items;
  }, [products, currentIndex]);

  const handleJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = jumpQuery.trim().toLowerCase();
    if (!q) return;
    const foundIdx = products.findIndex(
      (p) =>
        p.sku.toLowerCase() === q ||
        p.sku.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q),
    );
    if (foundIdx >= 0) {
      onSelectProduct(foundIdx);
      setJumpQuery("");
    }
  };

  // Dedicated 1920x1080 Kiosk Screen Engine (kiosk=1)
  if (mode === "widescreen" && isKiosk && currentProduct && !isLoading) {
    return (
      <Kiosk1920SlideStage
        currentProduct={currentProduct}
        currentIndex={currentIndex}
        totalProducts={products.length}
        slideDurationSec={slideDurationSec}
        progress={progress}
        selectedScreen={selectedScreen}
        isClient={isClient}
        qrUrl={qrUrl}
        {...(transitionClassName ? { transitionClassName } : {})}
        autoplayProductVideo={autoplayProductVideo}
      />
    );
  }

  if (mode === "widescreen") {
    const widescreenAmbientVideo = resolveAmbientVideoSrc(currentProduct);
    return (
      <div
        dir="rtl"
        className={`fixed inset-0 w-screen h-screen bg-[#0f172a] text-slate-100 flex flex-col justify-between overflow-hidden select-none font-sans z-50 ${
          isKiosk ? "cursor-none" : ""
        }`}
      >
        <video
          key={widescreenAmbientVideo}
          src={widescreenAmbientVideo}
          poster="/saban-builders.jpg"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          onError={(e) => {
            const el = e.currentTarget;
            if (!el.src.includes("/videos/saban-builders.mp4")) {
              el.src = "/videos/saban-builders.mp4";
            }
          }}
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-45 scale-[1.03] z-0"
        />

        <header className="relative z-10 w-full px-8 py-3.5 flex items-center justify-between border-b border-white/15 bg-[#0f172a]/70 backdrop-blur-md shadow-lg shrink-0">
          <div className="flex items-center gap-5">
            <SabanLogo size="md" showTagline={true} />
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 bg-slate-900/90 border border-slate-700/80 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-300">
              <Clock className="size-3.5 text-[#f59e0b]" />
              <span>
                מעברון בעוד{" "}
                <strong className="text-[#f59e0b]">
                  {Math.max(1, (videoSettings.videoIntervalSlides || 3) - consecutiveProductCount)}
                </strong>{" "}
                שקופיות
              </span>
            </div>

            {!isKiosk && (
              <>
                <button
                  type="button"
                  onClick={onOpenVideoLibrary}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-white hover:text-[#f59e0b] bg-slate-800/80 hover:bg-slate-700 border border-slate-700 transition-colors cursor-pointer"
                >
                  <Film className="size-3.5 text-[#f59e0b]" />
                  <span>סרטונים</span>
                </button>

                <button
                  type="button"
                  onClick={onManualTriggerCommercial}
                  className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#f59e0b]/20 hover:bg-[#f59e0b]/30 text-[#f59e0b] border border-[#f59e0b]/40 transition-colors cursor-pointer"
                >
                  <Play className="size-3 fill-[#f59e0b]" />
                  <span>מעברון עכשיו</span>
                </button>

                <button
                  type="button"
                  onClick={onExitWidescreen}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors cursor-pointer"
                >
                  <Minimize2 className="size-3.5" />
                  <span>יציאה</span>
                </button>
              </>
            )}

            <div className="text-left font-mono text-xs font-bold bg-black/80 text-[#f59e0b] border border-[#f59e0b]/30 px-3 py-1.5 rounded-xl tabular-nums">
              {products.length > 0 ? `${currentIndex + 1} / ${products.length}` : "—"}
            </div>
          </div>
        </header>

        <div className="relative z-10 w-full h-1.5 bg-slate-800/80 overflow-hidden shrink-0">
          <div
            className="h-full bg-gradient-to-r from-[#f59e0b] via-amber-400 to-[#047857] transition-all duration-100 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>

        {(!currentProduct || isLoading) && (
          <main className="relative z-10 flex-1 flex flex-col items-center justify-center p-8 text-center bg-[#0f172a]/70 backdrop-blur-md">
            <div className="size-20 rounded-3xl bg-[#f59e0b]/10 text-[#f59e0b] flex items-center justify-center animate-pulse mb-6 border border-[#f59e0b]/30">
              <Package className="size-10" />
            </div>
            <h2 className="text-2xl font-black text-white">טוען נתונים חיים ממילון לוגיסט...</h2>
          </main>
        )}

        {currentProduct && !isLoading && (
          <main
            key={currentProduct.sku + "-" + currentIndex}
            className={`relative z-10 flex-1 px-8 py-5 grid grid-cols-12 gap-7 items-stretch min-h-0 overflow-hidden ${
              transitionClassName || currentTransition.className
            } bg-[#0f172a]/65 backdrop-blur-md`}
          >
            <div className="col-span-8 flex flex-col justify-between gap-4 rounded-3xl border border-white/15 bg-[#121B2B]/70 backdrop-blur-md p-6 lg:p-7 shadow-2xl relative overflow-hidden text-white min-h-0">
              <div className="shrink-0 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 text-xs text-slate-300">
                  {currentProduct.promoLabel && (
                    <span className="font-black bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-lg">
                      {currentProduct.promoLabel}
                    </span>
                  )}
                  <span className="font-bold text-[#f59e0b]">{currentProduct.category}</span>
                  <span>·</span>
                  <span>{currentProduct.preferredWarehouse}</span>
                </div>

                <span className="font-mono text-sm bg-[#f59e0b] text-[#0f172a] px-3 py-1 rounded-xl font-black">
                  מק״ט: {currentProduct.sku}
                </span>
              </div>

              <div className="flex-1 min-h-0 grid grid-cols-12 gap-6 items-center py-2 overflow-hidden">
                <div className="col-span-5 h-full max-h-[270px]">
                  <SlideProductMediaStage
                    product={currentProduct}
                    autoplayVideo={autoplayProductVideo}
                    variant="widescreen"
                  />
                </div>

                <div className="col-span-7 flex flex-col justify-center gap-3 min-h-0 overflow-hidden">
                  <h2 className="text-2xl lg:text-3xl xl:text-4xl font-black text-white leading-tight line-clamp-2 shrink-0">
                    {currentProduct.name}
                  </h2>

                  {currentProduct.slangKeywords && (
                    <p className="text-sm text-slate-200 leading-relaxed line-clamp-2 shrink-0">
                      {currentProduct.slangKeywords}
                    </p>
                  )}

                  {/* Button-free Rotating Segmented Marketing Slogan Layer */}
                  <ProductMarketingSloganOverlay product={currentProduct} variant="widescreen" />
                </div>
              </div>

              <div className="shrink-0 grid grid-cols-3 gap-3 pt-3 border-t border-white/15 relative z-10">
                <div className="rounded-2xl bg-[#0f172a]/70 backdrop-blur-md border border-white/15 p-3 text-center">
                  <span className="text-xs text-slate-300 block">יחידה ומשקל</span>
                  <span className="text-base font-black text-white tabular-nums">
                    {currentProduct.unitLabel}
                    {currentProduct.unitWeightKg ? ` · ${currentProduct.unitWeightKg} ק״ג` : ""}
                  </span>
                </div>
                <div className="rounded-2xl bg-[#0f172a]/70 backdrop-blur-md border border-white/15 p-3 text-center">
                  <span className="text-xs text-slate-300 block">סיווג פקדון</span>
                  <span className="text-base font-black text-white truncate block">
                    {currentProduct.deposit || "ללא"}
                  </span>
                </div>
                <div className="rounded-2xl bg-[#0f172a]/70 backdrop-blur-md border border-white/15 p-3 text-center">
                  <span className="text-xs text-slate-300 block">מחסן איסוף</span>
                  <span className="text-base font-black text-white truncate block">
                    {currentProduct.preferredWarehouse}
                  </span>
                </div>
              </div>
            </div>

            <div className="col-span-4 flex flex-col justify-between rounded-3xl border border-white/15 bg-[#0f172a]/70 backdrop-blur-md p-7 text-center text-white">
              <div className="space-y-2">
                <h3 className="text-2xl font-black text-white">סרוק עכשיו למפרט מלא</h3>
                <p className="text-xs text-slate-400">
                  גישה ישירה למפרט טכני, פקדון והוספה להזמנה בוואטסאפ
                </p>
              </div>

              <div className="my-auto flex flex-col items-center justify-center">
                <div className="rounded-3xl bg-white p-5 shadow-2xl flex items-center justify-center">
                  {isClient ? (
                    <QRCodeSVG value={qrUrl} size={220} level="Q" includeMargin={false} />
                  ) : (
                    <div className="size-[220px] rounded-2xl bg-neutral-100 flex items-center justify-center">
                      <QrCode className="size-16 opacity-40" />
                    </div>
                  )}
                </div>
                <span className="text-xs text-[#f59e0b] mt-3 font-mono font-bold">
                  מק״ט {currentProduct.sku} · {selectedScreen}
                </span>
              </div>

              <div className="rounded-2xl bg-[#121B2B]/75 backdrop-blur-md border border-white/15 p-3.5 text-right flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <NoaAvatar size={36} showOnlineStatus={true} />
                  <div>
                    <p className="text-xs font-bold text-white">נועה · שירות סבן</p>
                    <p className="text-[11px] text-emerald-400">מחוברת בדלפק</p>
                  </div>
                </div>
                <a
                  href={whatsappLink(
                    `שלום, אני מול מסך השילוט לגבי ${currentProduct.name} (מק״ט ${currentProduct.sku}).`,
                    whatsappNumber,
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-[#047857] text-white text-xs font-bold flex items-center gap-1"
                >
                  <MessageCircle className="size-3.5" />
                  <span>וואטסאפ</span>
                </a>
              </div>
            </div>
          </main>
        )}

        <footer className="relative z-10 w-full px-8 py-2.5 bg-[#070D18]/75 backdrop-blur-md text-slate-300 border-t border-white/15 flex items-center justify-between text-xs shrink-0">
          <span className="font-bold text-white">
            ח. סבן (1994) בע״מ • סניף החרש 10: 09-7402575 • סניף התלמיד 6: 09-7602010
          </span>
          <span className="text-slate-400 tabular-nums">
            מוצר {currentIndex + 1} מתוך {products.length} ({slideDurationSec} שניות לשקופית)
          </span>
        </footer>
      </div>
    );
  }

  // Standard TV Lobby Mode
  if (!currentProduct || isLoading) {
    return (
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 flex flex-col items-center justify-center min-h-[460px]">
        <div className="rounded-3xl border border-slate-200 bg-white p-10 max-w-md w-full text-center space-y-4 shadow-sm">
          <div className="size-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto animate-pulse">
            <Package className="size-8" />
          </div>
          <h3 className="text-xl font-bold text-slate-900">טוען קטלוג מוצרים מלא</h3>
          <p className="text-sm text-slate-500">
            שולף את כל המוצרים החיים מטאב מילון_לוגיסט ומאגר_מדיה...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col justify-between gap-6">
      <div
        key={currentProduct.sku + "-" + currentIndex}
        className={`grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch ${currentTransition.className}`}
      >
        {/* Left 7 Columns: Product Stage */}
        <div className="lg:col-span-7 flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm gap-5">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <span className="font-bold text-slate-900">{currentProduct.category}</span>
              <span>·</span>
              <span>{currentProduct.preferredWarehouse}</span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <Link
                to="/monitorsanywhere"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-[#f59e0b] px-3 py-1.5 text-xs font-bold transition-colors"
                title="פתח מסך שילוט 24/7 להטמעה ב-MonitorsAnywhere"
              >
                <MonitorPlay className="size-3.5" />
                <span>MonitorsAnywhere 24/7</span>
              </Link>
              <Link
                to="/monitorsanywhere/admin"
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 border border-amber-500/35 px-3 py-1.5 text-xs font-bold transition-colors"
                title="סטודיו ניהול מאחורי הקלעים לשילוט MonitorsAnywhere"
              >
                <span>סטודיו ניהול</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  const magicUrl = `${CANONICAL_ORIGIN}/monitorsanywhere`;
                  void navigator.clipboard?.writeText(magicUrl).then(() => {
                    setCopiedMagicLink(true);
                    setTimeout(() => setCopiedMagicLink(false), 2000);
                  });
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#047857] border border-emerald-200 px-2.5 py-1.5 text-xs font-bold cursor-pointer"
                title="העתק לינק קסם להטמעה ב-MonitorsAnywhere"
              >
                {copiedMagicLink ? (
                  <>
                    <Check className="size-3.5" />
                    <span>הלינק הועתק</span>
                  </>
                ) : (
                  <>
                    <Copy className="size-3.5" />
                    <span>העתק לינק קסם</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onOpenWidescreen}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 px-3 py-1.5 text-xs font-bold cursor-pointer"
              >
                <Maximize2 className="size-3.5" />
                <span>מסך רחב</span>
              </button>
              <span className="font-mono text-xs bg-[#0f172a] text-[#f59e0b] px-3 py-1.5 rounded-xl font-bold">
                מק״ט: {currentProduct.sku}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
            <div className="sm:col-span-5">
              <SlideProductMediaStage
                product={currentProduct}
                autoplayVideo={autoplayProductVideo}
                variant="tv"
              />
            </div>

            <div className="sm:col-span-7 space-y-3">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0f172a] leading-tight">
                {currentProduct.name}
              </h2>
              {currentProduct.slangKeywords && (
                <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
                  {currentProduct.slangKeywords}
                </p>
              )}

              {/* Button-free Rotating Segmented Marketing Slogan Layer */}
              <ProductMarketingSloganOverlay product={currentProduct} variant="tv" />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100">
            <div className="rounded-2xl bg-[#f8fafc] border border-slate-200 p-3 text-center">
              <span className="text-[11px] text-slate-500 block">יחידה ומשקל</span>
              <span className="text-sm font-bold text-slate-900 tabular-nums">
                {currentProduct.unitLabel}
                {currentProduct.unitWeightKg ? ` · ${currentProduct.unitWeightKg} ק״ג` : ""}
              </span>
            </div>

            <div className="rounded-2xl bg-[#f8fafc] border border-slate-200 p-3 text-center">
              <span className="text-[11px] text-slate-500 block">אריזה ופיקדון</span>
              <span className="text-sm font-bold text-slate-900 truncate block">
                {currentProduct.deposit || "ללא"}
              </span>
            </div>

            <div className="col-span-2 sm:col-span-1 rounded-2xl bg-[#f8fafc] border border-slate-200 p-3 text-center">
              <span className="text-[11px] text-slate-500 block">שיבוץ הובלה</span>
              <span className="text-sm font-bold text-slate-900 truncate block">
                {currentProduct.driver || "זמין במלאי"}
              </span>
            </div>
          </div>

          {currentProduct.techSpec && (
            <div className="rounded-2xl bg-slate-900 text-slate-100 p-3.5 flex items-center justify-between gap-3 flex-wrap">
              <p className="text-xs text-slate-200 line-clamp-2 flex-1">
                <strong className="text-[#f59e0b] ml-1.5">מפרט טכני:</strong>
                {currentProduct.techSpec}
              </p>
              <span className="text-xs font-bold text-[#0f172a] bg-[#f59e0b] px-3 py-1 rounded-xl flex items-center gap-1 shrink-0">
                <PhoneCall className="size-3.5" />
                <span>זמין בדלפק</span>
              </span>
            </div>
          )}
        </div>

        {/* Right 5 Columns: QR Scanner Card */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-3xl border border-slate-800 bg-[#0f172a] text-white p-6 sm:p-7 text-center gap-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#f59e0b]">
              <QrCode className="size-4" />
              <span>סריקה מהירה בנייד</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-white">סרוק למפרט והזמנה ללא מחיר</h3>
            <p className="text-xs text-slate-400">
              כיוון מצלמה לקוד לגישה ישירה למפרט, פקדון והוספה לרשימת הוואטסאפ
            </p>
          </div>

          <div className="flex flex-col items-center justify-center">
            <div className="rounded-3xl bg-white p-4 shadow-xl flex items-center justify-center">
              {isClient ? (
                <QRCodeSVG value={qrUrl} size={200} level="Q" includeMargin={false} />
              ) : (
                <div className="size-[200px] rounded-2xl bg-neutral-100 flex items-center justify-center">
                  <QrCode className="size-14 opacity-40" />
                </div>
              )}
            </div>
            <span className="text-xs text-[#f59e0b] mt-3 font-mono font-bold">
              מק״ט: {currentProduct.sku} · {selectedScreen}
            </span>
          </div>

          <div className="space-y-2.5 text-right">
            <Link
              to="/product/$sku"
              params={{ sku: currentProduct.sku }}
              className="w-full h-12 rounded-2xl font-bold bg-[#047857] hover:bg-emerald-800 text-white flex items-center justify-center gap-2 transition-colors"
            >
              <Smartphone className="size-4" />
              <span>פתח דף שילוט מוצר (QR)</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom TV Carousel Controls with Windowed Thumbnails & Quick SKU Jump */}
      <div className="flex flex-col gap-3 bg-white border border-slate-200 rounded-3xl p-4 shadow-xs">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={onPrev}
              className="size-10 rounded-xl"
              title="שקופית קודמת"
            >
              <ArrowRight className="size-4" />
            </Button>

            <Button
              variant="outline"
              size="icon"
              onClick={onTogglePause}
              className="size-10 rounded-xl"
              title={isPaused ? "הפעל רוטציה אוטומטית" : "עצור רוטציה"}
            >
              {isPaused ? <Play className="size-4 text-[#047857]" /> : <Pause className="size-4" />}
            </Button>

            <Button
              variant="outline"
              size="icon"
              onClick={onNext}
              className="size-10 rounded-xl"
              title="שקופית הבאה"
            >
              <ArrowLeft className="size-4" />
            </Button>

            <span className="text-xs font-bold text-slate-700 mr-2 tabular-nums">
              מוצר {currentIndex + 1} מתוך {products.length} ({slideDurationSec} שניות לשקופית)
            </span>
          </div>

          <form onSubmit={handleJumpSubmit} className="flex items-center gap-2">
            <div className="relative">
              <Search className="size-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={jumpQuery}
                onChange={(e) => setJumpQuery(e.target.value)}
                placeholder={`קפוץ למק״ט מתוך ${products.length}...`}
                className="h-9 w-48 sm:w-60 pr-8 pl-3 rounded-xl border border-slate-200 bg-[#f8fafc] text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#047857]"
              />
            </div>
            <button
              type="submit"
              className="h-9 px-3 rounded-xl bg-[#0f172a] text-white text-xs font-bold hover:bg-slate-800 cursor-pointer"
            >
              הצג
            </button>
          </form>
        </div>

        {/* Windowed 10-item Slide Indicators */}
        <div className="flex items-center gap-2 overflow-x-auto py-1">
          {windowedThumbs.map(({ product: p, index: idx }) => (
            <button
              key={`${p.sku}-${idx}`}
              type="button"
              onClick={() => onSelectProduct(idx)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors shrink-0 cursor-pointer ${
                idx === currentIndex
                  ? "bg-[#0f172a] text-[#f59e0b] border-[#0f172a]"
                  : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
              }`}
            >
              <span className="font-mono tabular-nums">{p.sku}</span>
              <span className="truncate max-w-[110px]">{p.name}</span>
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}
