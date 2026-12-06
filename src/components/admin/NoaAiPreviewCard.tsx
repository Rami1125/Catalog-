import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Film,
  Image as ImageIcon,
  Loader2,
  MapPin,
  Save,
  ShieldCheck,
  Truck,
  Weight,
  Wrench,
} from "lucide-react";
import { useEffect, useState } from "react";
import { buildNoaAiPreviewData, computeProductMetrics } from "@/lib/enrichment-metrics";
import type { Product } from "@/lib/sku";

interface NoaAiPreviewCardProps {
  product: Product;
  catalog: Product[];
  onSaveDirect: (payload: {
    sku: string;
    weightKg: number;
    enrichedText: string;
    complementarySkus: string[];
    imageUrl: string;
    videoUrl: string;
  }) => Promise<boolean>;
  onSelectSku: (sku: string) => void;
}

function getCombinedEditableText(p: Product): string {
  const slang = (p.slangKeywords || "").trim();
  const tech = (p.techSpec || "").trim();
  if (slang && tech) return `${slang} | מידע טכני: ${tech}`;
  if (tech) return `| מידע טכני: ${tech}`;
  return slang;
}

export function NoaAiPreviewCard({
  product,
  catalog,
  onSaveDirect,
  onSelectSku,
}: NoaAiPreviewCardProps) {
  const metrics = computeProductMetrics(product, catalog);
  const noaPreview = buildNoaAiPreviewData(product, catalog);

  const [weightKg, setWeightKg] = useState<number>(product.unitWeightKg ?? 0);
  const [imageUrl, setImageUrl] = useState<string>(
    product.hasRealImage && product.image ? product.image : "",
  );
  const [videoUrl, setVideoUrl] = useState<string>(product.videoUrl || product.mediaUrl || "");
  const [enrichedText, setEnrichedText] = useState<string>(getCombinedEditableText(product));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setWeightKg(product.unitWeightKg ?? 0);
    setImageUrl(product.hasRealImage && product.image ? product.image : "");
    setVideoUrl(product.videoUrl || product.mediaUrl || "");
    setEnrichedText(getCombinedEditableText(product));
  }, [product]);

  const handleSave = async () => {
    setSaving(true);
    await onSaveDirect({
      sku: product.sku,
      weightKg,
      enrichedText,
      complementarySkus: metrics.verifiedComplementary.map((v) => v.sku),
      imageUrl,
      videoUrl,
    });
    setSaving(false);
  };

  const scoreTone =
    metrics.score >= 80
      ? "bg-[#047857] text-white"
      : metrics.score >= 50
        ? "bg-[#f59e0b] text-[#0f172a]"
        : "bg-rose-600 text-white";

  return (
    <div className="space-y-4">
      {/* 5-Pillar Professionalism Score Breakdown */}
      <div className="rounded-3xl bg-white border border-slate-200 p-4 space-y-3">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <span className="text-[11px] font-bold text-slate-500 block">
              מדד מקצועיות מוצר בזמן אמת (מילון_לוגסטי)
            </span>
            <h3 className="text-base font-black text-[#0f172a]">
              {product.name}{" "}
              <span className="font-mono text-xs text-slate-500">({product.sku})</span>
            </h3>
          </div>
          <span className={`px-3 py-1.5 rounded-2xl text-sm font-black tabular-nums ${scoreTone}`}>
            {metrics.score}% מקצועיות
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px]">
          {[
            { label: "1. משקל + 5 טון", val: metrics.breakdown.weightScore, max: 20 },
            { label: "2. יישום ובטיחות", val: metrics.breakdown.applicationScore, max: 20 },
            { label: "3. סלנג/ערבית/משלים", val: metrics.breakdown.slangAndCompScore, max: 20 },
            { label: "4. מדיה (תמונה/וידאו)", val: metrics.breakdown.mediaScore, max: 20 },
            { label: "5. מפרט טכני וכיסוי", val: metrics.breakdown.specScore, max: 20 },
          ].map((pillar) => (
            <div
              key={pillar.label}
              className={`rounded-xl border p-2 ${
                pillar.val >= pillar.max
                  ? "bg-emerald-50/70 border-emerald-200 text-emerald-900"
                  : pillar.val > 0
                    ? "bg-amber-50/70 border-amber-200 text-amber-900"
                    : "bg-rose-50/60 border-rose-200 text-rose-900"
              }`}
            >
              <span className="block font-bold truncate">{pillar.label}</span>
              <strong className="font-mono tabular-nums text-xs">
                {pillar.val}/{pillar.max}
              </strong>
            </div>
          ))}
        </div>
      </div>

      {/* Live "Noa AI" Contractor Chat Preview */}
      <div className="rounded-3xl bg-[#0f172a] text-white border border-slate-800 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="size-8 rounded-xl bg-[#f59e0b] text-[#0f172a] flex items-center justify-center">
              <Bot className="size-4" />
            </span>
            <div>
              <h4 className="text-xs font-black">
                תצוגה מקדימה חיה — איך &quot;נועה AI&quot; תציג מוצר זה
              </h4>
              <p className="text-[11px] text-slate-400">מענה קבלנים בזמן אמת (ללא מחירים)</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-[11px]">
            <span
              className={`px-2 py-0.5 rounded-lg inline-flex items-center gap-1 font-bold ${
                metrics.flags.hasImage
                  ? "bg-emerald-500/20 text-emerald-300"
                  : "bg-slate-800 text-slate-400"
              }`}
            >
              <ImageIcon className="size-3" />
              <span>{metrics.flags.hasImage ? "תמונה תקינה" : "חסרה תמונה"}</span>
            </span>
            <span
              className={`px-2 py-0.5 rounded-lg inline-flex items-center gap-1 font-bold ${
                metrics.flags.hasVideo
                  ? "bg-emerald-500/20 text-emerald-300"
                  : "bg-slate-800 text-slate-400"
              }`}
            >
              <Film className="size-3" />
              <span>{metrics.flags.hasVideo ? "סרטון פעיל" : "אין סרטון"}</span>
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-3.5 space-y-2.5 text-xs">
          <p className="text-slate-200 leading-relaxed">
            שלום! עבור <strong className="text-white">{noaPreview.productName}</strong> (מק״ט{" "}
            <span className="font-mono text-[#f59e0b]">{noaPreview.sku}</span>):
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="rounded-xl bg-slate-800/70 p-2.5 space-y-0.5">
              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                <MapPin className="size-3 text-[#f59e0b]" /> סניף איסוף
              </span>
              <p className="font-bold text-slate-100">{noaPreview.branchLabel}</p>
            </div>
            <div className="rounded-xl bg-slate-800/70 p-2.5 space-y-0.5">
              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                <Weight className="size-3 text-emerald-400" /> משקל ליחידה
              </span>
              <p className="font-bold text-slate-100">{noaPreview.weightLabel}</p>
            </div>
          </div>

          <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-2.5 text-[11px] text-amber-200 flex items-start gap-2">
            <Truck className="size-4 text-[#f59e0b] shrink-0 mt-0.5" />
            <span>{noaPreview.fiveTonRule}</span>
          </div>

          <div className="space-y-1.5 text-[11px] text-slate-300">
            <p className="flex items-start gap-1.5">
              <Wrench className="size-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-white">יישום והכנת תשתית:</strong>{" "}
                {noaPreview.applicationSummary}
              </span>
            </p>
            <p className="flex items-start gap-1.5">
              <ShieldCheck className="size-3.5 text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-white">בטיחות ותקן:</strong> {noaPreview.safetySummary}
              </span>
            </p>
          </div>

          <div className="pt-1 border-t border-slate-800 space-y-1.5">
            <span className="text-[11px] font-bold text-slate-400 block">
              מוצרים משלימים מאומתים מתוך מילון_לוגיסט:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {metrics.verifiedComplementary.length > 0 ? (
                metrics.verifiedComplementary.map((comp) => (
                  <button
                    key={comp.sku}
                    type="button"
                    onClick={() => onSelectSku(comp.sku)}
                    className="px-2 py-1 rounded-lg bg-[#047857]/30 border border-emerald-500/40 text-emerald-200 text-[11px] font-bold hover:bg-[#047857]/50 cursor-pointer"
                  >
                    {comp.tag}
                  </button>
                ))
              ) : (
                <span className="text-[11px] text-amber-300">
                  טרם הוגדרו מק״טים משלימים מאומתים
                </span>
              )}
              {metrics.unverifiedSkus.map((badSku) => (
                <span
                  key={badSku}
                  className="px-2 py-1 rounded-lg bg-rose-500/20 border border-rose-400/40 text-rose-200 text-[11px] font-bold inline-flex items-center gap-1"
                >
                  <AlertTriangle className="size-3" /> מק״ט {badSku} לא קיים בגליון
                </span>
              ))}
            </div>
            {noaPreview.arabicTerms.length > 0 && (
              <p className="text-[11px] text-slate-400">
                מילות חיפוש בערבית: {noaPreview.arabicTerms.join(" · ")}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Inline Quick Editor & Direct Save to מילון_לוגסטי */}
      <div className="rounded-3xl bg-white border border-slate-200 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h4 className="text-xs font-black text-[#0f172a]">
            עריכה ישירה ושמירה בזמן אמת ל-מילון_לוגיסט
          </h4>
          <button
            type="button"
            onClick={() => void handleSave()}
            disabled={saving || !enrichedText.trim()}
            className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#047857] hover:bg-emerald-800 disabled:opacity-50 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
          >
            {saving ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
            <span>שמור ישירות ל-מילון_לוגיסט (בזמן אמת)</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div>
            <label
              htmlFor="direct-weight-kg"
              className="text-[11px] font-bold text-slate-600 block mb-1"
            >
              משקל יח׳ (ק״ג)
            </label>
            <input
              id="direct-weight-kg"
              type="number"
              step="0.1"
              min="0"
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value) || 0)}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs font-bold tabular-nums"
            />
          </div>
          <div>
            <label
              htmlFor="direct-image-url"
              className="text-[11px] font-bold text-slate-600 block mb-1"
            >
              imageUrl (תמונת יצרן)
            </label>
            <input
              id="direct-image-url"
              type="url"
              dir="ltr"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://..."
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs"
            />
          </div>
          <div>
            <label
              htmlFor="direct-video-url"
              className="text-[11px] font-bold text-slate-600 block mb-1"
            >
              videoUrl (סרטון הדרכה)
            </label>
            <input
              id="direct-video-url"
              type="url"
              dir="ltr"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://..."
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="direct-enriched-text"
            className="text-[11px] font-bold text-slate-600 block mb-1"
          >
            סלנג ומילות מפתח לנרמול AI + מידע טכני (עמודה E)
          </label>
          <textarea
            id="direct-enriched-text"
            rows={4}
            value={enrichedText}
            onChange={(e) => setEnrichedText(e.target.value)}
            placeholder="סלנג עברית וערבית | מידע טכני: תקן, כיסוי, יישום, משלימים [שם | מק״ט: XXXX]..."
            className="w-full rounded-xl border border-slate-200 p-2.5 text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#047857]"
          />
        </div>

        {metrics.isEnrichedSuccess && (
          <p className="text-[11px] font-bold text-[#047857] flex items-center gap-1">
            <CheckCircle2 className="size-3.5" />
            <span>פריט זה עומד בכל קריטריוני ההעשרה המרכזיים במילון_לוגיסט</span>
          </p>
        )}
      </div>
    </div>
  );
}
