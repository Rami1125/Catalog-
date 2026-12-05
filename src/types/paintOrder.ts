// ============================================================================
// Types: Paint Tint Order Definitions (Zero Demo PII)
// ============================================================================

export interface PaintTintOrderData {
  orderNumber: string;
  dateTime?: string;
  branch: string;
  source?: string;
  customerName: string;
  customerStatus?: string;
  customerPhone: string;
  estimatedPickupTime: string;
  paintItem: {
    sku: string;
    name: string;
    colorCode: string;
    colorName: string;
    colorHex: string;
    machineBase: string;
    series: string;
    quantity: string;
  };
  companions: Array<{
    sku: string;
    name: string;
    quantity: string;
  }>;
  operatorNotes?: string[];
  status: string;
}

export const EMPTY_PAINT_TINT_ORDER: PaintTintOrderData = {
  orderNumber: "חדש",
  branch: "סניף התלמיד 6 (מחסן 1)",
  source: "דלפק גיוון",
  customerName: "לקוח סבן",
  customerPhone: "",
  estimatedPickupTime: "בתיאום",
  paintItem: {
    sku: "9889488",
    name: "סופרקריל מט טמבור — 10 ליטר",
    colorCode: "0021P",
    colorName: "פנינה",
    colorHex: "#F5F2EB",
    machineBase: "בסיס P/A",
    series: "סופרקריל מט+",
    quantity: "1 פח",
  },
  companions: [],
  operatorNotes: [],
  status: "נקלטה",
};
