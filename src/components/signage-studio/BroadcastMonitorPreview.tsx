import { Eye, Film, MonitorPlay, Play, RefreshCw, Sparkles, Tag } from "lucide-react";
import { useEffect, useState } from "react";

import { SlideProductMediaStage } from "@/components/signage/SlideProductMediaStage";
import {
  resolveEnterTransitionClass,
  resolveExitTransitionClass,
  type SignageStudioConfig,
} from "@/lib/signageConfig";
import type { Product } from "@/lib/sku";
import type { LobbyVideoItem } from "@/types/video";

interface BroadcastMonitorPreviewProps {
  config: SignageStudioConfig;
  previewMode: "slide" | "potm" | "promo" | "video";
  previewProduct?: Product;
  previewVideo?: LobbyVideoItem;
  onChangePreviewMode: (mode: "slide" | "potm" | "promo" | "video") => void;
  transitionTestCounter: number;
  onTriggerTransitionTest: () => void;
}

export function BroadcastMonitorPreview({
  config,
  previewMode,
  previewProduct,
  previewVideo,
  onChangePreviewMode,
  transitionTestCounter,
  onTriggerTransitionTest,
}: BroadcastMonitorPreviewProps) {
  const [phase, setPhase] = useState<"enter" | "exit">("enter");
  const [slideKey, setSlideKey] = useState(0);

  useEffect(() => {
    if (transitionTestCounter === 0) return;
    setPhase("exit");
    const t = setTimeout(() => {
      setSlideKey((k) => k + 1);
      setPhase("enter");
    }, 440);
    return () => clearTimeout(t);
  }, [transitionTestCounter]);

  const activeAnimClass =
    phase === "exit"
      ? resolveExitTransitionClass(config.exitEffect, slideKey)
      : resolveEnterTransitionClass(config.enterEffect, slideKey);

  const effectiveVideo = previewVideo || config.videos.find((v) => v.enabled) || config.videos[0];
  const isPotm = previewProduct?.signageCardType === "product_of_month";
  const isPromo = previewProduct?.signageCardType === "promo";

  return (
    <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
      {/* Studio Monitor Top Strip */}
      <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <MonitorPlay className="size-4 text-amber-600" />
          <h3 className="text-sm font-bold text-slate-900">מוניטור תצוגה מקדימה 16:9</h3>
        </div>

        <button
          type="button"
          onClick={onTriggerTransitionTest}
          className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-amber-400 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap shrink-0"
        >
          <RefreshCw className="size-3.5" />
          <span>הדגם עזיבה + עלייה</span>
        </button>
      </div>

      {/* Preview Mode Segmented Tabs */}
      <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto">
        {(
          [
            { id: "slide", label: "שקופית מוצר" },
            { id: "potm", label: "מוצר החודש" },
            { id: "promo", label: "כרטיס מבצע" },
            { id: "video", label: "סרטון מעברון" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChangePreviewMode(tab.id)}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              previewMode === tab.id
                ? "bg-white text-slate-900 border border-slate-200 shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Scaled 16:9 Broadcast Viewport */}
      <div className="p-4 bg-slate-100/80">
        <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-[#0f172a] border border-slate-800 text-white shadow-lg">
          {/* Continuous background video */}
          <video
            src={effectiveVideo?.videoSrc || "/videos/saban-builders.mp4"}
            poster="/saban-builders.jpg"
            autoPlay
            loop
            muted
            playsInline
            className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-40"
          />

          {previewMode === "video" && effectiveVideo ? (
            <div className="relative z-10 w-full h-full flex flex-col justify-between bg-slate-950/70">
              <video
                key={effectiveVideo.videoSrc}
                src={effectiveVideo.videoSrc}
                poster={effectiveVideo.posterSrc}
                autoPlay
                loop
                muted={config.videoAudioMuted}
                playsInline
                controls
                className="w-full h-full object-cover"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-slate-950 via-slate-950/70 to-transparent flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-amber-400 truncate">
                    {effectiveVideo.category} · {effectiveVideo.durationSec} שנ׳
                  </p>
                  <p className="text-sm font-black text-white truncate">{effectiveVideo.title}</p>
                </div>
                <span className="text-[11px] font-mono text-slate-300 shrink-0 tabular-nums">
                  כל {config.videoIntervalSlides} מוצרים
                </span>
              </div>
            </div>
          ) : previewProduct ? (
            <div
              key={`${previewProduct.sku}-${slideKey}`}
              className={`relative z-10 w-full h-full flex flex-col justify-between bg-[#0f172a]/70 backdrop-blur-md p-4 ${activeAnimClass}`}
            >
              {/* Top Mini Progress + Header */}
              <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
                <div className="flex items-center gap-2 text-[11px] text-slate-300 min-w-0">
                  <span className="font-black text-amber-400 shrink-0">ח. סבן 1994</span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{previewProduct.preferredWarehouse}</span>
                </div>
                <span className="font-mono text-[11px] font-bold text-amber-400 tabular-nums shrink-0">
                  מק״ט {previewProduct.sku} ·{" "}
                  {previewProduct.displayDuration || config.productDurationSec} שנ׳
                </span>
              </div>

              {/* 16:9 Stage Content */}
              <div className="flex-1 min-h-0 grid grid-cols-12 gap-3 py-2.5 items-stretch">
                <div className="col-span-7 flex flex-col justify-between gap-2 min-w-0">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {(isPotm || isPromo) && (
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-black ${
                            isPotm ? "bg-amber-400 text-slate-950" : "bg-emerald-500 text-slate-950"
                          }`}
                        >
                          {previewProduct.promoLabel || (isPotm ? "מוצר החודש" : "מוצר במבצע")}
                        </span>
                      )}
                      <span className="text-[10px] font-bold text-amber-400">
                        {previewProduct.category}
                      </span>
                    </div>

                    <h4 className="text-sm sm:text-base font-black text-white leading-tight line-clamp-2">
                      {previewProduct.customHeadline || previewProduct.name}
                    </h4>

                    <p className="text-[11px] text-slate-200 line-clamp-2 leading-snug">
                      {previewProduct.marketingPhrase ||
                        previewProduct.techSpec ||
                        previewProduct.promoDetails}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 pt-1">
                    <div className="rounded-lg bg-slate-900/75 border border-white/10 px-2 py-1.5">
                      <span className="text-[9px] text-slate-400 block">אריזה</span>
                      <span className="text-[11px] font-bold text-white truncate block tabular-nums">
                        {previewProduct.unitWeight || previewProduct.unitLabel}
                      </span>
                    </div>
                    <div className="rounded-lg bg-slate-900/75 border border-white/10 px-2 py-1.5">
                      <span className="text-[9px] text-slate-400 block">כיסוי</span>
                      <span className="text-[11px] font-bold text-white truncate block">
                        {previewProduct.coverageNote || "סטנדרט קבלנים"}
                      </span>
                    </div>
                    <div className="rounded-lg bg-slate-900/75 border border-white/10 px-2 py-1.5">
                      <span className="text-[9px] text-slate-400 block">מדיה</span>
                      <span className="text-[11px] font-bold text-amber-400 truncate block">
                        {previewProduct.videoUrl && config.autoplayProductVideo
                          ? "וידאו אוטומטי"
                          : "תמונת מוצר"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="col-span-5 min-h-0">
                  <SlideProductMediaStage
                    product={previewProduct}
                    autoplayVideo={config.autoplayProductVideo}
                    variant="kiosk"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="relative z-10 w-full h-full flex flex-col items-center justify-center p-6 text-center text-slate-300 gap-2">
              <Eye className="size-8 text-slate-500" />
              <p className="text-xs font-medium">
                {previewMode === "potm"
                  ? "בחר מוצר החודש כדי לצפות בתצוגה המקדימה"
                  : previewMode === "promo"
                    ? "צור או בחר כרטיס מוצר במבצע לצפייה"
                    : "טוען נתוני מוצר לתצוגה..."}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Clean Schedule Summary Bar */}
      <div className="px-4 py-3 border-t border-slate-200 bg-white flex items-center justify-between gap-3 text-xs text-slate-600 flex-wrap">
        <div className="flex items-center gap-2 tabular-nums">
          <Sparkles className="size-3.5 text-amber-600" />
          <span>שקופית: {config.productDurationSec} שנ׳</span>
          <span aria-hidden="true">·</span>
          <span>
            סרטון MP4:{" "}
            {config.enableVideoInterludes
              ? `כל ${config.videoIntervalSlides} מוצרים (${config.videoDurationSec} שנ׳)`
              : "מושבת"}
          </span>
        </div>

        <div className="flex items-center gap-2 text-slate-500">
          <Tag className="size-3.5" />
          <span>מוצר החודש: {config.productOfTheMonth.enabled ? "פעיל" : "כבוי"}</span>
          <span aria-hidden="true">·</span>
          <Film className="size-3.5" />
          <span className="tabular-nums">
            {config.promoCards.filter((c) => c.enabled).length} כרטיסי מבצע
          </span>
        </div>
      </div>
    </section>
  );
}
