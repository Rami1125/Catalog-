import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Film,
  Layers,
  Maximize2,
  MessageCircle,
  Minimize2,
  Package,
  Pause,
  PhoneCall,
  Play,
  QrCode,
  Search,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useMemo, useState } from "react";

import { NoaAvatar } from "@/components/noa/NoaAvatar";
import { SabanLogo } from "@/components/brand/SabanLogo";
import { Button } from "@/components/ui/button";
import { whatsappLink } from "@/lib/counter-dispatch";
import type { Product } from "@/lib/products";
import type { LobbyVideoItem, VideoLibrarySettings } from "@/types/video";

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
  products: Product[];
  currentIndex: number;
  isLoading: boolean;
  isPaused: boolean;
  progress: number;
  selectedScreen: string;
  isClient: boolean;
  consecutiveProductCount: number;
  videoSettings: VideoLibrarySettings;
  onTogglePause: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSelectProduct: (index: number) => void;
  onExitWidescreen: () => void;
  onOpenWidescreen: () => void;
  onOpenVideoLibrary: () => void;
  onManualTriggerCommercial: () => void;
}

export function LobbyTvView({
  mode,
  products,
  currentIndex,
  isLoading,
  isPaused,
  progress,
  selectedScreen,
  isClient,
  consecutiveProductCount,
  videoSettings,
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
  const currentProduct = products[currentIndex] ?? products[0];
  const slideDurationSec = currentProduct?.displayDuration || 25;
  const currentTransition =
    SLIDE_TRANSITION_EFFECTS[currentIndex % SLIDE_TRANSITION_EFFECTS.length]!;

  const qrUrl = useMemo(() => {
    if (!currentProduct) return "";
    const origin =
      isClient && typeof window !== "undefined"
        ? window.location.origin
        : "https://saban-smart-signage.vercel.app";
    return `${origin}/product/${currentProduct.sku}?source=lobby_qr&warehouse=auto&screen_id=${encodeURIComponent(
      selectedScreen,
    )}`;
  }, [isClient, currentProduct, selectedScreen]);

  // Windowed thumbnail slice (max 10 items) so 2,180+ products stay fast in DOM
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

  if (mode === "widescreen") {
    return (
      <div
        dir="rtl"
        className="fixed inset-0 w-screen h-screen bg-[#0B1320] text-slate-100 flex flex-col justify-between overflow-hidden select-none font-sans z-50"
      >
        <header className="w-full px-8 py-3.5 flex items-center justify-between border-b border-white/10 bg-[#0B1320]/95 backdrop-blur-md shadow-lg shrink-0">
          <div className="flex items-center gap-5">
            <SabanLogo size="md" showTagline={true} />
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 bg-slate-900/90 border border-slate-700/80 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-300">
              <Clock className="size-3.5 text-[#F97316]" />
              <span>
                מעברון בעוד{" "}
                <strong className="text-[#F97316]">
                  {Math.max(1, (videoSettings.videoIntervalSlides || 3) - consecutiveProductCount)}
                </strong>{" "}
                שקופיות
              </span>
            </div>

            <button
              type="button"
              onClick={onOpenVideoLibrary}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-white hover:text-[#F97316] bg-slate-800/80 hover:bg-slate-700 border border-slate-700 transition-colors cursor-pointer"
            >
              <Film className="size-3.5 text-[#F97316]" />
              <span>סרטונים</span>
            </button>

            <button
              type="button"
              onClick={onManualTriggerCommercial}
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#F97316]/20 hover:bg-[#F97316]/30 text-[#F97316] border border-[#F97316]/40 transition-colors cursor-pointer"
            >
              <Play className="size-3 fill-[#F97316]" />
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

            <div className="text-left font-mono text-xs font-bold bg-black text-[#F97316] border border-[#F97316]/30 px-3 py-1.5 rounded-xl tabular-nums">
              {products.length > 0 ? `${currentIndex + 1} / ${products.length}` : "—"}
            </div>
          </div>
        </header>

        <div className="w-full h-1.5 bg-slate-800 overflow-hidden shrink-0">
          <div
            className="h-full bg-gradient-to-r from-[#F97316] via-amber-400 to-[#EA580C] transition-all duration-100 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>

        {(!currentProduct || isLoading) && (
          <main className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-[#0B1320]">
            <div className="size-20 rounded-3xl bg-[#F97316]/10 text-[#F97316] flex items-center justify-center animate-pulse mb-6 border border-[#F97316]/30">
              <Package className="size-10" />
            </div>
            <h2 className="text-2xl font-black text-white">טוען נתונים חיים ממילון לוגיסט...</h2>
          </main>
        )}

        {currentProduct && !isLoading && (
          <main
            key={currentProduct.sku + "-" + currentIndex}
            className={`flex-1 px-8 py-5 grid grid-cols-12 gap-7 items-stretch min-h-0 overflow-hidden ${currentTransition.className} relative bg-[#0B1320]`}
          >
            <div className="col-span-8 flex flex-col justify-between rounded-3xl border border-white/10 bg-[#121B2B] p-7 shadow-2xl relative overflow-hidden text-white">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 text-xs text-slate-300">
                  <span className="font-bold text-[#F97316]">{currentProduct.category}</span>
                  <span>·</span>
                  <span>{currentProduct.preferredWarehouse}</span>
                </div>

                <span className="font-mono text-sm bg-[#F97316] text-[#0B1320] px-3 py-1 rounded-xl font-black">
                  מק״ט: {currentProduct.sku}
                </span>
              </div>

              <div className="my-auto grid grid-cols-12 gap-7 items-center py-3">
                <div className="col-span-5 flex items-center justify-center p-6 rounded-2xl bg-white border border-white/10 shadow-2xl min-h-[280px]">
                  <img
                    src={currentProduct.image || "/assets/product-adhesive-bag.jpg"}
                    alt={currentProduct.name}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      const target = e.currentTarget;
                      if (!target.src.includes("/assets/product-adhesive-bag.jpg")) {
                        target.src = "/assets/product-adhesive-bag.jpg";
                      }
                    }}
                    className="max-h-[260px] w-auto object-contain"
                  />
                </div>

                <div className="col-span-7 space-y-4">
                  <h2 className="text-3xl lg:text-4xl font-black text-white leading-tight">
                    {currentProduct.name}
                  </h2>

                  {currentProduct.slangKeywords && (
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {currentProduct.slangKeywords}
                    </p>
                  )}

                  <div className="rounded-2xl bg-[#0B1320] text-white p-5 border border-white/15 space-y-1.5">
                    <span className="text-xs font-bold text-[#F97316] block">
                      מחיר ומבצעי קבלנים בדלפק:
                    </span>
                    <div className="flex items-baseline gap-3 flex-wrap">
                      <span className="text-3xl font-black text-[#F97316]">שאל את הדלפק</span>
                      <span className="text-sm text-slate-300">
                        {currentProduct.unitLabel}{" "}
                        {currentProduct.unitWeight ? `(${currentProduct.unitWeight})` : ""}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-3 border-t border-white/10">
                <div className="rounded-2xl bg-[#0B1320]/80 border border-white/10 p-3 text-center">
                  <span className="text-xs text-slate-400 block">יחידה ומשקל</span>
                  <span className="text-base font-black text-white tabular-nums">
                    {currentProduct.unitLabel}
                    {currentProduct.unitWeightKg ? ` · ${currentProduct.unitWeightKg} ק״ג` : ""}
                  </span>
                </div>
                <div className="rounded-2xl bg-[#0B1320]/80 border border-white/10 p-3 text-center">
                  <span className="text-xs text-slate-400 block">סיווג פקדון</span>
                  <span className="text-base font-black text-white truncate block">
                    {currentProduct.deposit || "ללא"}
                  </span>
                </div>
                <div className="rounded-2xl bg-[#0B1320]/80 border border-white/10 p-3 text-center">
                  <span className="text-xs text-slate-400 block">מחסן איסוף</span>
                  <span className="text-base font-black text-white truncate block">
                    {currentProduct.preferredWarehouse}
                  </span>
                </div>
              </div>
            </div>

            <div className="col-span-4 flex flex-col justify-between rounded-3xl border border-white/10 bg-[#0B1320] p-7 text-center text-white">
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
                <span className="text-xs text-[#F97316] mt-3 font-mono font-bold">
                  מק״ט {currentProduct.sku} · {selectedScreen}
                </span>
              </div>

              <div className="rounded-2xl bg-[#121B2B] border border-white/10 p-3.5 text-right flex items-center justify-between gap-3">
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
                    "972508861080",
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-[#059669] text-white text-xs font-bold flex items-center gap-1"
                >
                  <MessageCircle className="size-3.5" />
                  <span>וואטסאפ</span>
                </a>
              </div>
            </div>
          </main>
        )}

        <footer className="w-full px-8 py-2.5 bg-[#070D18] text-slate-300 border-t border-white/10 flex items-center justify-between text-xs shrink-0">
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

            <div className="flex items-center gap-2">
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
            <div className="sm:col-span-5 flex items-center justify-center p-5 rounded-2xl bg-[#f8fafc] border border-slate-200 min-h-[240px]">
              <img
                src={currentProduct.image || "/assets/product-adhesive-bag.jpg"}
                alt={currentProduct.name}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.src.includes("/assets/product-adhesive-bag.jpg")) {
                    target.src = "/assets/product-adhesive-bag.jpg";
                  }
                }}
                className="max-h-56 w-auto object-contain"
              />
            </div>

            <div className="sm:col-span-7 space-y-3">
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0f172a] leading-tight">
                {currentProduct.name}
              </h2>
              {currentProduct.slangKeywords && (
                <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                  {currentProduct.slangKeywords}
                </p>
              )}

              <div className="rounded-2xl bg-[#0f172a] text-white p-4 space-y-1">
                <span className="text-xs font-bold text-[#f59e0b] block">
                  מחיר ומבצעי קבלנים בדלפק:
                </span>
                <div className="flex items-baseline gap-2.5 flex-wrap">
                  <span className="text-2xl font-black text-[#f59e0b]">שאל את הדלפק</span>
                  <span className="text-xs text-slate-300">
                    ל{currentProduct.unitLabel}{" "}
                    {currentProduct.unitWeight ? `(${currentProduct.unitWeight})` : ""}
                  </span>
                </div>
              </div>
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
                <span>שאל את הנציג</span>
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
              className="w-full h-12 rounded-2xl font-bold bg-[#059669] hover:bg-emerald-700 text-white flex items-center justify-center gap-2 transition-colors"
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
              {isPaused ? <Play className="size-4 text-[#059669]" /> : <Pause className="size-4" />}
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

          {/* Quick Jump to SKU/Name out of all 2,180+ products */}
          <form onSubmit={handleJumpSubmit} className="flex items-center gap-2">
            <div className="relative">
              <Search className="size-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={jumpQuery}
                onChange={(e) => setJumpQuery(e.target.value)}
                placeholder={`קפוץ למק״ט מתוך ${products.length}...`}
                className="h-9 w-48 sm:w-60 pr-8 pl-3 rounded-xl border border-slate-200 bg-[#f8fafc] text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#059669]"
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
