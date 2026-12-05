import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  Calculator,
  Car,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Layers,
  MapPin,
  Minus,
  Package,
  PlayCircle,
  Plus,
  QrCode,
  Scale,
  Search,
  Share2,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { QrOrderDrawer } from "@/components/cart/QrOrderDrawer";
import { NoaChat } from "@/components/noa/NoaChat";
import { getProductBySku } from "@/lib/lobby.functions";
import type { MediaRepoItem } from "@/lib/media-repo";
import { addItemToQrCart } from "@/lib/qr-cart";
import { normalizeSku, type Product } from "@/lib/sku";
import {
  checkWeightFeasibility,
  estimateUnitWeightKg,
  getCoverageRateM2,
  STANDARD_WASTE_FACTOR,
  TECHNICAL_RULES_BY_SKU,
} from "@/lib/technicalRules";

type ProductSearch = {
  source?: string;
  warehouse?: string;
  screen_id?: string;
};

function getVideoEmbedInfo(rawUrl: string | undefined): {
  kind: "youtube" | "mp4" | "none";
  src: string;
} {
  const url = (rawUrl || "").trim();
  if (!url) return { kind: "none", src: "" };
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/,
  );
  if (ytMatch && ytMatch[1]) {
    return {
      kind: "youtube",
      src: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?rel=0`,
    };
  }
  if (/\.mp4($|\?)/i.test(url) || url.includes("/videos/")) {
    return { kind: "mp4", src: url };
  }
  return { kind: "none", src: "" };
}

export const Route = createFileRoute("/product/$sku")({
  validateSearch: (search: Record<string, unknown>): ProductSearch => ({
    ...(typeof search["source"] === "string" ? { source: search["source"] } : {}),
    ...(typeof search["warehouse"] === "string" ? { warehouse: search["warehouse"] } : {}),
    ...(typeof search["screen_id"] === "string" ? { screen_id: search["screen_id"] } : {}),
  }),
  loader: async ({ params }) => {
    try {
      const cleanSku = normalizeSku(params.sku);
      return await getProductBySku({ data: { sku: cleanSku } });
    } catch {
      return {
        product: null as Product | null,
        media: [] as MediaRepoItem[],
        source: "none",
        whatsappNumber: "972508860896",
      };
    }
  },
  component: ProductSignagePage,
});

function ProductSignagePage() {
  const params = Route.useParams();
  const navigate = useNavigate();
  const loaderData = Route.useLoaderData();
  const rawSku = normalizeSku(params.sku);

  const [product, setProduct] = useState<Product | null>(loaderData?.product ?? null);
  const [mediaItems, setMediaItems] = useState<MediaRepoItem[]>(loaderData?.media ?? []);
  const [whatsappNumber, setWhatsappNumber] = useState<string>(
    loaderData?.whatsappNumber || "972508860896",
  );
  const [isLoading, setIsLoading] = useState<boolean>(!loaderData?.product);
  const [notFound, setNotFound] = useState<boolean>(!loaderData?.product);

  const [qty, setQty] = useState<number>(1);
  const [justAdded, setJustAdded] = useState<boolean>(false);
  const [isSpecExpanded, setIsSpecExpanded] = useState<boolean>(true);
  const [imgError, setImgError] = useState<boolean>(false);
  const [skuSearchInput, setSkuSearchInput] = useState<string>("");

  // Interactive Area (+10% waste) & Vehicle Feasibility Calculator
  const [areaM2Input, setAreaM2Input] = useState<string>("20");
  const [vehicleType, setVehicleType] = useState<"פרטי" | "טנדר" | "משאית">("פרטי");

  const loadProduct = async (targetSku: string) => {
    setIsLoading(true);
    setNotFound(false);
    setImgError(false);
    setQty(1);
    try {
      const res = await getProductBySku({ data: { sku: targetSku } });
      if (res?.media) setMediaItems(res.media);
      if (res?.whatsappNumber) setWhatsappNumber(res.whatsappNumber);
      if (res?.product) {
        setProduct(res.product);
        setNotFound(false);
      } else {
        setProduct(null);
        setNotFound(true);
      }
    } catch (err) {
      console.error("Failed to fetch product by SKU:", err);
      setProduct(null);
      setNotFound(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (loaderData?.product && normalizeSku(loaderData.product.sku) === rawSku) {
      setProduct(loaderData.product);
      setMediaItems(loaderData.media ?? []);
      if (loaderData.whatsappNumber) setWhatsappNumber(loaderData.whatsappNumber);
      setIsLoading(false);
      setNotFound(false);
      setImgError(false);
      return;
    }
    void loadProduct(rawSku);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rawSku]);

  const handleSkuLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = normalizeSku(skuSearchInput);
    if (!clean) return;
    void navigate({ to: "/product/$sku", params: { sku: clean } });
    setSkuSearchInput("");
  };

  const handleAddToOrder = (overrideQty?: number) => {
    if (!product) return;
    const count = overrideQty ?? qty;
    addItemToQrCart(
      {
        sku: product.sku,
        name: product.name,
        unitLabel: product.unitLabel || "יח׳",
        ...(product.preferredWarehouse ? { warehouse: product.preferredWarehouse } : {}),
        ...(product.deposit ? { deposit: product.deposit } : {}),
        ...(typeof product.unitWeightKg === "number" ? { weightKg: product.unitWeightKg } : {}),
        ...(product.image ? { image: product.image } : {}),
      },
      count,
    );
    setJustAdded(true);
    toast.success(`נוסף להזמנה: ${count} × ${product.name}`, {
      description: `מק״ט ${product.sku} נשמר ברשימת האיסוף`,
    });
    setTimeout(() => setJustAdded(false), 2200);
  };

  const handleShare = async () => {
    if (!product) return;
    const shareText = `${product.name} (מק״ט ${product.sku}) — ח. סבן חומרי בניין`;
    const shareUrl = `https://catalog-seven-rho.vercel.app/product/${encodeURIComponent(product.sku)}?source=lobby_qr&warehouse=auto`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: shareText,
          text: shareText,
          url: shareUrl,
        });
      } catch {
        // cancelled
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareUrl);
        toast.info("קישור המוצר הועתק ללוח");
      } catch {
        toast.info("העתק את כתובת העמוד משורת הכתובת");
      }
    }
  };

  const depositInfo = useMemo(() => {
    const dep = (product?.deposit || product?.palletDeposit || "").trim();
    if (!dep || dep === "ללא") return null;
    const isPallet = dep.includes("60060") || dep.includes("משטח");
    const isBigBag = dep.includes("60002") || dep.includes("בלה");
    return {
      text: dep,
      isPallet,
      isBigBag,
      explanation: isPallet
        ? "מוצר זה מסופק על משטח עץ תקני (פקדון סבן מק״ט 60060). בהזמנת משטח מלא נרשם פקדון בר-השבה בעת החזרת המשטח."
        : isBigBag
          ? "מוצר זה מסופק בשק ענק / בלה (פקדון מק״ט 60002 ביחס 1:1). הפקדון מזוכה במלואו בעת החזרת הבלה לסניף."
          : "מוצר זה כולל פקדון אריזה בר-השבה בהתאם לתנאי האספקה בסניף.",
    };
  }, [product]);

  const calcResult = useMemo(() => {
    if (!product) return null;
    const parsedArea = Math.max(0, Number(areaM2Input) || 0);
    const rate = getCoverageRateM2(product);
    const grossArea = parsedArea * STANDARD_WASTE_FACTOR;
    const unitsRequired = parsedArea > 0 ? Math.max(1, Math.ceil(grossArea / rate)) : 1;
    const unitKg = estimateUnitWeightKg(product.sku, product.unitWeightKg, product.name);
    const totalWeightKg = Math.round(unitsRequired * unitKg);
    const isPallet =
      unitsRequired >= (product.unitsPerPallet || 40) ||
      Boolean(product.requiresPalletDeposit && unitsRequired >= 20);
    const feasibility = checkWeightFeasibility(totalWeightKg, vehicleType, isPallet);
    const rule = TECHNICAL_RULES_BY_SKU[product.sku.trim()];
    return {
      parsedArea,
      rate,
      grossArea: Number(grossArea.toFixed(1)),
      unitsRequired,
      totalWeightKg,
      isPallet,
      feasibility,
      companions: rule?.mandatoryCompanions || product.companions || [],
    };
  }, [product, areaM2Input, vehicleType]);

  const videoInfo = useMemo(() => getVideoEmbedInfo(product?.videoUrl), [product?.videoUrl]);
  const branchLabel = product?.preferredWarehouse || "סניף החרש 10 (מחסן 4)";

  return (
    <div dir="rtl" className="min-h-screen bg-[#f8fafc] text-[#0f172a] flex flex-col pb-32">
      {/* Isolated Top Bar — Strictly No Catalog Navigation & No Admin Controls */}
      <header className="sticky top-0 z-30 bg-[#0f172a] text-white border-b border-slate-800 px-4 py-3">
        <div className="mx-auto max-w-2xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <span className="inline-flex items-center justify-center rounded-lg bg-[#f59e0b] text-[#0f172a] font-black text-xs px-2.5 py-1">
              סבן
            </span>
            <div>
              <span className="text-sm sm:text-base font-bold tracking-tight text-white block leading-none">
                ח. סבן חומרי בניין (1994)
              </span>
              <span className="text-[11px] text-slate-400">מפרט מדף חכם · סריקת QR</span>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-mono font-bold text-[#f59e0b] shrink-0">
            <QrCode className="size-3.5" />
            <span>{product?.sku || rawSku}</span>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-2xl px-4 py-5 space-y-5">
        {isLoading && (
          <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center space-y-3">
            <div className="size-14 rounded-2xl bg-slate-100 text-slate-600 flex items-center justify-center mx-auto animate-pulse">
              <Package className="size-7" />
            </div>
            <h2 className="text-base font-bold text-slate-900">טוען מפרט מדף חי...</h2>
            <p className="text-xs text-slate-500">שולף נתונים טכניים ממילון הלוגיסטיקה של ח. סבן</p>
          </div>
        )}

        {/* Inline SKU Not Found Screen (No link to full catalog) */}
        {!isLoading && (notFound || !product) && (
          <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 text-center space-y-5">
            <div className="size-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto border border-amber-200">
              <QrCode className="size-7" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-lg font-bold text-slate-900">
                מק״ט {rawSku || "לא ידוע"} לא נמצא במדף
              </h2>
              <p className="text-sm text-slate-500">
                ניתן להקליד מספר מק״ט תקין לבדיקה ישירה בדף זה או לפנות לצ׳אט עם נועה.
              </p>
            </div>

            <form onSubmit={handleSkuLookup} className="flex items-center gap-2 max-w-sm mx-auto">
              <div className="relative flex-1">
                <Search className="size-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={skuSearchInput}
                  onChange={(e) => setSkuSearchInput(e.target.value)}
                  placeholder="הזן מספר מק״ט..."
                  className="w-full h-11 pr-9 pl-3 rounded-xl border border-slate-200 bg-[#f8fafc] text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#047857]"
                />
              </div>
              <button
                type="submit"
                className="h-11 px-4 rounded-xl bg-[#0f172a] text-white text-xs font-bold hover:bg-slate-800 whitespace-nowrap cursor-pointer"
              >
                חפש מק״ט
              </button>
            </form>
          </div>
        )}

        {!isLoading && product && (
          <>
            {/* Hero Product Card (Price-Free) */}
            <section className="rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-xs">
              <div className="relative aspect-[4/3] bg-white border-b border-slate-100 flex items-center justify-center p-6">
                {product.image && !imgError ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-slate-400 space-y-2">
                    <Package className="size-16 stroke-1" />
                    <span className="text-xs font-medium text-slate-500">
                      ח. סבן חומרי בניין · מק״ט {product.sku}
                    </span>
                  </div>
                )}

                <div className="absolute top-3 right-3 rounded-xl bg-[#0f172a] text-white text-xs font-mono font-bold px-3 py-1.5">
                  מק״ט {product.sku}
                </div>

                <button
                  type="button"
                  onClick={handleShare}
                  className="absolute top-3 left-3 size-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="שתף מוצר"
                >
                  <Share2 className="size-4" />
                </button>

                <div className="absolute bottom-3 right-3 rounded-xl bg-[#0f172a]/90 text-white text-xs font-semibold px-3 py-1.5 flex items-center gap-1.5">
                  <MapPin className="size-3.5 text-[#f59e0b]" />
                  <span>{branchLabel}</span>
                </div>
              </div>

              <div className="p-5 sm:p-6 space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>{product.category}</span>
                    {product.driver && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>שיבוץ הפצה: {product.driver}</span>
                      </>
                    )}
                  </div>

                  <h1 className="text-xl sm:text-2xl font-bold text-[#0f172a] leading-snug text-balance">
                    {product.name}
                  </h1>

                  {product.slangKeywords && (
                    <p className="text-sm text-slate-600 leading-relaxed">
                      <span className="font-semibold text-slate-700">כינויים בשטח: </span>
                      {product.slangKeywords}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="rounded-2xl bg-[#f8fafc] border border-slate-200 p-3.5 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                      <Scale className="size-3.5 text-slate-400" />
                      <span>יחידת מידה ומשקל</span>
                    </div>
                    <p className="text-sm sm:text-base font-bold text-[#0f172a] tabular-nums">
                      {product.unitLabel}
                      {product.unitWeightKg ? ` · ${product.unitWeightKg} ק״ג` : ""}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#f8fafc] border border-slate-200 p-3.5 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                      <Layers className="size-3.5 text-slate-400" />
                      <span>אריזה ופיקדון</span>
                    </div>
                    <p className="text-sm sm:text-base font-bold text-[#0f172a]">
                      {depositInfo ? depositInfo.text : "ללא פקדון אריזה"}
                    </p>
                  </div>
                </div>

                {depositInfo && (
                  <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3">
                    <AlertTriangle className="size-5 text-amber-600 shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <p className="text-xs font-bold text-amber-900">
                        הערת פקדון אריזה (
                        {depositInfo.isPallet
                          ? "מק״ט 60060"
                          : depositInfo.isBigBag
                            ? "מק״ט 60002"
                            : "חוזר"}
                        )
                      </p>
                      <p className="text-xs text-amber-800 leading-relaxed">
                        {depositInfo.explanation}
                      </p>
                    </div>
                  </div>
                )}

                <div className="pt-2 space-y-3">
                  <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#f8fafc] border border-slate-200 p-2">
                    <span className="text-xs font-bold text-slate-600 pr-2">
                      כמות ({product.unitLabel}):
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        className="size-11 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-800 cursor-pointer"
                        aria-label="הפחת כמות"
                      >
                        <Minus className="size-4" />
                      </button>
                      <span className="w-12 text-center text-lg font-bold text-[#0f172a] tabular-nums">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQty((q) => q + 1)}
                        className="size-11 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-800 cursor-pointer"
                        aria-label="הוסף כמות"
                      >
                        <Plus className="size-4" />
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAddToOrder()}
                    className="w-full min-h-[52px] rounded-2xl bg-[#047857] hover:bg-emerald-800 text-white font-bold text-base px-5 py-3 flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition-all cursor-pointer"
                  >
                    {justAdded ? (
                      <>
                        <CheckCircle2 className="size-5" />
                        <span>נוסף לרשימת ההזמנה!</span>
                      </>
                    ) : (
                      <>
                        <Plus className="size-5" />
                        <span>
                          הוסף להזמנה ({qty} {product.unitLabel})
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </section>

            {/* Responsive Product Application Video */}
            {videoInfo.kind !== "none" && (
              <section className="rounded-3xl bg-white border border-slate-200 overflow-hidden p-4 space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-[#0f172a]">
                  <PlayCircle className="size-5 text-[#f59e0b]" />
                  <span>סרטון הדרכה ויישום בשטח</span>
                </div>
                <div className="aspect-video w-full overflow-hidden rounded-2xl bg-[#0f172a]">
                  {videoInfo.kind === "youtube" ? (
                    <iframe
                      src={videoInfo.src}
                      title={product.name}
                      className="size-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <video
                      src={videoInfo.src}
                      controls
                      playsInline
                      className="size-full object-contain"
                    />
                  )}
                </div>
              </section>
            )}

            {/* Interactive +10% Waste & Vehicle Feasibility Calculator (Price-Free) */}
            {calcResult && (
              <section className="rounded-3xl bg-white border border-slate-200 p-5 space-y-4">
                <div className="flex items-center gap-2.5">
                  <span className="size-9 rounded-xl bg-amber-50 text-[#f59e0b] flex items-center justify-center border border-amber-200">
                    <Calculator className="size-5" />
                  </span>
                  <div>
                    <h2 className="text-sm sm:text-base font-bold text-[#0f172a]">
                      מחשבון כמויות + 10% פחת ובדיקת רכב
                    </h2>
                    <p className="text-xs text-slate-500">
                      מבוסס כושר כיסוי {calcResult.rate} מ״ר ל{product.unitLabel}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label htmlFor="calc-area" className="text-xs font-bold text-slate-700 block">
                      שטח עבודה (במ״ר)
                    </label>
                    <input
                      id="calc-area"
                      type="number"
                      min="1"
                      step="1"
                      value={areaM2Input}
                      onChange={(e) => setAreaM2Input(e.target.value)}
                      className="w-full h-11 rounded-xl border border-slate-200 bg-[#f8fafc] px-3 text-sm font-bold tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#047857]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-slate-700 block">
                      סוג רכב לאיסוף עצמי
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(["פרטי", "טנדר", "משאית"] as const).map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setVehicleType(v)}
                          className={`h-11 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            vehicleType === v
                              ? "bg-[#0f172a] text-white border-[#0f172a]"
                              : "bg-[#f8fafc] text-slate-700 border-slate-200 hover:border-slate-300"
                          }`}
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#f8fafc] border border-slate-200 p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs text-slate-600">
                      כולל 10% פחת ({calcResult.grossArea} מ״ר):
                    </span>
                    <span className="text-lg font-black text-[#047857] tabular-nums">
                      {calcResult.unitsRequired} {product.unitLabel}
                    </span>
                  </div>

                  <div className="flex items-start gap-2 text-xs">
                    <Car
                      className={`size-4 shrink-0 mt-0.5 ${
                        calcResult.feasibility.feasible ? "text-[#047857]" : "text-amber-600"
                      }`}
                    />
                    <div className="space-y-0.5">
                      <p className="font-bold text-slate-800">
                        משקל משוער: {calcResult.totalWeightKg.toLocaleString()} ק״ג ·{" "}
                        {calcResult.feasibility.categoryLabel}
                      </p>
                      <p className="text-slate-600">
                        {calcResult.feasibility.warning || calcResult.feasibility.notes}
                      </p>
                    </div>
                  </div>

                  {calcResult.companions.length > 0 && (
                    <div className="pt-2 border-t border-slate-200 space-y-1">
                      <p className="text-[11px] font-bold text-slate-700">מוצרים משלימים נדרשים:</p>
                      <ul className="space-y-1 text-xs text-slate-600">
                        {calcResult.companions.map((comp, idx) => (
                          <li key={idx}>
                            • <strong>{comp.name}</strong>
                            {comp.sku ? ` (מק״ט ${comp.sku})` : ""} — {comp.reason}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => handleAddToOrder(calcResult.unitsRequired)}
                    className="w-full min-h-[44px] rounded-xl bg-[#0f172a] hover:bg-slate-800 text-white text-xs font-bold px-4 py-2.5 cursor-pointer"
                  >
                    הוסף {calcResult.unitsRequired} {product.unitLabel} לרשימת ההזמנה
                  </button>
                </div>
              </section>
            )}

            {/* Technical Specification Card */}
            {(product.techSpec || product.manufacturerUrl) && (
              <section className="rounded-3xl bg-white border border-slate-200 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setIsSpecExpanded((v) => !v)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-3 text-right hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="size-9 rounded-xl bg-emerald-50 text-[#047857] flex items-center justify-center shrink-0">
                      <ShieldCheck className="size-5" />
                    </span>
                    <div>
                      <h2 className="text-sm sm:text-base font-bold text-[#0f172a]">
                        מפרט טכני ותקן ישראלי
                      </h2>
                      <p className="text-xs text-slate-500">הנחיות יישום ונתוני יצרן</p>
                    </div>
                  </div>

                  {isSpecExpanded ? (
                    <ChevronUp className="size-5 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronDown className="size-5 text-slate-400 shrink-0" />
                  )}
                </button>

                {isSpecExpanded && (
                  <div className="px-5 pb-5 pt-1 border-t border-slate-100 space-y-3">
                    {product.techSpec && (
                      <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                        {product.techSpec}
                      </p>
                    )}

                    {product.manufacturerUrl && (
                      <a
                        href={product.manufacturerUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#047857] hover:underline"
                      >
                        <span>לדף המוצר באתר היצרן</span>
                        <ExternalLink className="size-3.5" />
                      </a>
                    )}
                  </div>
                )}
              </section>
            )}

            {/* Quick Inline SKU Lookup */}
            <section className="rounded-3xl bg-white border border-slate-200 p-4 space-y-2.5">
              <span className="text-xs font-bold text-slate-800 block">
                סריקה או מעבר ישיר למק״ט נוסף
              </span>
              <form onSubmit={handleSkuLookup} className="flex items-center gap-2">
                <input
                  type="text"
                  value={skuSearchInput}
                  onChange={(e) => setSkuSearchInput(e.target.value)}
                  placeholder="הקלד מק״ט לעיון מיידי..."
                  className="flex-1 h-11 rounded-xl border border-slate-200 bg-[#f8fafc] px-3 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#047857]"
                />
                <button
                  type="submit"
                  className="h-11 px-4 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-white text-xs font-bold whitespace-nowrap cursor-pointer"
                >
                  עבור למק״ט
                </button>
              </form>
            </section>
          </>
        )}

        <footer className="pt-2 pb-4 text-center text-xs text-slate-500">
          ח. סבן (1994) בע״מ • סניף החרש 10: 09-7402575 • סניף התלמיד 6: 09-7602010
        </footer>
      </main>

      {/* Product-Grounded Assistant & Cart Drawer */}
      <NoaChat
        {...(product ? { product } : {})}
        productOnly={true}
        whatsappNumber={whatsappNumber}
        screenId={`qr_${rawSku}`}
      />

      <QrOrderDrawer mediaItems={mediaItems} whatsappNumber={whatsappNumber} />
    </div>
  );
}
