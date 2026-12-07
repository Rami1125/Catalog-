import { Award, CheckCircle2, Eye, Film, Search } from "lucide-react";
import { useMemo, useState } from "react";

import { DriveUploadButton } from "@/components/signage-studio/DriveMediaUploader";
import type { ProductOfTheMonthConfig } from "@/lib/signageConfig";
import { normalizeSku, type Product } from "@/lib/sku";
import type { LobbyVideoItem } from "@/types/video";

interface ProductOfMonthBuilderProps {
  value: ProductOfTheMonthConfig;
  products: Product[];
  videos: LobbyVideoItem[];
  onChange: (next: ProductOfTheMonthConfig) => void;
  onPreview: () => void;
}

export function ProductOfMonthBuilder({
  value,
  products,
  videos,
  onChange,
  onPreview,
}: ProductOfMonthBuilderProps) {
  const [skuSearch, setSkuSearch] = useState("");

  const selectedProduct = useMemo(
    () => products.find((p) => normalizeSku(p.sku) === normalizeSku(value.sku)),
    [products, value.sku],
  );

  const matchingProducts = useMemo(() => {
    const q = skuSearch.trim().toLowerCase();
    const pool = q
      ? products.filter(
          (p) =>
            p.sku.toLowerCase().includes(q) ||
            p.name.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q),
        )
      : products;
    return pool.slice(0, 12);
  }, [products, skuSearch]);

  const handleSelectProduct = (prod: Product) => {
    onChange({
      ...value,
      enabled: true,
      sku: prod.sku,
      customHeadline: prod.name,
      customSummary:
        prod.techSpec ||
        prod.marketingPhrase ||
        `${prod.name} — מומלץ לעבודה מקצועית בשטח, זמין באספקה מיידית.`,
      imageUrl: prod.image || value.imageUrl || "",
      videoUrl: prod.videoUrl || value.videoUrl || "",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Control */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-amber-500/15 text-amber-700 flex items-center justify-center shrink-0">
            <Award className="size-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">כלי עזר · מוצר החודש</h2>
            <p className="text-xs text-slate-500">
              בחר מוצר מוביל מהקטלוג והפוך אותו לשקופית דגל המשולבת ברוטציה הראשית
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onPreview}
            className="px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Eye className="size-3.5" />
            <span>הצג במוניטור</span>
          </button>

          <button
            type="button"
            onClick={() => onChange({ ...value, enabled: !value.enabled })}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              value.enabled
                ? "bg-[#047857] text-white"
                : "bg-slate-200 text-slate-700 hover:bg-slate-300"
            }`}
          >
            {value.enabled ? "מוצר החודש פעיל בשידור" : "מוצר החודש מושהה"}
          </button>
        </div>
      </div>

      {/* Step 1: SKU Selector */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h3 className="text-sm font-bold text-slate-900">01. בחירת מק״ט מוביל ממילון_לוגיסט</h3>
          {selectedProduct && (
            <span className="text-xs font-semibold text-[#047857] flex items-center gap-1">
              <CheckCircle2 className="size-3.5" />
              <span className="tabular-nums">נבחר: מק״ט {selectedProduct.sku}</span>
            </span>
          )}
        </div>

        <div className="relative">
          <Search className="size-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={skuSearch}
            onChange={(e) => setSkuSearch(e.target.value)}
            placeholder="חפש לפי מק״ט, שם מוצר או קטגוריה..."
            className="w-full h-10 pr-9 pl-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-60 overflow-y-auto pr-1">
          {matchingProducts.map((prod) => {
            const isSelected = normalizeSku(prod.sku) === normalizeSku(value.sku);
            return (
              <button
                key={prod.sku}
                type="button"
                onClick={() => handleSelectProduct(prod)}
                className={`p-2.5 rounded-xl border text-right flex items-center gap-3 transition-colors cursor-pointer ${
                  isSelected
                    ? "border-amber-500 bg-amber-50/60"
                    : "border-slate-200 bg-white hover:bg-slate-50"
                }`}
              >
                <img
                  src={prod.image || "/assets/product-adhesive-bag.jpg"}
                  alt={prod.name}
                  referrerPolicy="no-referrer"
                  className="size-11 rounded-lg object-contain bg-white border border-slate-100 p-1 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                    <span className="font-mono font-bold text-slate-700 tabular-nums">
                      {prod.sku}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{prod.category}</span>
                    {prod.videoUrl && (
                      <>
                        <span aria-hidden="true">·</span>
                        <Film className="size-3 text-amber-600 shrink-0" />
                      </>
                    )}
                  </div>
                  <p className="text-xs font-bold text-slate-900 truncate">{prod.name}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Copy, Duration, Cadence & Drive Media Attachment */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <h3 className="text-sm font-bold text-slate-900">
          02. עיצוב תוכן, תזמון ומדיה מ-Google Drive
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="space-y-1.5 block">
            <span className="text-xs font-semibold text-slate-700 block">תווית מוצר החודש</span>
            <input
              type="text"
              value={value.badgeText}
              onChange={(e) => onChange({ ...value, badgeText: e.target.value })}
              placeholder="מוצר החודש · בחירת המקצוענים"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </label>

          <label className="space-y-1.5 block">
            <span className="text-xs font-semibold text-slate-700 block">כותרת ראשית בשקופית</span>
            <input
              type="text"
              value={value.customHeadline}
              onChange={(e) => onChange({ ...value, customHeadline: e.target.value })}
              placeholder={selectedProduct?.name || "כותרת המוצר על גבי המסך"}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </label>
        </div>

        <label className="space-y-1.5 block">
          <span className="text-xs font-semibold text-slate-700 block">
            תיאור יתרון ויישום (ללא מחיר)
          </span>
          <textarea
            rows={2}
            value={value.customSummary}
            onChange={(e) => onChange({ ...value, customSummary: e.target.value })}
            placeholder="לדוגמה: איטום דו-רכיבי גמיש בתקן ת״י, כיסוי 12.5 מ״ר לערכה — מוכן להעמסה מיידית."
            className="w-full p-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </label>

        <label className="space-y-1.5 block">
          <span className="text-xs font-semibold text-slate-700 block">שורת הדגשה / זמינות</span>
          <input
            type="text"
            value={value.highlightNote}
            onChange={(e) => onChange({ ...value, highlightNote: e.target.value })}
            placeholder="זמין לאיסוף מיידי בדלפק הקבלנים"
            className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </label>

        {/* Image & Video with direct Google Drive Uploaders */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-700 block">
              תמונת מוצר החודש (Google Drive או URL)
            </span>
            <div className="flex items-center gap-2">
              <input
                type="text"
                dir="ltr"
                value={value.imageUrl || ""}
                onChange={(e) => onChange({ ...value, imageUrl: e.target.value })}
                placeholder={selectedProduct?.image || "https://lh3.googleusercontent.com/d/..."}
                className="flex-1 min-w-0 h-9 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <DriveUploadButton
                kind="image"
                compact
                label="תמונה ל-Drive"
                {...(value.sku ? { linkedSku: value.sku } : {})}
                titleHint={value.customHeadline || selectedProduct?.name || "מוצר החודש"}
                onUploaded={(res) => onChange({ ...value, imageUrl: res.directImageUrl })}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-700 block">
              סרטון MP4 מצורף לשקופית (Drive או מהמאגר)
            </span>
            <div className="flex items-center gap-2">
              <select
                value={value.videoUrl}
                onChange={(e) => onChange({ ...value, videoUrl: e.target.value })}
                className="flex-1 min-w-0 h-9 px-2.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value="">השתמש בתמונת המוצר או בסרטון מילון_לוגיסט</option>
                {videos.map((v) => (
                  <option key={v.id} value={v.videoSrc}>
                    {v.title}
                  </option>
                ))}
                {value.videoUrl && !videos.some((v) => v.videoSrc === value.videoUrl) && (
                  <option value={value.videoUrl}>
                    סרטון Drive ({value.videoUrl.slice(0, 32)}...)
                  </option>
                )}
              </select>
              <DriveUploadButton
                kind="video"
                compact
                label="סרטון ל-Drive"
                {...(value.sku ? { linkedSku: value.sku } : {})}
                titleHint={value.customHeadline || selectedProduct?.name || "סרטון מוצר החודש"}
                onUploaded={(res) => onChange({ ...value, videoUrl: res.directVideoUrl })}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">משך הצגת מוצר החודש</span>
              <span className="font-mono font-bold text-slate-900 tabular-nums">
                {value.durationSec} שניות
              </span>
            </div>
            <input
              type="range"
              min={8}
              max={60}
              step={1}
              value={value.durationSec}
              onChange={(e) => onChange({ ...value, durationSec: Number(e.target.value) })}
              className="w-full accent-amber-500"
            />
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-700 block">
              תדירות הופעה בסבב השקופיות
            </span>
            <div className="grid grid-cols-4 gap-1.5">
              {[2, 3, 4, 6].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => onChange({ ...value, injectEverySlides: n })}
                  className={`py-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer tabular-nums ${
                    value.injectEverySlides === n
                      ? "bg-slate-900 text-amber-400 border-slate-900"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  כל {n}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
