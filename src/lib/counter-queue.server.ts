// ============================================================================
// Server-Side Shared Cross-Device Counter Queue
// Zero demo PII, zero prices. Cleanly separates public customer display vs rep view.
// ============================================================================

import { resolveProductImage } from "./media-repo";

export type CounterQueueStatus = "נקלטה" | "בליקוט" | "מוכנה לאיסוף";

export interface CounterOrderRecord {
  id: string;
  orderNumber: string;
  sku: string;
  productName: string;
  quantity: number;
  unitLabel: string;
  depositLabel?: string;
  image?: string;
  branchName: string;
  warehouseLocation?: string;
  stockQuantity?: number;
  companions?: Array<{ sku?: string; name: string; quantity?: string }>;
  customerName?: string;
  customerPhone?: string;
  vehicleType?: string;
  note?: string;
  source?: string;
  status: CounterQueueStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerCounterItem {
  id: string;
  orderNumber: string;
  sku: string;
  productName: string;
  quantity: number;
  unitLabel: string;
  depositLabel: string;
  image?: string;
  branchName: string;
  status: CounterQueueStatus;
  createdAt: string;
  updatedAt: string;
}

export interface RepCounterItem {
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

const MAX_QUEUE_LENGTH = 60;
const counterQueueStore: CounterOrderRecord[] = [];

export function normalizeCounterStatus(raw: unknown): CounterQueueStatus {
  const s = String(raw || "").trim();
  if (s.includes("מוכנ") || s.includes("לוקט") || s.includes("ready")) {
    return "מוכנה לאיסוף";
  }
  if (s.includes("ליקוט") || s.includes("הכנה") || s.includes("picking")) {
    return "בליקוט";
  }
  return "נקלטה";
}

function buildDepositLabel(sku: string, quantity: number, explicitDeposit?: string): string {
  if (explicitDeposit && explicitDeposit.trim() && explicitDeposit !== "ללא") {
    return explicitDeposit.trim();
  }
  if (["11501", "11511", "11540", "11551", "11570"].includes(sku)) {
    return "כולל פיקדון בלה (מק״ט 60002)";
  }
  if ((sku === "10002" && quantity >= 40) || quantity >= 40) {
    return "כולל פיקדון משטח עץ סבן (מק״ט 60060)";
  }
  return "ללא פיקדון";
}

export async function enqueueCounterOrder(input: {
  id?: string;
  sku: string;
  productName: string;
  quantity: number;
  unitLabel?: string;
  depositLabel?: string;
  image?: string;
  branchName?: string;
  warehouseLocation?: string;
  stockQuantity?: number;
  companions?: Array<{ sku?: string; name: string; quantity?: string }>;
  customerName?: string;
  customerPhone?: string;
  vehicleType?: string;
  note?: string;
  source?: string;
  status?: unknown;
}): Promise<CounterOrderRecord> {
  const now = new Date().toISOString();
  const orderId = input.id?.trim() || `ORD-${Date.now().toString(36).toUpperCase()}`;

  let resolvedImage = input.image?.trim() || "";
  let resolvedWarehouse = input.warehouseLocation?.trim() || "";
  let resolvedBranch = input.branchName?.trim() || "סניף החרש 10 (מחסן 4)";

  try {
    const { getLobbyProductsCached } = await import("./lobby.server");
    const { products, media } = await getLobbyProductsCached();
    const matched = products.find((p) => p.sku.trim() === input.sku.trim());
    if (matched) {
      if (!resolvedImage) {
        resolvedImage = resolveProductImage(matched.sku, matched.image, media);
      }
      if (!resolvedWarehouse) {
        resolvedWarehouse = matched.warehouseLocation || matched.preferredWarehouse || "";
      }
      if (!input.branchName && matched.preferredWarehouse) {
        resolvedBranch = matched.preferredWarehouse;
      }
    }
  } catch {
    // Non-blocking enrichment
  }

  const record: CounterOrderRecord = {
    id: orderId,
    orderNumber: orderId,
    sku: String(input.sku || "").trim(),
    productName: String(input.productName || "פריט לליקוט").trim(),
    quantity: Math.max(1, Number(input.quantity) || 1),
    unitLabel: String(input.unitLabel || "יח׳").trim(),
    depositLabel: buildDepositLabel(
      String(input.sku || ""),
      Number(input.quantity) || 1,
      input.depositLabel,
    ),
    ...(resolvedImage ? { image: resolvedImage } : {}),
    branchName: resolvedBranch,
    ...(resolvedWarehouse ? { warehouseLocation: resolvedWarehouse } : {}),
    ...(typeof input.stockQuantity === "number" ? { stockQuantity: input.stockQuantity } : {}),
    ...(input.companions?.length ? { companions: input.companions } : {}),
    ...(input.customerName?.trim() ? { customerName: input.customerName.trim() } : {}),
    ...(input.customerPhone?.trim() ? { customerPhone: input.customerPhone.trim() } : {}),
    ...(input.vehicleType?.trim() ? { vehicleType: input.vehicleType.trim() } : {}),
    ...(input.note?.trim() ? { note: input.note.trim() } : {}),
    ...(input.source?.trim() ? { source: input.source.trim() } : {}),
    status: normalizeCounterStatus(input.status),
    createdAt: now,
    updatedAt: now,
  };

  const existingIdx = counterQueueStore.findIndex((item) => item.id === record.id);
  if (existingIdx >= 0) {
    counterQueueStore[existingIdx] = record;
  } else {
    counterQueueStore.unshift(record);
    if (counterQueueStore.length > MAX_QUEUE_LENGTH) {
      counterQueueStore.length = MAX_QUEUE_LENGTH;
    }
  }

  return record;
}

export function getCustomerCounterQueue(): CustomerCounterItem[] {
  return counterQueueStore.map((item) => ({
    id: item.id,
    orderNumber: item.orderNumber,
    sku: item.sku,
    productName: item.productName,
    quantity: item.quantity,
    unitLabel: item.unitLabel,
    depositLabel: item.depositLabel || "ללא פיקדון",
    ...(item.image ? { image: item.image } : {}),
    branchName: item.branchName,
    status: item.status,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  }));
}

export function getRepCounterQueue(): RepCounterItem[] {
  return counterQueueStore.map((item) => ({
    id: item.id,
    orderNumber: item.orderNumber,
    sku: item.sku,
    productName: item.productName,
    quantity: item.quantity,
    unitLabel: item.unitLabel,
    depositLabel: item.depositLabel || "ללא פיקדון",
    ...(item.image ? { image: item.image } : {}),
    branchName: item.branchName,
    warehouseLocation: item.warehouseLocation || item.branchName,
    ...(typeof item.stockQuantity === "number" ? { stockQuantity: item.stockQuantity } : {}),
    companions: item.companions || [],
    ...(item.customerName ? { customerName: item.customerName } : {}),
    ...(item.customerPhone ? { customerPhone: item.customerPhone } : {}),
    ...(item.vehicleType ? { vehicleType: item.vehicleType } : {}),
    ...(item.note ? { note: item.note } : {}),
    ...(item.source ? { source: item.source } : {}),
    status: item.status,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  }));
}

export function updateCounterOrderStatus(
  id: string,
  status: CounterQueueStatus,
  note?: string,
): CounterOrderRecord | null {
  const target = counterQueueStore.find((item) => item.id === id || item.orderNumber === id);
  if (!target) return null;
  target.status = status;
  target.updatedAt = new Date().toISOString();
  if (typeof note === "string" && note.trim()) {
    target.note = note.trim();
  }
  return target;
}

export function deleteCounterOrder(id: string): boolean {
  const idx = counterQueueStore.findIndex((item) => item.id === id || item.orderNumber === id);
  if (idx === -1) return false;
  counterQueueStore.splice(idx, 1);
  return true;
}
