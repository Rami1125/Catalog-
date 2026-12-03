import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Layers,
  MapPin,
  Minus,
  Package,
  Plus,
  QrCode,
  Scale,
  Search,
  Settings,
  Share2,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { QuickMediaAdminModal } from "@/components/admin/QuickMediaAdminModal";
import { QrOrderDrawer } from "@/components/cart/QrOrderDrawer";
import type { MediaRepoItem } from "@/lib/media-repo";
import { findProduct, normalizeSku, type Product } from "@/lib/products";
import { addItemToQrCart } from "@/lib/qr-cart";

type ProductSearch = {
  source?: string;
  warehouse?: string;
  screen_id?: string;
};

export const Route = createFileRoute("/product/$sku")({
  validateSearch: (search: Record<string, unknown>): ProductSearch => ({
    source: typeof search.source === "string" ? search.source : undefined,
    warehouse: typeof search.warehouse === "string" ? search.warehouse : undefined,
    screen_id: typeof search.screen_id === "string" ? search.screen_id : undefined,
  }),
  loader: async ({ params }) => {
    try {
      const { getLobbyProductsCached } = await import("@/lib/lobby.server");
      const { products, media } = await getLobbyProductsCached();
      const product = findProduct(products, params.sku) ?? null;
      return { product, productsCount: products.length, media };
    } catch {
      return { product: null, productsCount: 0, media: [] as MediaRepoItem[] };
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
  const [isLoading, setIsLoading] = useState<boolean>(!loaderData?.product);
  const [notFound, setNotFound] = useState<boolean>(false);

  const [qty, setQty] = useState<number>(1);
  const [justAdded, setJustAdded] = useState<boolean>(false);
  const [isSpecExpanded, setIsSpecExpanded] = useState<boolean>(true);
  const [imgError, setImgError] = useState<boolean>(false);
  const [skuSearchInput, setSkuSearchInput] = useState<string>("");
  const [adminOpen, setAdminOpen] = useState<boolean>(false);

  const loadProduct = async (targetSku: string) => {
    setIsLoading(true);
    setNotFound(false);
    setImgError(false);
    setQty(1);
    try {
      const mod = await import("@/lib/lobby.functions");
      const res = await mod.getProductBySku({ data: { sku: targetSku } });
      if (res?.media) {
        setMediaItems(res.media);
      }
      if (res?.product) {
        setProduct(res.product);
        setNotFound(false);
      } else {
        setProduct(null);
        setNotFound(true);
      }
    } catch (err) {
      console.error("Failed to fetch product by SKU:", err);
      setNotFound(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (loaderData?.product && normalizeSku(loaderData.product.sku) === rawSku) {
      setProduct(loaderData.product);
      setMediaItems(loaderData.media ?? []);
      setIsLoading(false);
      setNotFound(false);
      setImgError(false);
      return;
    }
    loadProduct(rawSku);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rawSku]);

  const handleRefreshAfterAdmin = async () => {
    try {
      const mod = await import("@/lib/lobby.functions");
      await mod.refreshLobbyCatalog();
      await loadProduct(rawSku);
    } catch {
      await loadProduct(rawSku);
    }
  };

  const handleSkuLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = normalizeSku(skuSearchInput);
    if (!clean) return;
    navigate({ to: "/product/$sku", params: { sku: clean } });
    setSkuSearchInput("");
  };

  const handleAddToOrder = () => {
    if (!product) return;
    addItemToQrCart(
      {
        sku: product.sku,
        name: product.name,
        unitLabel: product.unitLabel || "יח׳",
        warehouse: product.preferredWarehouse || undefined,
        deposit: product.deposit || undefined,
        weightKg: product.unitWeightKg,
        image: product.image,
      },
      qty,
    );
    setJustAdded(true);
    toast.success(`נוסף להזמנה: ${qty} × ${product.name}`, {
      description: `מק״ט ${product.sku} נשמר ברשימת האיסוף`,
    });
    setTimeout(() => setJustAdded(false), 2200);
  };

  const handleShare = async () => {
    if (!product) return;
    const shareText = `${product.name} (מק״ט ${product.sku}) — ח. סבן חומרי בניין`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: shareText,
          text: shareText,
          url: window.location.href,
        });
      } catch {
        // cancelled
      }
    } else {
      await navigator.clipboard.writeText(window.location.href);
      toast.info("קישור המוצר הועתק ללוח");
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

  const branchLabel = product?.preferredWarehouse || "🏭 סניף החרש 10 (מחסן 4)";

  return (
    <div dir="rtl" className="min-h-screen bg-[#f8fafc] text-[#0f172a] flex flex-col pb-28">
      {/* Top Bar: Slate-900 Header with Saban Amber Badge + Mode Switch */}
      <header className="sticky top-0 z-30 bg-[#0f172a] text-white border-b border-slate-800 px-4 py-3">
        <div className="mx-auto max-w-2xl flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <span className="inline-flex items-center justify-center rounded-lg bg-[#f59e0b] text-[#0f172a] font-black text-xs px-2.5 py-1">
              סבן
            </span>
            <span className="text-sm sm:text-base font-bold tracking-tight text-white">
              ח. סבן 1994
            </span>
          </Link>

          {/* Subtle Mode Toggle + Admin Gear */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/"
              search={{ mode: "catalog" }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <ArrowRight className="size-3.5" />
              <span>קטלוג מלא לחיפוש</span>
            </Link>

            <button
              type="button"
              onClick={() => setAdminOpen(true)}
              className="size-10 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              title="ניהול מדיה מהיר (אדמין)"
              aria-label="ניהול מדיה מהיר"
            >
              <Settings className="size-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-2xl px-4 py-5 space-y-5">
        {/* Loading State */}
        {isLoading && (
          <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center space-y-3">
            <div className="size-14 rounded-2xl bg-slate-100 text-slate-600 flex items-center justify-center mx-auto animate-pulse">
              <Package className="size-7" />
            </div>
            <h2 className="text-base font-bold text-slate-900">טוען מפרט מדף חי...</h2>
            <p className="text-xs text-slate-500">שולף נתונים ממילון הלוגיסטיקה של ח. סבן</p>
          </div>
        )}

        {/* Unknown SKU Screen with Quick Lookup Bar */}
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
                ניתן להזין מק״ט אחר לחיפוש מהיר או לעבור לקטלוג המלא.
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
                  className="w-full h-11 pr-9 pl-3 rounded-xl border border-slate-200 bg-[#f8fafc] text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#059669]"
                />
              </div>
              <button
                type="submit"
                className="h-11 px-4 rounded-xl bg-[#0f172a] text-white text-xs font-bold hover:bg-slate-800 whitespace-nowrap cursor-pointer"
              >
                חפש מק״ט
              </button>
            </form>

            <Link
              to="/"
              search={{ mode: "catalog" }}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#059669] hover:bg-emerald-700 text-white font-bold text-sm px-6 py-3"
            >
              <span>מעבר לקטלוג המלא</span>
            </Link>
          </div>
        )}

        {/* Active Price-Free QR Signage Product View */}
        {!isLoading && product && (
          <>
            {/* Hero Product Card */}
            <section className="rounded-3xl bg-white border border-slate-200 overflow-hidden">
              {/* Image Stage (aspect-[4/3], object-contain) */}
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

                {/* Top-right SKU Label */}
                <div className="absolute top-3 right-3 rounded-xl bg-[#0f172a] text-white text-xs font-mono font-bold px-3 py-1.5">
                  מק״ט {product.sku}
                </div>

                {/* Top-left Share Button */}
                <button
                  type="button"
                  onClick={handleShare}
                  className="absolute top-3 left-3 size-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="שתף מוצר"
                  title="שתף מוצר"
                >
                  <Share2 className="size-4" />
                </button>

                {/* Bottom-right Branch Availability */}
                <div className="absolute bottom-3 right-3 rounded-xl bg-slate-900/90 text-white text-xs font-semibold px-3 py-1.5 flex items-center gap-1.5">
                  <MapPin className="size-3.5 text-[#f59e0b]" />
                  <span>{branchLabel}</span>
                </div>
              </div>

              {/* Official Title & Slang Subtitle (Strictly NO Prices!) */}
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

                {/* 2-Column Logistics Info Grid */}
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

                {/* Amber Deposit Callout Banner (60060 pallet or 60002 big bag) */}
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

                {/* Touch-Friendly Quantity Stepper + "+ הוסף להזמנה" CTA */}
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
                    onClick={handleAddToOrder}
                    className="w-full min-h-[52px] rounded-2xl bg-[#059669] hover:bg-emerald-700 text-white font-bold text-base px-5 py-3 flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition-all cursor-pointer"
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

            {/* Technical Specification & Israeli Standard Card */}
            {(product.techSpec || product.manufacturerUrl) && (
              <section className="rounded-3xl bg-white border border-slate-200 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setIsSpecExpanded((v) => !v)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-3 text-right hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="size-9 rounded-xl bg-emerald-50 text-[#059669] flex items-center justify-center shrink-0">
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
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#059669] hover:underline"
                      >
                        <span>לדף המוצר באתר היצרן ↗</span>
                        <ExternalLink className="size-3.5" />
                      </a>
                    )}
                  </div>
                )}
              </section>
            )}

            {/* Quick SKU Lookup Bar at Bottom of Signage View */}
            <section className="rounded-3xl bg-white border border-slate-200 p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span className="font-bold text-slate-800">סריקה או מעבר למק״ט נוסף</span>
                <span className="flex items-center gap-1 text-slate-500">
                  <Truck className="size-3.5" />
                  <span>איסוף עצמי או משלוח לאתר</span>
                </span>
              </div>
              <form onSubmit={handleSkuLookup} className="flex items-center gap-2">
                <input
                  type="text"
                  value={skuSearchInput}
                  onChange={(e) => setSkuSearchInput(e.target.value)}
                  placeholder="הקלד מק״ט לעיון מיידי (למשל 10001)..."
                  className="flex-1 h-11 rounded-xl border border-slate-200 bg-[#f8fafc] px-3 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#059669]"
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

        {/* Official Branch Footer Signature */}
        <footer className="pt-2 pb-4 text-center text-xs text-slate-500">
          ח. סבן (1994) בע״מ • סניף החרש 10: 09-7402575 • סניף התלמיד 6: 09-7602010
        </footer>
      </main>

      {/* Persistent Floating Bottom Order Bar & Slide-Up Drawer */}
      <QrOrderDrawer
        mediaItems={mediaItems}
        onStartNewScan={() => navigate({ to: "/", search: { mode: "catalog" } })}
      />

      {/* Quick Media Admin Modal */}
      <QuickMediaAdminModal
        isOpen={adminOpen}
        onClose={() => setAdminOpen(false)}
        defaultSku={product?.sku || rawSku}
        onSynced={handleRefreshAfterAdmin}
      />
    </div>
  );
}
