import { Film } from "lucide-react";
import { useEffect, useState } from "react";

import { getAlternateDriveVideoUrl, normalizeVideoUrl } from "@/lib/media-repo";
import type { Product } from "@/lib/sku";

interface SlideProductMediaStageProps {
  product: Product;
  autoplayVideo?: boolean;
  variant?: "kiosk" | "widescreen" | "tv";
  muted?: boolean;
}

export function SlideProductMediaStage({
  product,
  autoplayVideo = true,
  variant = "kiosk",
  muted = true,
}: SlideProductMediaStageProps) {
  const resolvedVideoUrl = autoplayVideo
    ? normalizeVideoUrl(product.videoUrl || product.mediaUrl || "")
    : "";
  const [activeVideoSrc, setActiveVideoSrc] = useState(resolvedVideoUrl);
  const [triedAlternate, setTriedAlternate] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    setActiveVideoSrc(resolvedVideoUrl);
    setTriedAlternate(false);
    setVideoFailed(false);
  }, [product.sku, resolvedVideoUrl]);

  const showLiveVideo = Boolean(activeVideoSrc) && !videoFailed;
  const fallbackImg = product.image || "/assets/product-adhesive-bag.jpg";

  if (showLiveVideo) {
    return (
      <div
        className={`relative w-full h-full overflow-hidden flex items-center justify-center ${
          variant === "tv"
            ? "rounded-2xl bg-slate-950 border border-slate-200 min-h-[240px]"
            : "rounded-3xl bg-slate-950 border-2 border-white/20 shadow-2xl min-h-0"
        }`}
      >
        <video
          key={`${product.sku}-${activeVideoSrc}`}
          src={activeVideoSrc}
          poster={fallbackImg}
          autoPlay
          loop
          muted={muted}
          playsInline
          preload="auto"
          onError={() => {
            if (!triedAlternate) {
              const alt = getAlternateDriveVideoUrl(activeVideoSrc);
              if (alt && alt !== activeVideoSrc) {
                setTriedAlternate(true);
                setActiveVideoSrc(alt);
                return;
              }
            }
            setVideoFailed(true);
          }}
          className="w-full h-full object-cover"
        />

        {/* Subtle gradient scrim at bottom for thumbnail legibility */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent" />

        {/* Live video indicator (non-decorative informational label) */}
        <div className="pointer-events-none absolute top-3 right-3 rounded-xl bg-slate-950/75 backdrop-blur-md border border-white/15 px-2.5 py-1 text-[11px] font-bold text-[#f59e0b] flex items-center gap-1.5">
          <Film className="size-3.5" />
          <span>הדגמת מוצר בוידאו</span>
        </div>

        {/* Product thumbnail inset so packaging remains visible alongside the video */}
        <div className="pointer-events-none absolute bottom-3 left-3 size-16 lg:size-20 rounded-2xl bg-white/95 border border-white/40 p-1.5 shadow-xl flex items-center justify-center overflow-hidden">
          <img
            src={fallbackImg}
            alt={product.name}
            referrerPolicy="no-referrer"
            onError={(e) => {
              const target = e.currentTarget;
              if (!target.src.includes("/assets/product-adhesive-bag.jpg")) {
                target.src = "/assets/product-adhesive-bag.jpg";
              }
            }}
            className="max-h-full max-w-full object-contain"
          />
        </div>
      </div>
    );
  }

  if (variant === "tv") {
    return (
      <div className="w-full flex items-center justify-center p-5 rounded-2xl bg-[#f8fafc] border border-slate-200 min-h-[240px]">
        <img
          src={fallbackImg}
          alt={product.name}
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
    );
  }

  if (variant === "widescreen") {
    return (
      <div className="w-full flex items-center justify-center p-5 rounded-2xl bg-white/95 border border-white/20 shadow-2xl h-full max-h-[270px] overflow-hidden">
        <img
          src={fallbackImg}
          alt={product.name}
          referrerPolicy="no-referrer"
          onError={(e) => {
            const target = e.currentTarget;
            if (!target.src.includes("/assets/product-adhesive-bag.jpg")) {
              target.src = "/assets/product-adhesive-bag.jpg";
            }
          }}
          className="max-h-[230px] w-auto object-contain animate-kiosk-ken-burns"
        />
      </div>
    );
  }

  return (
    <div className="flex-1 rounded-3xl bg-white/95 border-4 border-white/20 shadow-2xl overflow-hidden flex items-center justify-center p-5 min-h-0">
      <img
        src={fallbackImg}
        alt={product.name}
        referrerPolicy="no-referrer"
        onError={(e) => {
          const target = e.currentTarget;
          if (!target.src.includes("/assets/product-adhesive-bag.jpg")) {
            target.src = "/assets/product-adhesive-bag.jpg";
          }
        }}
        className="max-h-full max-w-full object-contain animate-kiosk-ken-burns"
      />
    </div>
  );
}
