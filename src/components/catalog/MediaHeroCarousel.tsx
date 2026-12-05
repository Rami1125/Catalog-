import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, MapPin, Navigation, Phone, X } from "lucide-react";
import type { MediaRepoItem } from "@/lib/media-repo";

interface MediaHeroCarouselProps {
  mediaItems: MediaRepoItem[];
  activeWarehouseFilter: "all" | "harash" | "hatalmid";
  onSelectWarehouseFilter: (branch: "all" | "harash" | "hatalmid") => void;
  onQuickSearchTerm: (term: string) => void;
}

const ARABIC_HEBREW_QUICK_CHIPS = [
  { label: "מלט / اسمنت", query: "מלט" },
  { label: "חול / רמל / رمل", query: "חול" },
  { label: "גבס / جبس", query: "גבס" },
  { label: "איטום / סיקה", query: "איטום" },
  { label: "דבק ריצוף", query: "דבק" },
];

export function MediaHeroCarousel({
  mediaItems,
  activeWarehouseFilter,
  onSelectWarehouseFilter,
  onQuickSearchTerm,
}: MediaHeroCarouselProps) {
  const [dismissed, setDismissed] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);

  const heroSlides = useMemo(() => {
    const welcome = mediaItems.find((m) => m.mediaCode.trim().toUpperCase() === "WELCOME_CARD");
    const noa = mediaItems.find((m) => m.mediaCode.trim().toUpperCase() === "NOA_HERO_COMPOSITE");
    return [welcome, noa].filter((x): x is MediaRepoItem => Boolean(x?.normalizedUrl));
  }, [mediaItems]);

  const branchHarash = useMemo(
    () => mediaItems.find((m) => m.mediaCode.trim().toUpperCase() === "BRANCH_HAHARASH") || null,
    [mediaItems],
  );

  const branchTalmid = useMemo(
    () => mediaItems.find((m) => m.mediaCode.trim().toUpperCase() === "BRANCH_HATALMID") || null,
    [mediaItems],
  );

  const dynamicTriggers = useMemo(() => {
    const activeSlide = heroSlides[slideIdx % Math.max(1, heroSlides.length)];
    const rawList = activeSlide?.triggers || [];
    const interesting = rawList.filter((t) => t.length >= 2 && t.length <= 18).slice(0, 6);
    if (interesting.length > 0) {
      return interesting.map((t) => ({ label: t, query: t }));
    }
    return ARABIC_HEBREW_QUICK_CHIPS;
  }, [heroSlides, slideIdx]);

  if (dismissed) {
    return null;
  }

  const currentHero = heroSlides[slideIdx % Math.max(1, heroSlides.length)];

  return (
    <section className="space-y-4">
      {/* Main Hero Welcome Card (WELCOME_CARD / NOA_HERO_COMPOSITE) */}
      <div className="relative rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-xs">
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="absolute top-3 left-3 z-20 size-9 rounded-full bg-slate-900/75 text-white hover:bg-slate-900 flex items-center justify-center cursor-pointer"
          aria-label="הסתר באנר פתיחה"
          title="הסתר באנר"
        >
          <X className="size-4" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Media Visual Slot */}
          <div className="lg:col-span-5 relative bg-[#0f172a] aspect-[16/9] lg:aspect-auto lg:min-h-[220px] flex items-center justify-center overflow-hidden">
            {currentHero?.normalizedUrl ? (
              <img
                src={currentHero.normalizedUrl}
                alt={currentHero.mediaCode}
                referrerPolicy="no-referrer"
                className="size-full object-cover"
              />
            ) : (
              <div className="p-6 text-center text-white space-y-2">
                <span className="inline-flex items-center justify-center rounded-xl bg-[#f59e0b] text-[#0f172a] font-black text-sm px-3 py-1">
                  סבן
                </span>
                <p className="text-base font-bold">ח. סבן חומרי בניין (1994) בע״מ</p>
              </div>
            )}

            {heroSlides.length > 1 && (
              <div className="absolute bottom-3 inset-x-3 flex items-center justify-between pointer-events-none">
                <button
                  type="button"
                  onClick={() =>
                    setSlideIdx((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)
                  }
                  className="pointer-events-auto size-9 rounded-full bg-slate-950/75 text-white hover:bg-slate-950 flex items-center justify-center cursor-pointer"
                  aria-label="הקודם"
                >
                  <ChevronRight className="size-4" />
                </button>
                <div className="flex items-center gap-1.5 bg-slate-950/60 px-2.5 py-1 rounded-full">
                  {heroSlides.map((s, idx) => (
                    <button
                      key={s.mediaCode}
                      type="button"
                      onClick={() => setSlideIdx(idx)}
                      className={`size-2 rounded-full transition-colors cursor-pointer ${
                        idx === slideIdx % heroSlides.length ? "bg-[#f59e0b]" : "bg-white/40"
                      }`}
                      aria-label={`שקופית ${idx + 1}`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setSlideIdx((prev) => (prev + 1) % heroSlides.length)}
                  className="pointer-events-auto size-9 rounded-full bg-slate-950/75 text-white hover:bg-slate-950 flex items-center justify-center cursor-pointer"
                  aria-label="הבא"
                >
                  <ChevronLeft className="size-4" />
                </button>
              </div>
            )}
          </div>

          {/* Bilingual Quick Filter Chips & Intro */}
          <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2 w-[246px] h-[148px] pt-[8px] -mr-[3px] -ml-[12px] -mt-[3px] -mb-[20px] pr-[9px] pl-[72px]">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>קטלוג חומרי בניין מקצועי</span>
                <span aria-hidden="true">·</span>
                <span>חיפוש מהיר בעברית וערבית</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#0f172a] leading-snug text-balance">
                סרקו מדף או הזמינו ישירות מהקטלוג המלא
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                אספקה מיידית ממחסן 4 (החרש 10) וממחסן 1 (התלמיד 6) בהוד השרון, כולל תמיכה במילות שטח
                ובמונחים בערבית.
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-500">חיפוש מהיר לפי חומר / טריגרים:</p>
              <div className="flex flex-wrap gap-2">
                {ARABIC_HEBREW_QUICK_CHIPS.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => onQuickSearchTerm(chip.query)}
                    className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-[#f59e0b]/20 text-slate-800 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {chip.label}
                  </button>
                ))}
                {dynamicTriggers
                  .filter(
                    (dt) =>
                      !ARABIC_HEBREW_QUICK_CHIPS.some((c) => c.query === dt.query) &&
                      !["שלום", "היי", "הי"].includes(dt.query),
                  )
                  .slice(0, 4)
                  .map((chip) => (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => onQuickSearchTerm(chip.query)}
                      className="min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-[#f59e0b]/20 text-slate-700 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {chip.label}
                    </button>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Branch Cards (BRANCH_HAHARASH & BRANCH_HATALMID) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Branch 4: Haharash */}
        <div
          className={`rounded-2xl border bg-white p-3.5 flex items-center gap-3.5 transition-all ${
            activeWarehouseFilter === "harash"
              ? "border-[#059669] ring-2 ring-[#059669]/20"
              : "border-slate-200 hover:border-slate-300"
          }`}
        >
          <button
            type="button"
            onClick={() =>
              onSelectWarehouseFilter(activeWarehouseFilter === "harash" ? "all" : "harash")
            }
            className="flex items-center gap-3 flex-1 min-w-0 text-right cursor-pointer"
          >
            <div className="size-16 rounded-xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200">
              {branchHarash?.normalizedUrl ? (
                <img
                  src={branchHarash.normalizedUrl}
                  alt="סניף החרש 10"
                  referrerPolicy="no-referrer"
                  className="size-full object-cover"
                />
              ) : (
                <div className="size-full flex items-center justify-center text-slate-400">
                  <MapPin className="size-6" />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                <span>מחסן 4</span>
                <span aria-hidden="true">·</span>
                <span>מגרש ראשי וחומרים כבדים</span>
              </div>
              <h3 className="text-sm font-bold text-[#0f172a] truncate">
                🏭 סניף החרש 10 — הוד השרון
              </h3>
              <p className="text-xs text-[#059669] font-semibold mt-0.5">
                {activeWarehouseFilter === "harash"
                  ? "מסנן כרגע לפי מחסן 4 (לחץ לאיפוס)"
                  : "לחץ לסינון מוצרי מחסן 4"}
              </p>
            </div>
          </button>

          <div className="flex flex-col gap-1.5 shrink-0">
            <a
              href="tel:097402575"
              className="size-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center"
              title="חייג לסניף החרש 09-7402575"
              aria-label="חייג לסניף החרש"
            >
              <Phone className="size-4" />
            </a>
            <a
              href="https://waze.com/ul?q=%D7%94%D7%97%D7%A8%D7%A9%2010%20%D7%94%D7%95%D7%93%20%D7%94%D7%A9%D7%A8%D7%95%D7%9F"
              target="_blank"
              rel="noopener noreferrer"
              className="size-9 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 flex items-center justify-center"
              title="ניווט ב-Waze לסניף החרש 10"
              aria-label="ניווט ב-Waze לסניף החרש"
            >
              <Navigation className="size-4" />
            </a>
          </div>
        </div>

        {/* Branch 1: Hatalmid */}
        <div
          className={`rounded-2xl border bg-white p-3.5 flex items-center gap-3.5 transition-all ${
            activeWarehouseFilter === "hatalmid"
              ? "border-[#059669] ring-2 ring-[#059669]/20"
              : "border-slate-200 hover:border-slate-300"
          }`}
        >
          <button
            type="button"
            onClick={() =>
              onSelectWarehouseFilter(activeWarehouseFilter === "hatalmid" ? "all" : "hatalmid")
            }
            className="flex items-center gap-3 flex-1 min-w-0 text-right cursor-pointer"
          >
            <div className="size-16 rounded-xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200">
              {branchTalmid?.normalizedUrl ? (
                <img
                  src={branchTalmid.normalizedUrl}
                  alt="סניף התלמיד 6"
                  referrerPolicy="no-referrer"
                  className="size-full object-cover"
                />
              ) : (
                <div className="size-full flex items-center justify-center text-slate-400">
                  <MapPin className="size-6" />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                <span>מחסן 1</span>
                <span aria-hidden="true">·</span>
                <span>גבס, צבע, איטום ופרזול</span>
              </div>
              <h3 className="text-sm font-bold text-[#0f172a] truncate">
                🏟️ סניף התלמיד 6 — הוד השרון
              </h3>
              <p className="text-xs text-[#059669] font-semibold mt-0.5">
                {activeWarehouseFilter === "hatalmid"
                  ? "מסנן כרגע לפי מחסן 1 (לחץ לאיפוס)"
                  : "לחץ לסינון מוצרי מחסן 1"}
              </p>
            </div>
          </button>

          <div className="flex flex-col gap-1.5 shrink-0">
            <a
              href="tel:097602010"
              className="size-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center"
              title="חייג לסניף התלמיד 09-7602010"
              aria-label="חייג לסניף התלמיד"
            >
              <Phone className="size-4" />
            </a>
            <a
              href="https://waze.com/ul?q=%D7%94%D7%AA%D7%9C%D7%9E%D7%99%D7%93%206%20%D7%94%D7%95%D7%93%20%D7%94%D7%A9%D7%A8%D7%95%D7%9F"
              target="_blank"
              rel="noopener noreferrer"
              className="size-9 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 flex items-center justify-center"
              title="ניווט ב-Waze לסניף התלמיד 6"
              aria-label="ניווט ב-Waze לסניף התלמיד"
            >
              <Navigation className="size-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
