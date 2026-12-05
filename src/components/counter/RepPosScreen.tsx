import {
  CheckCircle2,
  Layers,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  Smartphone,
  Store,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { AdminAuthGate } from "@/components/admin/AdminAuthGate";
import { Button } from "@/components/ui/button";
import { whatsappLink } from "@/lib/counter-dispatch";

type CounterQueueStatus = "נקלטה" | "בליקוט" | "מוכנה לאיסוף";

interface RepQueueItem {
  id: string;
  orderNumber: string;
  sku: string;
  productName: string;
  quantity: number;
  unitLabel: string;
  depositLabel: string;
  image?: string;
  branchName: string;
  warehouseLocation: string;
  stockQuantity?: number;
  companions: Array<{ sku?: string; name: string; quantity?: string }>;
  customerName?: string;
  customerPhone?: string;
  vehicleType?: string;
  note?: string;
  source?: string;
  status: CounterQueueStatus;
  createdAt: string;
  updatedAt: string;
}

const STATUS_OPTIONS: CounterQueueStatus[] = ["נקלטה", "בליקוט", "מוכנה לאיסוף"];

function RepPosBoard({ whatsappNumber }: { whatsappNumber: string }) {
  const [orders, setOrders] = useState<RepQueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchRepQueue = useCallback(async () => {
    try {
      const res = await fetch("/api/counter-queue?view=rep", { credentials: "include" });
      if (!res.ok) return;
      const data = (await res.json()) as { orders?: RepQueueItem[] };
      if (Array.isArray(data.orders)) {
        setOrders(data.orders);
      }
    } catch {
      // Non-blocking retry
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchRepQueue();
    const timer = setInterval(() => void fetchRepQueue(), 3000);
    return () => clearInterval(timer);
  }, [fetchRepQueue]);

  const handleStatusChange = async (id: string, status: CounterQueueStatus) => {
    setUpdatingId(id);
    try {
      const res = await fetch("/api/counter-queue", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) {
        toast.error("שגיאה בעדכון סטטוס ההזמנה");
        return;
      }
      setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
      toast.success(`סטטוס הזמנה ${id} עודכן ל"${status}"`);
    } catch {
      toast.error("תקלת תקשורת בעדכון הדלפק");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRemoveOrder = async (id: string) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/counter-queue?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (res.ok) {
        setOrders((prev) => prev.filter((o) => o.id !== id));
        toast.info(`הזמנה ${id} הוסרה מתור הדלפק`);
      }
    } catch {
      toast.error("שגיאה בהסרת הזמנה");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-[#0f172a] flex items-center gap-2">
            <Store className="size-6 text-[#f59e0b]" />
            <span>עמדת נציג דלפק (POS) — תור ליקוט ומסירה</span>
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            עדכון סטטוס בזמן אמת משתקף מיידית במסך התור של הלקוחות (ללא חשיפת נתוני מחסן פנימיים)
          </p>
        </div>

        <Button
          variant="outline"
          onClick={() => void fetchRepQueue()}
          className="rounded-xl text-xs flex items-center gap-1.5 h-10"
        >
          <RefreshCw className="size-3.5" />
          <span>רענן עכשיו ({orders.length})</span>
        </Button>
      </div>

      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-3xl border border-slate-200 bg-white p-5 h-52 animate-pulse"
            />
          ))}
        </div>
      )}

      {!loading && orders.length === 0 && (
        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center space-y-2">
          <Package className="size-10 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">אין הזמנות ממתינות לליקוט</h3>
          <p className="text-xs text-slate-500">
            הזמנות חדשות שנשלחות מעגלת ה-QR יופיעו כאן אוטומטית תוך 3 שניות.
          </p>
        </div>
      )}

      {!loading && orders.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {orders.map((order) => (
            <article
              key={order.id}
              className="rounded-3xl border border-slate-200 bg-white p-5 space-y-4 shadow-xs flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-mono font-bold text-[#f59e0b] bg-[#0f172a] px-2.5 py-0.5 rounded-lg">
                      {order.orderNumber}
                    </span>
                    <h4 className="font-bold text-base text-[#0f172a] mt-1.5 leading-snug">
                      {order.productName}
                    </h4>
                    <span className="text-xs font-mono text-[#047857] font-semibold">
                      מק״ט: {order.sku}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={updatingId === order.id}
                    onClick={() => void handleRemoveOrder(order.id)}
                    className="size-8 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                    title="הסר מתור הדלפק"
                    aria-label="הסר הזמנה"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>

                <div className="rounded-2xl bg-[#f8fafc] border border-slate-200/80 p-3 text-xs space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-500">כמות מבוקשת:</span>
                    <span className="font-bold text-slate-900 tabular-nums">
                      {order.quantity} {order.unitLabel}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">מיקום מחסן (פנימי):</span>
                    <span className="font-bold text-slate-800 flex items-center gap-1">
                      <MapPin className="size-3 text-[#f59e0b]" />
                      {order.warehouseLocation}
                    </span>
                  </div>
                  {typeof order.stockQuantity === "number" && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">יתרת מלאי מדווחת:</span>
                      <span className="font-bold text-slate-900 tabular-nums">
                        {order.stockQuantity}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-slate-500">סיווג פיקדון:</span>
                    <span className="font-semibold text-amber-800 flex items-center gap-1">
                      <Layers className="size-3" />
                      {order.depositLabel}
                    </span>
                  </div>
                  {order.customerName && (
                    <div className="flex justify-between pt-1 border-t border-slate-200/70">
                      <span className="text-slate-500">לקוח:</span>
                      <span className="font-bold text-slate-900">{order.customerName}</span>
                    </div>
                  )}
                  {order.customerPhone && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">טלפון:</span>
                      <span className="font-mono text-slate-800 flex items-center gap-1">
                        <Phone className="size-3" />
                        {order.customerPhone}
                      </span>
                    </div>
                  )}
                  {order.note && (
                    <p className="text-[11px] text-slate-600 pt-1 border-t border-slate-200/70">
                      הערה: {order.note}
                    </p>
                  )}
                </div>

                {order.companions.length > 0 && (
                  <div className="rounded-xl bg-amber-50 border border-amber-200/80 p-2.5 text-[11px] text-amber-900 space-y-1">
                    <span className="font-bold block">פריטים משלימים מומלצים לליקוט:</span>
                    {order.companions.map((comp, idx) => (
                      <div key={idx} className="flex items-center justify-between">
                        <span>• {comp.name}</span>
                        {comp.quantity && <span className="font-mono">{comp.quantity}</span>}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2.5 pt-2 border-t border-slate-100">
                <div className="grid grid-cols-3 gap-1.5">
                  {STATUS_OPTIONS.map((st) => {
                    const active = order.status === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        disabled={updatingId === order.id}
                        onClick={() => void handleStatusChange(order.id, st)}
                        className={`h-9 rounded-xl text-[11px] font-bold transition-colors flex items-center justify-center gap-1 cursor-pointer ${
                          active
                            ? st === "מוכנה לאיסוף"
                              ? "bg-[#047857] text-white"
                              : "bg-[#0f172a] text-[#f59e0b]"
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                        }`}
                      >
                        {active && <CheckCircle2 className="size-3 shrink-0" />}
                        <span>{st}</span>
                      </button>
                    );
                  })}
                </div>

                <a
                  href={whatsappLink(
                    `שלום${order.customerName ? ` ${order.customerName}` : ""}, עדכון מדלפק ח. סבן על הזמנה ${order.orderNumber} (${order.productName}, כמות: ${order.quantity} ${order.unitLabel}) — סטטוס נוכחי: ${order.status}.`,
                    order.customerPhone || whatsappNumber,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-10 rounded-xl bg-[#047857] hover:bg-emerald-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Smartphone className="size-3.5" />
                  <span>עדכן לקוח בוואטסאפ</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export function RepPosScreen({ whatsappNumber }: { whatsappNumber: string }) {
  return (
    <AdminAuthGate
      title="עמדת נציג דלפק (POS)"
      subtitle="הזן קוד PIN צוות לצפייה בנתוני מחסן ועדכון סטטוס ליקוט"
    >
      <RepPosBoard whatsappNumber={whatsappNumber} />
    </AdminAuthGate>
  );
}
