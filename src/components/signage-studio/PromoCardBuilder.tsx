import { Copy, Eye, Film, Plus, Search, Sparkles, Tag, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";

import { DriveUploadButton } from "@/components/signage-studio/DriveMediaUploader";
import type { SignagePromoCard } from "@/lib/signageConfig";
import { normalizeSku, type Product } from "@/lib/sku";
import type { LobbyVideoItem } from "@/types/video";

interface PromoCardBuilderProps {
  cards: SignagePromoCard[];
  products: Product[];
  videos: LobbyVideoItem[];
  onChange: (cards: SignagePromoCard[]) => void;
  onPreviewCard: (card: SignagePromoCard) => void;
}

function createEmptyCard(): SignagePromoCard {
  return {
    id: `promo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    enabled: true,
    cardType: "promo",
    linkedSku: "",
    title: "",
    promoLabel: "מוצר במבצע",
    promoDetails: "זמין באיסוף מיידי מהמגרש · הטבת קבלנים ללא המתנה",
    description: "",
    category: "מבצע חודש",
    unitText: "שק 25 ק״ג",
    metricText: "מלאי שוטף במחסן",
    branchLabel: "סניף החרש 10 (מחסן 4)",
    imageUrl: "/assets/product-adhesive-bag.jpg",
    videoUrl: "",
    durationSec: 20,
    createdAt: new Date().toISOString(),
  };
}

export function PromoCardBuilder({
  cards,
  products,
  videos,
  onChange,
  onPreviewCard,
}: PromoCardBuilderProps) {
  const [editingId, setEditingId] = useState<string | null>(cards[0]?.id || null);
  const [skuFilter, setSkuFilter] = useState("");

  const draft = useMemo(() => cards.find((c) => c.id === editingId) || null, [cards, editingId]);

  const matchingCatalog = useMemo(() => {
    const q = skuFilter.trim().toLowerCase();
    if (!q) return products.slice(0, 6);
    return products
      .filter((p) => p.sku.toLowerCase().includes(q) || p.name.toLowerCase().includes(q))
      .slice(0, 8);
  }, [products, skuFilter]);

  const handleAddNew = () => {
    const fresh = createEmptyCard();
    onChange([fresh, ...cards]);
    setEditingId(fresh.id);
  };

  const updateDraft = (patch: Partial<SignagePromoCard>) => {
    if (!draft) return;
    const next = cards.map((c) => (c.id === draft.id ? { ...c, ...patch } : c));
    onChange(next);
  };

  const handleLinkSku = (prod: Product) => {
    updateDraft({
      linkedSku: normalizeSku(prod.sku),
      title: draft?.title || prod.name,
      category: prod.category || "מבצע קבלנים",
      unitText: prod.unitWeight ? `${prod.unitLabel} · ${prod.unitWeight}` : prod.unitLabel,
      metricText: prod.coverageNote || "אספקה מיידית מהמדף",
      description:
        draft?.description ||
        prod.techSpec ||
        prod.marketingPhrase ||
        `${prod.name} — מפרט מקצועי לקבלנים.`,
      branchLabel:
        prod.branchType === "hatalmid" ? "סניף התלמיד 6 (מחסן 1)" : "סניף החרש 10 (מחסן 4)",
      imageUrl: prod.image || "/assets/product-adhesive-bag.jpg",
      videoUrl: prod.videoUrl || draft?.videoUrl || "",
    });
    setSkuFilter("");
  };

  const handleToggle = (id: string) => {
    onChange(cards.map((c) => (c.id === id ? { ...c, enabled: !c.enabled } : c)));
  };

  const handleDuplicate = (card: SignagePromoCard) => {
    const clone: SignagePromoCard = {
      ...card,
      id: `promo-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      title: `${card.title} (עותק)`,
      createdAt: new Date().toISOString(),
    };
    onChange([clone, ...cards]);
    setEditingId(clone.id);
  };

  const handleDelete = (id: string) => {
    const remaining = cards.filter((c) => c.id !== id);
    onChange(remaining);
    if (editingId === id) {
      setEditingId(remaining[0]?.id || null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-emerald-500/15 text-emerald-700 flex items-center justify-center shrink-0">
            <Tag className="size-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              בונה כרטיס מוצר ומוצר במבצע (ללא מחיר)
            </h2>
            <p className="text-xs text-slate-500">
              צור כרטיסי תצוגה שיווקיים, מבצעי קבלנים ושילוב סרטוני MP4 שיוקרנו ב-MonitorsAnywhere
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAddNew}
          className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-amber-400 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="size-4" />
          <span>כרטיס מבצע / מוצר חדש</span>
        </button>
      </div>

      {/* Saved Cards List */}
      {cards.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-3">
          <Sparkles className="size-8 text-amber-500 mx-auto" />
          <h3 className="text-sm font-bold text-slate-900">
            טרם נוצרו כרטיסי מבצע או מוצר מותאמים
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            לחץ על &quot;כרטיס מבצע / מוצר חדש&quot; כדי לבנות שקופית מוצר במבצע מתוך מק״ט קיים או
            כרטיס ייעודי חדש כולל סרטון MP4.
          </p>
          <button
            type="button"
            onClick={handleAddNew}
            className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="size-4" />
            <span>צור כרטיס ראשון</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {cards.map((card) => {
            const isSelected = draft?.id === card.id;
            return (
              <div
                key={card.id}
                className={`rounded-2xl border p-4 transition-colors flex flex-col justify-between gap-3 ${
                  isSelected
                    ? "border-amber-500 bg-amber-50/40"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div
                  className="flex items-start gap-3 cursor-pointer"
                  onClick={() => setEditingId(card.id)}
                >
                  <img
                    src={card.imageUrl || "/assets/product-adhesive-bag.jpg"}
                    alt={card.title || "כרטיס מבצע"}
                    referrerPolicy="no-referrer"
                    className="size-14 rounded-xl object-contain bg-white border border-slate-200 p-1 shrink-0"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                      <span className="font-bold text-emerald-700">{card.promoLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{card.durationSec} שנ׳</span>
                      {card.videoUrl && (
                        <>
                          <span aria-hidden="true">·</span>
                          <Film className="size-3 text-amber-600" />
                        </>
                      )}
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 truncate">
                      {card.title || "כרטיס ללא כותרת (לחץ לעריכה)"}
                    </h4>
                    <p className="text-xs text-slate-500 truncate">{card.promoDetails}</p>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggle(card.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                      card.enabled
                        ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                        : "bg-slate-100 text-slate-600 border border-slate-200"
                    }`}
                  >
                    {card.enabled ? "פעיל בשידור" : "מושהה"}
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(card.id);
                        onPreviewCard(card);
                      }}
                      className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                      title="תצוגה מקדימה במוניטור"
                    >
                      <Eye className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDuplicate(card)}
                      className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                      title="שכפל כרטיס"
                    >
                      <Copy className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(card.id)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                      title="מחק כרטיס"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Active Card Editor */}
      {draft && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-5">
          <div className="flex items-center justify-between gap-3 flex-wrap border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">
              עריכת כרטיס: {draft.title || "חדש"}
            </h3>
            <button
              type="button"
              onClick={() => onPreviewCard(draft)}
              className="px-3 py-1.5 rounded-lg bg-slate-900 text-amber-400 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Eye className="size-3.5" />
              <span>הצג במוניטור</span>
            </button>
          </div>

          {/* Optional SKU Quick Fill */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-700 block">
              קישור מהיר למק״ט קיים ממילון_לוגיסט (ממלא תמונה, מחסן ומפרט אוטומטית)
            </label>
            <div className="relative">
              <Search className="size-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={skuFilter}
                onChange={(e) => setSkuFilter(e.target.value)}
                placeholder="הקלד מק״ט או שם מוצר לקישור..."
                className="w-full h-10 pr-9 pl-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            {skuFilter.trim() && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {matchingCatalog.map((prod) => (
                  <button
                    key={prod.sku}
                    type="button"
                    onClick={() => handleLinkSku(prod)}
                    className="p-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-amber-50 text-right flex items-center gap-2.5 cursor-pointer"
                  >
                    <img
                      src={prod.image || "/assets/product-adhesive-bag.jpg"}
                      alt={prod.name}
                      referrerPolicy="no-referrer"
                      className="size-9 rounded-lg object-contain bg-white border border-slate-100 shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="text-[10px] font-mono font-bold text-slate-500 block tabular-nums">
                        מק״ט {prod.sku}
                      </span>
                      <span className="text-xs font-bold text-slate-900 truncate block">
                        {prod.name}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Card Type */}
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-slate-700 block">סוג כרטיס התצוגה</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: "promo", label: "מוצר במבצע", defaultTag: "מוצר במבצע" },
                  { id: "contractor_benefit", label: "הטבת קבלנים", defaultTag: "הטבת קבלנים" },
                  { id: "new_arrival", label: "חדש במגרש", defaultTag: "חדש במלאי" },
                  { id: "custom_product", label: "כרטיס מוצר", defaultTag: "מומלץ סבן" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => updateDraft({ cardType: opt.id, promoLabel: opt.defaultTag })}
                  className={`py-2 px-3 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                    draft.cardType === opt.id
                      ? "bg-slate-900 text-amber-400 border-slate-900"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5 block">
              <span className="text-xs font-semibold text-slate-700 block">
                כותרת הכרטיס / שם המוצר
              </span>
              <input
                type="text"
                value={draft.title}
                onChange={(e) => updateDraft({ title: e.target.value })}
                placeholder="לדוגמה: דבק קרמיקה C2TE סבן פרו"
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs font-semibold text-slate-700 block">
                תווית המבצע (באנר הדגשה)
              </span>
              <input
                type="text"
                value={draft.promoLabel}
                onChange={(e) => updateDraft({ promoLabel: e.target.value })}
                placeholder="מוצר במבצע · הטבת קבלנים"
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1.5 block">
              <span className="text-xs font-semibold text-slate-700 block">
                פרטי ההטבה / הדגשה בדלפק (ללא מחיר)
              </span>
              <input
                type="text"
                value={draft.promoDetails}
                onChange={(e) => updateDraft({ promoDetails: e.target.value })}
                placeholder="הזמנת משטח שלם — הכנה מוקדמת להעמסת מלגזה"
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs font-semibold text-slate-700 block">קטגוריה / תג אפיון</span>
              <input
                type="text"
                value={draft.category}
                onChange={(e) => updateDraft({ category: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </label>
          </div>

          <label className="space-y-1.5 block">
            <span className="text-xs font-semibold text-slate-700 block">תיאור שיווקי וטכני</span>
            <textarea
              rows={2}
              value={draft.description}
              onChange={(e) => updateDraft({ description: e.target.value })}
              placeholder="תקן ישראלי, כושר כיסוי ויישום מהיר..."
              className="w-full p-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="space-y-1.5 block">
              <span className="text-xs font-semibold text-slate-700 block">אריזה / יחידה</span>
              <input
                type="text"
                value={draft.unitText}
                onChange={(e) => updateDraft({ unitText: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs font-semibold text-slate-700 block">נתון כיסוי / מידה</span>
              <input
                type="text"
                value={draft.metricText}
                onChange={(e) => updateDraft({ metricText: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs font-semibold text-slate-700 block">סניף איסוף</span>
              <select
                value={draft.branchLabel}
                onChange={(e) =>
                  updateDraft({
                    branchLabel: e.target.value as SignagePromoCard["branchLabel"],
                  })
                }
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value="סניף החרש 10 (מחסן 4)">סניף החרש 10 (מחסן 4)</option>
                <option value="סניף התלמיד 6 (מחסן 1)">סניף התלמיד 6 (מחסן 1)</option>
                <option value="כל הסניפים">כל הסניפים</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 block">
                תמונת מוצר (Google Drive או URL)
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  dir="ltr"
                  value={draft.imageUrl}
                  onChange={(e) => updateDraft({ imageUrl: e.target.value })}
                  placeholder="/assets/product-adhesive-bag.jpg"
                  className="flex-1 min-w-0 h-9 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                <DriveUploadButton
                  kind="image"
                  compact
                  label="העלה תמונה"
                  {...(draft.linkedSku ? { linkedSku: draft.linkedSku } : {})}
                  titleHint={draft.title || "כרטיס מבצע"}
                  onUploaded={(res) => updateDraft({ imageUrl: res.directImageUrl })}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 block">
                סרטון MP4 שיתנגן אוטומטית בכרטיס (Drive או מהמאגר)
              </span>
              <div className="flex items-center gap-2">
                <select
                  value={draft.videoUrl}
                  onChange={(e) => updateDraft({ videoUrl: e.target.value })}
                  className="flex-1 min-w-0 h-9 px-2.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  <option value="">ללא סרטון — הצג תמונת מוצר</option>
                  {videos.map((v) => (
                    <option key={v.id} value={v.videoSrc}>
                      {v.title}
                    </option>
                  ))}
                  {draft.videoUrl && !videos.some((v) => v.videoSrc === draft.videoUrl) && (
                    <option value={draft.videoUrl}>
                      סרטון Drive ({draft.videoUrl.slice(0, 32)}...)
                    </option>
                  )}
                </select>
                <DriveUploadButton
                  kind="video"
                  compact
                  label="העלה סרטון"
                  {...(draft.linkedSku ? { linkedSku: draft.linkedSku } : {})}
                  titleHint={draft.title || "סרטון מבצע"}
                  onUploaded={(res) => updateDraft({ videoUrl: res.directVideoUrl })}
                />
              </div>
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">זמן הצגת הכרטיס במסך</span>
              <span className="font-mono font-bold text-slate-900 tabular-nums">
                {draft.durationSec} שניות
              </span>
            </div>
            <input
              type="range"
              min={8}
              max={60}
              step={1}
              value={draft.durationSec}
              onChange={(e) => updateDraft({ durationSec: Number(e.target.value) })}
              className="w-full accent-amber-500"
            />
          </div>
        </div>
      )}
    </div>
  );
}
