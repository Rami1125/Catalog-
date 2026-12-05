import { CheckCircle2, Clock, Layers, MapPin, Package } from "lucide-react";
import { useEffect, useState } from "react";
import { SabanLogo } from "@/components/brand/SabanLogo";

type CustomerQueueStatus = "נקלטה" | "בליקוט" | "מוכנה לאיסוף";

interface CustomerQueueItem {
  id: string;
  orderNumber: string;
  sku: string;
  productName: string;
  quantity: number;
  unitLabel: string;
  depositLabel: string;
  image?: string;
  branchName: string;
  status: CustomerQueueStatus;
  createdAt: string;
  updatedAt: string;
}

const STEPS: CustomerQueueStatus[] = ["נקלטה", "בליקוט", "מוכנה לאיסוף"];

export function CustomerCounterScreen() {
  const [orders, setOrders] = useState<CustomerQueueItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadQueue = async () => {
      try {
        const res = await fetch("/api/counter-queue?view=customer");
        if (!res.ok) return;
        const data = (await res.json()) as { orders?: CustomerQueueItem[] };
        if (!cancelled && Array.isArray(data.orders)) {
          setOrders(data.orders);
        }
      } catch {
        // Silent retry every 3 seconds
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadQueue();
    const timer = setInterval(() => void loadQueue(), 3000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  return (
    <main
      dir="rtl"
      className="flex-1 w-full bg-[#0f172a] text-white px-4 sm:px-8 py-6 sm:py-8 min-h-[calc(100vh-80px)]"
    >
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap border-b border-slate-800 pb-5">
          <div className="flex items-center gap-4">
            <SabanLogo size="md" showTagline={false} />
            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                מסך תור לקוחות בדלפק
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                סטטוס הכנת הזמנות בזמן אמת · ח. סבן חומרי בניין (1994) בע״מ
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 border border-slate-700 px-3.5 py-2 text-slate-200 tabular-nums">
              <Clock className="size-4 text-[#f59e0b]" />
              <span>הזמנות פעילות: {orders.length}</span>
            </span>
          </div>
        </div>

        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="rounded-3xl bg-slate-900/70 border border-slate-800 p-6 h-56 animate-pulse"
              />
            ))}
          </div>
        )}

        {!loading && orders.length === 0 && (
          <div className="rounded-3xl bg-slate-900/70 border border-slate-800 p-12 text-center space-y-3 max-w-xl mx-auto">
            <Package className="size-12 text-[#f59e0b] mx-auto opacity-85" />
            <h2 className="text-xl font-black text-white">תור הדלפק פנוי כרגע</h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              כל הזמנה שתישלח מסריקת QR בקטלוג או בדף המוצר תופיע כאן מיד עם מד התקדמות ליקוט.
            </p>
          </div>
        )}

        {!loading && orders.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {orders.map((order) => {
              const activeStepIdx = Math.max(0, STEPS.indexOf(order.status));
              const isReady = order.status === "מוכנה לאיסוף";

              return (
                <article
                  key={order.id}
                  className={`rounded-3xl border p-5 flex flex-col justify-between gap-4 transition-all ${
                    isReady
                      ? "bg-[#047857]/15 border-[#047857]/60 shadow-lg"
                      : "bg-slate-900/90 border-slate-800"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className="size-20 rounded-2xl bg-white p-2 border border-slate-700 flex items-center justify-center shrink-0 overflow-hidden">
                      {order.image ? (
                        <img
                          src={order.image}
                          alt={order.productName}
                          referrerPolicy="no-referrer"
                          className="max-h-full max-w-full object-contain"
                        />
                      ) : (
                        <Package className="size-8 text-slate-400" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-black text-[#f59e0b] bg-[#f59e0b]/15 px-2.5 py-0.5 rounded-lg">
                          {order.orderNumber}
                        </span>
                        <span className="font-mono text-[11px] text-slate-400">
                          מק״ט {order.sku}
                        </span>
                      </div>

                      <h2 className="text-base font-black text-white leading-snug line-clamp-2">
                        {order.productName}
                      </h2>

                      <div className="flex items-center gap-3 text-xs text-slate-300 flex-wrap tabular-nums">
                        <span className="font-bold text-white">
                          כמות: {order.quantity} {order.unitLabel}
                        </span>
                        <span className="text-slate-500">·</span>
                        <span className="inline-flex items-center gap-1 text-amber-300">
                          <Layers className="size-3.5" />
                          {order.depositLabel}
                        </span>
                      </div>

                      <p className="text-[11px] text-slate-400 flex items-center gap-1">
                        <MapPin className="size-3 text-[#f59e0b] shrink-0" />
                        <span className="truncate">{order.branchName}</span>
                      </p>
                    </div>
                  </div>

                  {/* 3-Step Visual Progress Bar: נקלטה -> בליקוט -> מוכנה לאיסוף */}
                  <div className="pt-3 border-t border-slate-800/80 space-y-2.5">
                    <div className="grid grid-cols-3 gap-2">
                      {STEPS.map((step, idx) => {
                        const completed = idx <= activeStepIdx;
                        const current = idx === activeStepIdx;
                        return (
                          <div key={step} className="space-y-1.5">
                            <div
                              className={`h-2 rounded-full transition-all ${
                                completed
                                  ? isReady
                                    ? "bg-[#047857]"
                                    : "bg-[#f59e0b]"
                                  : "bg-slate-800"
                              }`}
                            />
                            <div
                              className={`text-[11px] font-bold flex items-center justify-center gap-1 ${
                                current
                                  ? isReady
                                    ? "text-emerald-300"
                                    : "text-[#f59e0b]"
                                  : completed
                                    ? "text-slate-200"
                                    : "text-slate-500"
                              }`}
                            >
                              {completed && isReady && idx === 2 && (
                                <CheckCircle2 className="size-3 shrink-0" />
                              )}
                              <span>{step}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
