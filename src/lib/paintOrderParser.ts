// ============================================================================
// Paint Tint Order Parser: Parse plain text tickets into PaintTintOrderData
// Zero Demo PII defaults.
// ============================================================================

import { EMPTY_PAINT_TINT_ORDER, type PaintTintOrderData } from "@/types/paintOrder";

export function parsePaintTintOrder(text: string): PaintTintOrderData | null {
  if (!text) return null;

  const isTicket =
    text.includes("כרטיס הזמנה וגיוון צבע") ||
    text.includes("הוראת גיוון במכונה") ||
    text.includes("[PAINT_TINT_ORDER]");

  if (!isTicket) return null;

  try {
    const orderNumberMatch = text.match(/מספר הזמנה:\s*(ORD-[A-Za-z0-9]+)/i);
    const orderNumber = orderNumberMatch?.[1] || `ORD-${Date.now().toString(36).toUpperCase()}`;

    const dateTimeMatch = text.match(/תאריך ושעה:\s*([^\n\r]+)/);
    const dateTime = dateTimeMatch?.[1]?.trim() || "";

    const branchMatch = text.match(/סניף איסוף:\s*([^\n\r]+)/);
    const branch = branchMatch?.[1]?.trim() || "סניף התלמיד 6 (מחסן 1)";

    const sourceMatch = text.match(/מקור:\s*([^\n\r]+)/);
    const source = sourceMatch?.[1]?.trim() || "צ'אט שילוט ח. סבן";

    const customerNameMatch = text.match(/שם הלקוח:\s*([^\n\r\t]+?)(?:\s{2,}|סטטוס:|$)/m);
    const customerName = customerNameMatch?.[1]?.trim() || "לקוח סבן";

    const customerStatusMatch = text.match(/סטטוס:\s*([^\n\r]+)/);
    const customerStatus = customerStatusMatch?.[1]?.trim() || "איסוף עצמי";

    const phoneMatch = text.match(/טלפון:\s*([0-9-]{9,13})/);
    const customerPhone = phoneMatch?.[1]?.trim() || "";

    const pickupTimeMatch = text.match(/שעת איסוף משוערת:\s*([0-9:]+)/);
    const estimatedPickupTime = pickupTimeMatch?.[1]?.trim() || "בתיאום";

    const paintSkuMatch = text.match(/\[מק״ט:\s*([0-9]+)\]\s*([^\n\r-]+)/);
    const paintSku = paintSkuMatch?.[1]?.trim() || EMPTY_PAINT_TINT_ORDER.paintItem.sku;
    const paintName = paintSkuMatch?.[2]?.trim() || EMPTY_PAINT_TINT_ORDER.paintItem.name;

    const colorMatch = text.match(/גוון נבחר:\s*([0-9A-Za-z\s]+)\s*\(([^)]+)\)/);
    const colorCode = colorMatch?.[1]?.trim() || EMPTY_PAINT_TINT_ORDER.paintItem.colorCode;
    const colorName = colorMatch?.[2]?.trim() || EMPTY_PAINT_TINT_ORDER.paintItem.colorName;

    const hexMatch = text.match(/קוד HEX:\s*(#[0-9A-Fa-f]{6})/);
    const colorHex = hexMatch?.[1] || EMPTY_PAINT_TINT_ORDER.paintItem.colorHex;

    const machineMatch = text.match(/הוראת גיוון במכונה:\s*([^|\n\r]+)\|\s*סדרה:\s*([^\n\r]+)/);
    const machineBase = machineMatch?.[1]?.trim() || "בסיס P/A";
    const series = machineMatch?.[2]?.trim() || "סופרקריל מט+";

    const quantityMatch = text.match(/כמות:\s*([^\n\r]+)/);
    const quantity = quantityMatch?.[1]?.trim() || "1 יח׳";

    const companions: Array<{ sku: string; name: string; quantity: string }> = [];
    const companionMatches = text.matchAll(/\[מק״ט:\s*([0-9]+)\]\s*([^(\n\r]+)\(([^)]+)\)/g);
    for (const m of companionMatches) {
      if (m[1] && m[1] !== paintSku && m[2]) {
        companions.push({
          sku: m[1].trim(),
          name: m[2].trim(),
          quantity: (m[3] || "1 יח׳").trim(),
        });
      }
    }

    const statusMatch = text.match(/סטטוס ליקוט נוכחי:\s*\[\s*([^\]]+)\s*\]/);
    const status = statusMatch?.[1]?.trim() || "נקלטה";

    return {
      orderNumber,
      ...(dateTime ? { dateTime } : {}),
      branch,
      source,
      customerName,
      customerStatus,
      customerPhone,
      estimatedPickupTime,
      paintItem: {
        sku: paintSku,
        name: paintName,
        colorCode,
        colorName,
        colorHex,
        machineBase,
        series,
        quantity,
      },
      companions,
      operatorNotes: [],
      status,
    };
  } catch {
    return null;
  }
}
