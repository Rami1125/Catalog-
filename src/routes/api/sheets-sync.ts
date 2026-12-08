import { createFileRoute } from "@tanstack/react-router";
import { unauthorizedResponse, verifyAdminRequestAsync } from "@/lib/auth.server";
import { enqueueCounterOrder } from "@/lib/counter-queue.server";
import { APPS_SCRIPT_ENDPOINT, invalidateLobbyCache } from "@/lib/lobby.server";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit.server";
import { normalizeSku } from "@/lib/sku";

export const DEFAULT_APPS_SCRIPT_URL = APPS_SCRIPT_ENDPOINT;

interface SheetSyncPayload {
  action?: "append_order" | "log_chat" | "ping" | "upsert_media" | "enrich_product_5steps";
  mediaCode?: string;
  eventType?: string;
  lang?: string;
  linkedSku?: string;
  directUrl?: string;
  triggers?: string;
  updatedBy?: string;
  sku?: string;
  weightKg?: number;
  enrichedText?: string;
  complementarySkus?: string[];
  imageUrl?: string;
  videoUrl?: string;
  manufacturerUrl?: string;
  technicalSheetUrl?: string;
  verificationStatus?: string;
  order?: {
    id?: string;
    sku: string;
    productName: string;
    unitLabel?: string;
    quantity: number;
    deposit?: string;
    warehouse?: string;
    branchName?: string;
    source?: string;
    screenId?: string;
    note?: string;
    clientPhone?: string;
    clientName?: string;
    vehicleType?: string;
    createdAt?: number | string;
    companions?: Array<{ sku?: string; name: string; quantity?: string }>;
  };
  chat?: {
    id?: string;
    sku?: string;
    productName?: string;
    branch?: string;
    question?: string;
    answer?: string;
    quantity?: string | number;
    dispatched?: boolean;
    duration?: number;
  };
}

export const Route = createFileRoute("/api/sheets-sync")({
  server: {
    handlers: {
      GET: async () => {
        const webhookUrl = DEFAULT_APPS_SCRIPT_URL;
        try {
          const { getLobbyProductsCached } = await import("@/lib/lobby.server");
          const { products, media, source } = await getLobbyProductsCached();

          const digestInput = products
            .map((p) => `${p.sku}:${p.unitWeightKg ?? 0}:${(p.techSpec || "").length}`)
            .join("|");
          let hash = 2166136261;
          for (let i = 0; i < digestInput.length; i++) {
            hash ^= digestInput.charCodeAt(i);
            hash = Math.imul(hash, 16777619);
          }

          return Response.json({
            status: "connected",
            webhookUrl,
            source,
            timestamp: new Date().toISOString(),
            catalogCount: products.length,
            mediaCount: media.length,
            catalogChecksum: (hash >>> 0).toString(16),
            sheets: ["מילון_לוגיסט", "מאגר_מדיה"],
          });
        } catch (err) {
          return Response.json({
            status: "degraded",
            webhookUrl,
            error: String(err),
          });
        }
      },
      POST: async ({ request }) => {
        try {
          const body = (await request.json().catch(() => ({}))) as SheetSyncPayload;
          const webhookUrl = DEFAULT_APPS_SCRIPT_URL;

          // 0. Bi-Directional Media Sync: ADMIN ONLY
          if (body.action === "upsert_media") {
            if (!(await verifyAdminRequestAsync(request))) {
              return unauthorizedResponse("עדכון מדיה במאגר_מדיה מחייב הזדהות מנהל.");
            }

            const mediaPayload = {
              action: "upsert_media",
              mediaCode: body.mediaCode || "",
              eventType: body.eventType || "מוצר",
              lang: body.lang || "he",
              linkedSku: body.linkedSku || "",
              directUrl: body.directUrl || "",
              triggers: body.triggers || "",
              updatedBy: body.updatedBy || "מנהל דלפק",
            };

            let syncedToSheet = false;
            let remoteResult: unknown = null;
            try {
              const res = await fetch(webhookUrl, {
                method: "POST",
                headers: { "Content-Type": "text/plain;charset=utf-8" },
                body: JSON.stringify(mediaPayload),
                redirect: "follow",
                signal: AbortSignal.timeout(8000),
              });
              if (res.ok) {
                remoteResult = await res.json().catch(() => ({ ok: true }));
                syncedToSheet = true;
              }
            } catch (err) {
              console.warn("upsert_media forwarding warning:", err);
            }

            invalidateLobbyCache();

            return Response.json({
              success: true,
              syncedToSheet,
              media: mediaPayload,
              remoteResult,
            });
          }

          // 0.5. 5-Step Product Knowledge Enrichment Write-Back to מילון_לוגסטי: ADMIN ONLY
          if (body.action === "enrich_product_5steps") {
            if (!(await verifyAdminRequestAsync(request))) {
              return unauthorizedResponse("שמירת העשרת ידע ל-מילון_לוגסטי מחייבת הזדהות מנהל.");
            }

            const rl = checkRateLimit(request, "sheets-sync-enrich", 30, 60_000);
            if (!rl.allowed) {
              return rateLimitResponse(rl.retryAfterSec);
            }

            const cleanSku = normalizeSku(body.sku);
            const rawWeight = Number(body.weightKg);
            const weightKg =
              Number.isFinite(rawWeight) && rawWeight >= 0 && rawWeight <= 25000
                ? Math.round(rawWeight * 100) / 100
                : 0;
            const enrichedText =
              typeof body.enrichedText === "string" ? body.enrichedText.trim() : "";
            const complementarySkus = Array.isArray(body.complementarySkus)
              ? body.complementarySkus
                  .map((s) => normalizeSku(s))
                  .filter(Boolean)
                  .slice(0, 20)
              : [];
            const updatedBy =
              typeof body.updatedBy === "string" && body.updatedBy.trim()
                ? body.updatedBy.trim().slice(0, 80)
                : "ראמי מסארווה";

            const sanitizeMedia = (raw: unknown): string => {
              if (typeof raw !== "string") return "";
              const val = raw.trim();
              if (!val) return "";
              if (val.startsWith("https://") || val.startsWith("http://") || val.startsWith("/")) {
                return val.slice(0, 1200);
              }
              return "";
            };

            const imageUrl = sanitizeMedia(body.imageUrl);
            const videoUrl = sanitizeMedia(body.videoUrl);
            const manufacturerUrl = sanitizeMedia(body.manufacturerUrl);
            const technicalSheetUrl = sanitizeMedia(body.technicalSheetUrl);

            if (!cleanSku || !enrichedText) {
              return Response.json(
                {
                  success: false,
                  error: "חובה לציין מק״ט וטקסט מועשר לשמירה ל-מילון_לוגסטי.",
                },
                { status: 400 },
              );
            }

            const enrichPayload = {
              action: "enrich_product_5steps",
              sku: cleanSku,
              weightKg,
              enrichedText,
              complementarySkus,
              ...(imageUrl ? { imageUrl } : {}),
              ...(videoUrl ? { videoUrl } : {}),
              ...(manufacturerUrl ? { manufacturerUrl } : {}),
              ...(technicalSheetUrl ? { technicalSheetUrl } : {}),
              ...(typeof body.verificationStatus === "string" && body.verificationStatus
                ? { verificationStatus: body.verificationStatus.slice(0, 32) }
                : {}),
              updatedBy,
            };

            let syncedToSheet = false;
            let remoteResult: unknown = null;
            let remoteError = "";
            try {
              const res = await fetch(webhookUrl, {
                method: "POST",
                headers: { "Content-Type": "text/plain;charset=utf-8" },
                body: JSON.stringify(enrichPayload),
                redirect: "follow",
                signal: AbortSignal.timeout(10_000),
              });
              const parsed = (await res.json().catch(() => null)) as {
                status?: string;
                message?: string;
              } | null;
              remoteResult = parsed;
              if (res.ok && parsed?.status !== "error") {
                syncedToSheet = true;
              } else {
                remoteError = parsed?.message || `HTTP ${res.status}`;
              }
            } catch (err) {
              remoteError = err instanceof Error ? err.message : String(err);
              console.warn("enrich_product_5steps forwarding warning:", err);
            }

            invalidateLobbyCache();

            return Response.json(
              {
                success: syncedToSheet,
                syncedToSheet,
                payload: enrichPayload,
                remoteResult,
                ...(remoteError ? { error: remoteError } : {}),
              },
              { status: syncedToSheet ? 200 : 502 },
            );
          }

          // 1. Log chat to Apps Script (Strictly price-free)
          if (body.action === "log_chat" && body.chat) {
            try {
              const chatPayload = {
                action: "log_chat",
                type: "chat",
                chat: {
                  id: body.chat.id || `CHAT-${Date.now().toString(36)}`,
                  sku: body.chat.sku || "",
                  productName: body.chat.productName || "",
                  branch: body.chat.branch || "סניף החרש 10 (מחסן 4)",
                  question: body.chat.question || "",
                  answer: body.chat.answer || "",
                  quantity: body.chat.quantity || 0,
                  dispatched: Boolean(body.chat.dispatched),
                  duration: body.chat.duration || 0,
                },
                timestamp: new Date().toISOString(),
              };

              const chatRes = await fetch(webhookUrl, {
                method: "POST",
                headers: { "Content-Type": "text/plain;charset=utf-8" },
                body: JSON.stringify(chatPayload),
                redirect: "follow",
                signal: AbortSignal.timeout(6000),
              });

              const result = await chatRes.json().catch(() => ({ success: true }));
              return Response.json({
                success: true,
                syncedToSheet: true,
                chatLogged: true,
                result,
              });
            } catch (chatErr) {
              return Response.json({
                success: false,
                syncedToSheet: false,
                error: String(chatErr),
              });
            }
          }

          // 2. Append order to cross-device server queue + Apps Script (Zero Prices)
          if (!body.order) {
            return Response.json(
              { success: false, error: "חסרים פרטי הזמנה לשליחה" },
              { status: 400 },
            );
          }

          const queuedOrder = await enqueueCounterOrder({
            ...(body.order.id ? { id: body.order.id } : {}),
            sku: body.order.sku,
            productName: body.order.productName,
            quantity: body.order.quantity,
            unitLabel: body.order.unitLabel || "יח׳",
            ...(body.order.deposit ? { depositLabel: body.order.deposit } : {}),
            branchName: body.order.branchName || body.order.warehouse || "סניף החרש 10 (מחסן 4)",
            ...(body.order.warehouse ? { warehouseLocation: body.order.warehouse } : {}),
            ...(body.order.companions ? { companions: body.order.companions } : {}),
            ...(body.order.clientName ? { customerName: body.order.clientName } : {}),
            ...(body.order.clientPhone ? { customerPhone: body.order.clientPhone } : {}),
            ...(body.order.vehicleType ? { vehicleType: body.order.vehicleType } : {}),
            ...(body.order.note ? { note: body.order.note } : {}),
            source: body.order.source || "סריקת QR / PWA",
          });

          let syncedToGoogleSheet = false;
          if (webhookUrl && webhookUrl.startsWith("http")) {
            try {
              const orderPayload = {
                action: "append_order",
                type: "order",
                orderId: queuedOrder.orderNumber,
                order: {
                  orderId: queuedOrder.orderNumber,
                  sku: queuedOrder.sku,
                  productName: queuedOrder.productName,
                  quantity: queuedOrder.quantity,
                  unitLabel: queuedOrder.unitLabel,
                  originWarehouse: queuedOrder.branchName,
                  destinationAddress: queuedOrder.note || "איסוף עצמי",
                  items: [
                    {
                      sku: queuedOrder.sku,
                      name: queuedOrder.productName,
                      quantity: queuedOrder.quantity,
                      unitLabel: queuedOrder.unitLabel,
                    },
                  ],
                  clientName: queuedOrder.customerName || "",
                  clientNumber: queuedOrder.customerPhone || "",
                  source: body.order.source || "סריקת QR / PWA",
                  screenId: body.order.screenId || "pwa_client",
                  status: queuedOrder.status,
                  note: queuedOrder.note || "",
                },
                timestamp: new Date().toISOString(),
              };

              const sheetRes = await fetch(webhookUrl, {
                method: "POST",
                headers: { "Content-Type": "text/plain;charset=utf-8" },
                body: JSON.stringify(orderPayload),
                redirect: "follow",
                signal: AbortSignal.timeout(7000),
              });
              syncedToGoogleSheet = sheetRes.ok;
            } catch (forwardErr) {
              console.warn("Could not forward order to Google Sheets Apps Script:", forwardErr);
            }
          }

          return Response.json({
            success: true,
            syncedToGoogleSheet,
            id: queuedOrder.id,
            orderId: queuedOrder.orderNumber,
            order: queuedOrder,
            message: "ההזמנה נקלטה בתור הדלפק",
          });
        } catch (error) {
          console.error("Sheets sync error:", error);
          return Response.json(
            { success: false, error: "Internal sync error", details: String(error) },
            { status: 500 },
          );
        }
      },
    },
  },
});
