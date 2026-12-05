// ============================================================================
// Persistent QR Cart (saban_qr_cart) & Price-Free WhatsApp Order Builder
// ============================================================================

export type SupplyMethod = "איסוף עצמי מהסניף" | "הובלת מנוף לאתר" | "משלוח משאית חלוקה";

export interface QrCartItem {
  sku: string;
  name: string;
  unitLabel: string;
  quantity: number;
  warehouse?: string;
  deposit?: string;
  weightKg?: number;
  image?: string;
}

export const QR_CART_STORAGE_KEY = "saban_qr_cart";
export const QR_CART_EVENT = "saban:qr_cart:change";
export const WHATSAPP_ORDER_PHONE = "972508860896";

export function readQrCart(): QrCartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(QR_CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeQrCart(items: QrCartItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(QR_CART_STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new CustomEvent(QR_CART_EVENT));
  } catch (err) {
    console.warn("Could not persist saban_qr_cart:", err);
  }
}

export function addItemToQrCart(item: Omit<QrCartItem, "quantity">, qty: number = 1): QrCartItem[] {
  const current = readQrCart();
  const safeQty = Math.max(1, Math.round(qty));
  const idx = current.findIndex((i) => i.sku === item.sku);
  if (idx >= 0) {
    current[idx] = {
      ...current[idx]!,
      ...item,
      quantity: current[idx]!.quantity + safeQty,
    };
  } else {
    current.push({ ...item, quantity: safeQty });
  }
  writeQrCart(current);
  return current;
}

export function updateQrCartItemQty(sku: string, quantity: number): QrCartItem[] {
  const current = readQrCart();
  const next =
    quantity <= 0
      ? current.filter((i) => i.sku !== sku)
      : current.map((i) => (i.sku === sku ? { ...i, quantity: Math.round(quantity) } : i));
  writeQrCart(next);
  return next;
}

export function removeQrCartItem(sku: string): QrCartItem[] {
  const next = readQrCart().filter((i) => i.sku !== sku);
  writeQrCart(next);
  return next;
}

export function clearQrCart(): void {
  writeQrCart([]);
}

export function buildWhatsAppOrderMessage(params: {
  items: QrCartItem[];
  supplyMode: SupplyMethod;
  city: string;
  customerName: string;
}): string {
  const lines = params.items.map(
    (item, idx) =>
      `${idx + 1}. ${item.name} (מק״ט ${item.sku}) — כמות: ${item.quantity} ${item.unitLabel || "יח׳"}`,
  );

  const cityLine = params.city.trim() ? `📍 לאתר ב${params.city.trim()}` : "📍 לאתר: טרם צוין יעד";
  const nameLine = params.customerName.trim()
    ? `👤 שם: ${params.customerName.trim()}`
    : "👤 שם: לקוח סריקת שילוט";

  return [
    "שלום ח. סבן,",
    "סרקתי מוצרים מהשילוט בסניף ואשמח להזמין / לקבל הצעה:",
    "",
    ...lines,
    "",
    `🚚 אופן אספקה: ${params.supplyMode}`,
    cityLine,
    nameLine,
  ].join("\n");
}

export function buildWhatsAppOrderUrl(
  message: string,
  phone: string = WHATSAPP_ORDER_PHONE,
): string {
  const cleanedPhone = phone.replace(/\D/g, "") || WHATSAPP_ORDER_PHONE;
  return `https://api.whatsapp.com/send?phone=${cleanedPhone}&text=${encodeURIComponent(message)}`;
}
