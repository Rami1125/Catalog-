import { Sparkles } from "lucide-react";
import { Fragment, useEffect, useMemo, useState } from "react";
import { extractProductMarketingSlogans, type Product } from "@/lib/sku";

interface ProductMarketingSloganOverlayProps {
  product: Product;
  variant?: "tv" | "widescreen" | "kiosk";
}

const HIGHLIGHT_UNIT_REGEX =
  /(\d+(?:[.,]\d+)?\s*(?:מ״ר|מ"ר|ק״ג|ק"ג|ס״מ|ס"מ|מ״מ|מ"מ|ליטר|דקות|שעות|ללוח|לוחות|לוח|שקים|שק|שכבות|יח׳|%))/g;

function renderHighlightedMarketingText(text: string) {
  const parts = text.split(HIGHLIGHT_UNIT_REGEX);
  return parts.map((part, idx) => {
    if (!part) return null;
    if (HIGHLIGHT_UNIT_REGEX.test(part)) {
      HIGHLIGHT_UNIT_REGEX.lastIndex = 0;
      return (
        <span key={idx} className="text-[#f59e0b] font-black">
          {part}
        </span>
      );
    }
    HIGHLIGHT_UNIT_REGEX.lastIndex = 0;
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

/**
 * Button-free rotating segmented marketing slogan overlay tailored to the active signage product.
 * Cycles automatically between 3 product-specific 1-2 sentence slogans using staggered segment animations.
 */
export function ProductMarketingSloganOverlay({
  product,
  variant = "tv",
}: ProductMarketingSloganOverlayProps) {
  const slogans = useMemo(() => extractProductMarketingSlogans(product), [product]);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    setActiveIdx(0);
  }, [product.sku]);

  useEffect(() => {
    if (slogans.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % slogans.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [slogans.length, product.sku]);

  const currentSlogan = slogans[activeIdx % slogans.length] ?? slogans[0];
  if (!currentSlogan) return null;

  const isKiosk = variant === "kiosk";
  const isWidescreen = variant === "widescreen";

  return (
    <div
      dir="rtl"
      className={
        isKiosk
          ? "relative overflow-hidden rounded-3xl bg-slate-900/65 backdrop-blur-md border border-[#f59e0b]/40 p-4 lg:p-5 shadow-2xl space-y-2"
          : isWidescreen
            ? "relative overflow-hidden rounded-2xl bg-slate-900/65 backdrop-blur-md text-white p-4 lg:p-5 border border-[#f59e0b]/35 shadow-lg space-y-2"
            : "relative overflow-hidden rounded-2xl bg-[#0f172a] text-white p-4 sm:p-5 border border-slate-800 shadow-md space-y-2"
      }
    >
      {/* Subtle non-interactive ambient sweep accent */}
      <div
        key={`shine-${product.sku}-${currentSlogan.id}`}
        className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-sweep-shine"
      />

      {/* Segmented header badge + non-clickable sequence indicators */}
      <div
        key={`head-${product.sku}-${currentSlogan.id}`}
        className="relative z-10 flex items-center justify-between gap-3 flex-wrap"
      >
        <span
          className={`inline-flex items-center gap-1.5 rounded-lg bg-[#f59e0b]/15 border border-[#f59e0b]/35 px-2.5 py-0.5 font-black text-[#f59e0b] animate-segment-badge ${
            isKiosk ? "text-xs lg:text-sm px-3 py-1" : "text-[11px]"
          }`}
        >
          <Sparkles className={isKiosk ? "size-3.5 lg:size-4" : "size-3"} />
          <span>{currentSlogan.badge}</span>
        </span>

        <div className="flex items-center gap-1.5" aria-hidden="true">
          {slogans.map((s, idx) => (
            <span
              key={s.id}
              className={`h-1 rounded-full transition-all duration-500 ${
                idx === activeIdx % slogans.length ? "w-7 bg-[#f59e0b]" : "w-2.5 bg-slate-700"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Segment 2: Headline sentence */}
      <p
        key={`title-${product.sku}-${currentSlogan.id}`}
        className={`relative z-10 font-black text-white leading-snug animate-segment-headline line-clamp-2 ${
          isKiosk
            ? "text-lg lg:text-xl xl:text-2xl"
            : isWidescreen
              ? "text-lg xl:text-xl"
              : "text-base sm:text-lg"
        }`}
      >
        {renderHighlightedMarketingText(currentSlogan.headlineSegment)}
      </p>

      {/* Segment 3: Body marketing sentence (1-2 sentences) */}
      <p
        key={`body-${product.sku}-${currentSlogan.id}`}
        className={`relative z-10 text-slate-200 leading-relaxed animate-segment-body line-clamp-2 ${
          isKiosk
            ? "text-sm lg:text-base xl:text-lg"
            : isWidescreen
              ? "text-sm xl:text-base"
              : "text-xs sm:text-sm"
        }`}
      >
        {renderHighlightedMarketingText(currentSlogan.bodySegment)}
      </p>

      {/* Segment 4: Accent logistics/branch footer segment */}
      <div
        key={`accent-${product.sku}-${currentSlogan.id}`}
        className={`relative z-10 pt-2 border-t border-white/10 flex items-center justify-between gap-2 text-emerald-300 font-bold animate-segment-accent ${
          isKiosk ? "text-xs lg:text-sm xl:text-base" : "text-[11px] sm:text-xs"
        }`}
      >
        <span className="inline-flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-[#047857] ring-2 ring-emerald-400/40" />
          <span>{currentSlogan.accentSegment}</span>
        </span>
        <span className="font-mono text-[10px] text-slate-400">
          {product.unitLabel}
          {product.unitWeight ? ` · ${product.unitWeight}` : ""}
        </span>
      </div>
    </div>
  );
}
