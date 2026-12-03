import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  MapPin,
  MessageCircle,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  User,
  X,
} from "lucide-react";
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppOrderUrl,
  clearQrCart,
  QR_CART_EVENT,
  readQrCart,
  removeQrCartItem,
  updateQrCartItemQty,
  type QrCartItem,
  type SupplyMethod,
} from "@/lib/qr-cart";
import type { MediaRepoItem } from "@/lib/media-repo";

interface QrOrderDrawerProps {
  mediaItems?: MediaRepoItem[];
  onStartNewScan?: () => void;
}

const SUPPLY_METHODS: SupplyMethod[] = [
  "איסוף עצמי מהסניף",
  "הובלת מנוף לאתר",
  "משלוח משאית חלוקה",
];

export function QrOrderDrawer({ mediaItems = [], onStartNewScan }: QrOrderDrawerProps) {
  const [items, setItems] = useState<QrCartItem[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [city, setCity] = useState("הוד השרון");
  const [supplyMode, setSupplyMode] = useState<SupplyMethod>("איסוף עצמי מהסניף");

  // Celebratory SUCCESS_ORDER Confirmation Modal state
  const [confirmationData, setConfirmationData] = useState<{
    whatsappUrl: string;
    messageText: string;
    itemsSnapshot: QrCartItem[];
    supplyMode: SupplyMethod;
    city: string;
    customerName: string;
  } | null>(null);

  useEffect(() => {
    const sync = () => setItems(readQrCart());
    sync();
    window.addEventListener(QR_CART_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(QR_CART_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const totalUnits = useMemo(() => items.reduce((acc, item) => acc + item.quantity, 0), [items]);

  const successMedia = useMemo(() => {
    return mediaItems.find((m) => m.mediaCode.trim().toUpperCase() === "SUCCESS_ORDER") || null;
  }, [mediaItems]);

  const handleCheckoutWhatsApp = () => {
    if (items.length === 0) return;
    const messageText = buildWhatsAppOrderMessage({
      items,
      supplyMode,
      city,
      customerName,
    });
    const whatsappUrl = buildWhatsAppOrderUrl(messageText);

    // Trigger WhatsApp redirect safely without window.alert/window.open issues
    const link = document.createElement("a");
    link.href = whatsappUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setConfirmationData({
      whatsappUrl,
      messageText,
      itemsSnapshot: [...items],
      supplyMode,
      city,
      customerName,
    });
    setIsDrawerOpen(false);
  };

  const handleResetAndNewScan = () => {
    clearQrCart();
    setConfirmationData(null);
    onStartNewScan?.();
  };

  if (items.length === 0 && !confirmationData) {
    return null;
  }

  return (
    <>
      {/* Floating Bottom Bar (<= 15% mobile viewport height) */}
      {items.length > 0 && !isDrawerOpen && !confirmationData && (
        <div dir="rtl" className="fixed bottom-0 inset-x-0 z-40 px-4 pb-4 pt-2 pointer-events-none">
          <div className="mx-auto max-w-2xl pointer-events-auto">
            <button
              type="button"
              onClick={() => setIsDrawerOpen(true)}
              className="w-full min-h-[54px] rounded-2xl bg-[#0f172a] text-white px-4 py-3 shadow-xl border border-slate-700/80 flex items-center justify-between gap-3 hover:bg-slate-800 active:scale-[0.99] transition-all cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-xl bg-[#059669] text-white font-bold text-sm tabular-nums shrink-0">
                  {items.length}
                </span>
                <div className="text-right">
                  <p className="text-sm font-bold leading-tight text-white">
                    רשימת ההזמנה שלך ({totalUnits} יח׳)
                  </p>
                  <p className="text-xs text-slate-300 leading-tight mt-0.5">
                    לחץ לעריכה ושליחה לוואטסאפ הזמנות
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#059669] px-3.5 py-2 text-xs font-bold text-white whitespace-nowrap shrink-0">
                <ShoppingBag className="size-4" />
                <span>פתח הזמנה</span>
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Slide-Up Order Drawer */}
      {isDrawerOpen && (
        <div
          dir="rtl"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs"
          onClick={() => setIsDrawerOpen(false)}
        >
          <div
            className="w-full sm:max-w-lg max-h-[90vh] bg-[#f8fafc] text-[#0f172a] rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile drag handle */}
            <div className="sm:hidden w-10 h-1.5 bg-slate-300 rounded-full mx-auto mt-3 shrink-0" />

            {/* Drawer Header */}
            <div className="px-5 py-4 bg-[#0f172a] text-white flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center justify-center rounded-lg bg-[#f59e0b] text-[#0f172a] font-bold text-xs px-2 py-1">
                  סבן
                </span>
                <div>
                  <h3 className="text-base font-bold leading-tight">רשימת הזמנה לשליחה</h3>
                  <p className="text-xs text-slate-300 tabular-nums">
                    {items.length} פריטים · {totalUnits} יחידות סה״כ
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="סגור מגירה"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* Items List */}
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.sku}
                    className="rounded-2xl bg-white border border-slate-200 p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-mono text-slate-500">מק״ט {item.sku}</p>
                      <h4 className="text-sm font-bold text-slate-900 leading-snug line-clamp-2">
                        {item.name}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        יחידה: {item.unitLabel}
                        {item.warehouse ? ` · ${item.warehouse}` : ""}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateQrCartItemQty(item.sku, item.quantity - 1)}
                        className="size-9 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-700 cursor-pointer"
                        aria-label="הפחת כמות"
                      >
                        <Minus className="size-4" />
                      </button>
                      <span className="w-8 text-center font-bold text-sm tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQrCartItemQty(item.sku, item.quantity + 1)}
                        className="size-9 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-700 cursor-pointer"
                        aria-label="הוסף כמות"
                      >
                        <Plus className="size-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeQrCartItem(item.sku)}
                        className="size-9 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center cursor-pointer"
                        aria-label="הסר מוצר"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Supply Method Selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Truck className="size-4 text-slate-500" />
                  <span>אופן אספקה מבוקש</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {SUPPLY_METHODS.map((method) => {
                    const active = supplyMode === method;
                    return (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setSupplyMode(method)}
                        className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold border transition-colors text-center cursor-pointer ${
                          active
                            ? "bg-[#0f172a] text-white border-[#0f172a]"
                            : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        {method}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Customer Name & Target City */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="qr-customer-name"
                    className="text-xs font-bold text-slate-700 flex items-center gap-1.5"
                  >
                    <User className="size-3.5 text-slate-500" />
                    <span>שם לקוח / קבלן (אופציונלי)</span>
                  </label>
                  <input
                    id="qr-customer-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="למשל: אבי כהן בנייה"
                    className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#059669]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="qr-target-city"
                    className="text-xs font-bold text-slate-700 flex items-center gap-1.5"
                  >
                    <MapPin className="size-3.5 text-slate-500" />
                    <span>יישוב / אתר יעד</span>
                  </label>
                  <input
                    id="qr-target-city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="למשל: הוד השרון / רעננה"
                    className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#059669]"
                  />
                </div>
              </div>
            </div>

            {/* Footer Checkout CTA */}
            <div className="p-4 bg-white border-t border-slate-200 space-y-2.5 shrink-0">
              <button
                type="button"
                onClick={handleCheckoutWhatsApp}
                className="w-full min-h-[50px] rounded-2xl bg-[#059669] hover:bg-emerald-700 text-white font-bold text-sm px-5 py-3 flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition-all cursor-pointer"
              >
                <MessageCircle className="size-5" />
                <span>שלח רשימה בוואטסאפ להזמנות</span>
              </button>

              <p className="text-[11px] text-slate-500 text-center">
                ח. סבן (1994) בע״מ • סניף החרש 10: 09-7402575 • סניף התלמיד 6: 09-7602010
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Celebratory SUCCESS_ORDER Confirmation Modal */}
      {confirmationData && (
        <div
          dir="rtl"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-3xl bg-white text-slate-900 border border-slate-200 shadow-2xl overflow-hidden">
            {/* SUCCESS_ORDER Graphic from מאגר_מדיה */}
            <div className="relative aspect-[16/9] bg-[#0f172a] flex items-center justify-center overflow-hidden">
              {successMedia?.normalizedUrl ? (
                <img
                  src={successMedia.normalizedUrl}
                  alt="אישור הזמנה ח. סבן"
                  referrerPolicy="no-referrer"
                  className="size-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-white p-6 text-center">
                  <CheckCircle2 className="size-12 text-[#059669] mb-2" />
                  <p className="text-lg font-bold">רשימת ההזמנה מוכנה בוואטסאפ!</p>
                </div>
              )}
              <button
                type="button"
                onClick={() => setConfirmationData(null)}
                className="absolute top-3 left-3 size-9 rounded-full bg-slate-950/70 text-white flex items-center justify-center hover:bg-slate-950 cursor-pointer"
                aria-label="סגור אישור"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-start gap-3">
                <div className="size-10 rounded-2xl bg-emerald-50 text-[#059669] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="size-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">ההזמנה הועברה לוואטסאפ!</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    צוות ההזמנות של ח. סבן קיבל את הפירוט ללא צורך בהמתנה בדלפק.
                  </p>
                </div>
              </div>

              {/* Order Summary (Price-Free) */}
              <div className="rounded-2xl bg-[#f8fafc] border border-slate-200 p-3.5 space-y-2 max-h-44 overflow-y-auto">
                {confirmationData.itemsSnapshot.map((item) => (
                  <div
                    key={item.sku}
                    className="flex items-center justify-between gap-2 text-xs border-b border-slate-200/70 pb-1.5 last:border-none last:pb-0"
                  >
                    <span className="font-semibold text-slate-800 truncate">
                      <Package className="size-3.5 inline ml-1 text-slate-400" />
                      {item.name} ({item.sku})
                    </span>
                    <span className="font-bold text-[#0f172a] whitespace-nowrap tabular-nums">
                      {item.quantity} {item.unitLabel}
                    </span>
                  </div>
                ))}
                <div className="pt-1.5 text-[11px] text-slate-600 flex items-center justify-between">
                  <span>{confirmationData.supplyMode}</span>
                  <span>{confirmationData.city || "הוד השרון"}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <a
                  href={confirmationData.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] rounded-xl bg-[#059669] hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2.5 flex items-center justify-center gap-1.5"
                >
                  <MessageCircle className="size-4" />
                  <span>פתח שוב בוואטסאפ</span>
                </a>

                <button
                  type="button"
                  onClick={handleResetAndNewScan}
                  className="min-h-[44px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs px-4 py-2.5 cursor-pointer"
                >
                  התחל סריקה חדשה
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
