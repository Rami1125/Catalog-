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
import type { MediaRepoItem } from "@/lib/media-repo";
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

interface QrOrderDrawerProps {
  mediaItems?: MediaRepoItem[];
  whatsappNumber?: string;
  onStartNewScan?: () => void;
}

const SUPPLY_METHODS: SupplyMethod[] = [
  "איסוף עצמי מהסניף",
  "הובלת מנוף לאתר",
  "משלוח משאית חלוקה",
];

export function QrOrderDrawer({
  mediaItems = [],
  whatsappNumber,
  onStartNewScan,
}: QrOrderDrawerProps) {
  const [items, setItems] = useState<QrCartItem[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [city, setCity] = useState("הוד השרון");
  const [supplyMode, setSupplyMode] = useState<SupplyMethod>("איסוף עצמי מהסניף");
  const [isSending, setIsSending] = useState(false);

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

  const handleCheckoutWhatsApp = async () => {
    if (items.length === 0 || isSending) return;
    setIsSending(true);

    const messageText = buildWhatsAppOrderMessage({
      items,
      supplyMode,
      city,
      customerName,
    });
    const whatsappUrl = buildWhatsAppOrderUrl(messageText, whatsappNumber);

    // Sync to cross-device counter queue & Google Sheets (non-blocking for UX smoothness)
    const syncPromises = items.map((item) =>
      fetch("/api/sheets-sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "append_order",
          order: {
            sku: item.sku,
            productName: item.name,
            unitLabel: item.unitLabel,
            quantity: item.quantity,
            ...(item.deposit ? { deposit: item.deposit } : {}),
            warehouse: item.warehouse || "סניף החרש 10 (מחסן 4)",
            branchName: item.warehouse || "סניף החרש 10 (מחסן 4)",
            source: "סריקת QR / PWA",
            note: `${supplyMode}${city.trim() ? ` · יעד: ${city.trim()}` : ""}`,
            ...(customerName.trim() ? { clientName: customerName.trim() } : {}),
            createdAt: Date.now(),
          },
        }),
      }).catch(() => null),
    );
    await Promise.allSettled(syncPromises);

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
    setIsSending(false);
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
      {items.length > 0 && !isDrawerOpen && !confirmationData && (
        <div dir="rtl" className="fixed bottom-0 inset-x-0 z-40 px-4 pb-4 pt-2 pointer-events-none">
          <div className="mx-auto max-w-2xl pointer-events-auto">
            <button
              type="button"
              onClick={() => setIsDrawerOpen(true)}
              className="w-full min-h-[54px] rounded-2xl bg-[#0f172a] text-white px-4 py-3 shadow-xl border border-slate-700/80 flex items-center justify-between gap-3 hover:bg-slate-800 active:scale-[0.99] transition-all cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-xl bg-[#047857] text-white font-bold text-sm tabular-nums shrink-0">
                  {items.length}
                </span>
                <div className="text-right">
                  <p className="text-sm font-bold leading-tight text-white">
                    רשימת ההזמנה שלך ({totalUnits} יח׳)
                  </p>
                  <p className="text-xs text-slate-300 leading-tight mt-0.5">
                    לחץ לעריכה ושליחה לדלפק ולוואטסאפ הזמנות
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#047857] px-3.5 py-2 text-xs font-bold text-white whitespace-nowrap shrink-0">
                <ShoppingBag className="size-4" />
                <span>פתח הזמנה</span>
              </span>
            </button>
          </div>
        </div>
      )}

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
            <div className="sm:hidden w-10 h-1.5 bg-slate-300 rounded-full mx-auto mt-3 shrink-0" />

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

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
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
                    className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#047857]"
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
                    className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#047857]"
                  />
                </div>
              </div>
            </div>

            <div className="p-4 bg-white border-t border-slate-200 space-y-2.5 shrink-0">
              <button
                type="button"
                disabled={isSending}
                onClick={handleCheckoutWhatsApp}
                className="w-full min-h-[50px] rounded-2xl bg-[#047857] hover:bg-emerald-800 disabled:opacity-60 text-white font-bold text-sm px-5 py-3 flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition-all cursor-pointer"
              >
                <MessageCircle className="size-5" />
                <span>{isSending ? "משדר לדלפק..." : "שדר לדלפק ושלח בוואטסאפ"}</span>
              </button>

              <p className="text-[11px] text-slate-500 text-center">
                ח. סבן (1994) בע״מ • סניף החרש 10 • סניף התלמיד 6, הוד השרון
              </p>
            </div>
          </div>
        </div>
      )}

      {confirmationData && (
        <div
          dir="rtl"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-3xl bg-white text-slate-900 border border-slate-200 shadow-2xl overflow-hidden">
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
                  <CheckCircle2 className="size-12 text-[#047857] mb-2" />
                  <p className="text-lg font-bold">הרשימה נקלטה ושודרה!</p>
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
                <div className="size-10 rounded-2xl bg-emerald-50 text-[#047857] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="size-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">ההזמנה נקלטה ושודרה!</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    הפריטים סונכרנו לתור הדלפק ולהזמנה בוואטסאפ.
                  </p>
                </div>
              </div>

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
                  className="min-h-[44px] rounded-xl bg-[#047857] hover:bg-emerald-800 text-white font-bold text-xs px-4 py-2.5 flex items-center justify-center gap-1.5"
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
