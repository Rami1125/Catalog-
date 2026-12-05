// ============================================================================
// Counter Dispatch: Client-Side Queue Helper (Zero Demo PII, Zero Prices)
// ============================================================================

import type { PaintTintOrderData } from "@/types/paintOrder";

export interface DispatchCounterParams {
  id?: string;
  sku: string;
  productName: string;
  quantity: number;
  unitLabel: string;
  note: string;
  source: string;
  screenId?: string;
  createdAt?: string;
  customerName?: string;
  customerPhone?: string;
  customerStatus?: string;
  branchName?: string;
  status?: string;
  tintDetails?: PaintTintOrderData;
}

export interface DispatchedQueueItem extends DispatchCounterParams {
  id: string;
  timestamp: string;
  createdAt: string;
}

export type DispatchOrder = DispatchedQueueItem;

const STORAGE_QUEUE_KEY = "saban_counter_dispatches";

export function whatsappLink(text: string, phone: string = "972508860896"): string {
  const cleanPhone = phone.replace(/\D/g, "") || "972508860896";
  return `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(text)}`;
}

export function readDispatchQueue(): DispatchedQueueItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.warn("Could not read dispatch queue from localStorage:", err);
    return [];
  }
}

export function clearDispatchQueue(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_QUEUE_KEY);
  } catch (err) {
    console.warn("Could not clear dispatch queue from localStorage:", err);
  }
}

export function dispatchToCounter(params: DispatchCounterParams) {
  try {
    if (typeof window !== "undefined") {
      const existing = readDispatchQueue();
      const id = params.id || `ORD-${Date.now().toString(36).toUpperCase()}`;
      const now = new Date().toISOString();
      existing.unshift({
        ...params,
        id,
        timestamp: now,
        createdAt: params.createdAt || now,
      });
      window.localStorage.setItem(STORAGE_QUEUE_KEY, JSON.stringify(existing.slice(0, 50)));
    }
  } catch (err) {
    console.warn("Could not save to local storage:", err);
  }

  if (typeof window !== "undefined") {
    const win = window as unknown as {
      OneSignal?: {
        push: (cb: () => void) => void;
        sendSelfNotification: (title: string, message: string) => void;
      };
    };
    if (win.OneSignal) {
      try {
        win.OneSignal.push(() => {
          win.OneSignal?.sendSelfNotification(
            "ח. סבן — הזמנת איסוף חדשה",
            `הזמנה עבור ${params.productName} (${params.quantity} ${params.unitLabel}) ממתינה לליקוט בדלפק.`,
          );
        });
      } catch {
        // Ignore OneSignal notification error
      }
    }
  }
}
