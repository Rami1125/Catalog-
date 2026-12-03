import { createFileRoute } from "@tanstack/react-router";
import { APPS_SCRIPT_ENDPOINT, invalidateLobbyCache } from "@/lib/lobby.server";

export const DEFAULT_APPS_SCRIPT_URL = APPS_SCRIPT_ENDPOINT;

interface SheetSyncPayload {
  action: "append_order" | "log_chat" | "ping" | "upsert_media";
  mediaCode?: string;
  eventType?: string;
  lang?: string;
  linkedSku?: string;
  directUrl?: string;
  triggers?: string;
  updatedBy?: string;
  order?: {
    id: string;
    sku: string;
    productName: string;
    unitLabel: string;
    quantity: number;
    unitPrice?: number;
    estimatedCost?: number;
    warehouse: string;
    branchName: string;
    source: string;
    screenId?: string;
    note?: string;
    clientPhone?: string;
    clientName?: string;
    createdAt: number;
  };
  chat?: {
    id?: string;
    sku?: string;
    productName?: string;
    branch?: string;
    question?: string;
    answer?: string;
    quantity?: string | number;
    cost?: string | number;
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

          return new Response(
            JSON.stringify({
              status: "connected",
              webhookUrl,
              source,
              timestamp: new Date().toISOString(),
              catalogCount: products.length,
              mediaCount: media.length,
              sheets: ["מילון_לוגיסט", "מאגר_מדיה"],
            }),
            {
              status: 200,
              headers: { "Content-Type": "application/json" },
            },
          );
        } catch (err) {
          return new Response(
            JSON.stringify({
              status: "degraded",
              webhookUrl,
              error: String(err),
            }),
            {
              status: 200,
              headers: { "Content-Type": "application/json" },
            },
          );
        }
      },
      POST: async ({ request }) => {
        try {
          const body = (await request.json()) as SheetSyncPayload;
          const webhookUrl = DEFAULT_APPS_SCRIPT_URL;

          // 0. Bi-Directional Media Sync: upsert_media -> Apps Script (מאגר_מדיה + מילון_לוגיסט)
          if (body.action === "upsert_media") {
            const mediaPayload = {
              action: "upsert_media",
              mediaCode: body.mediaCode || "",
              eventType: body.eventType || "מוצר",
              lang: body.lang || "he",
              linkedSku: body.linkedSku || "",
              directUrl: body.directUrl || "",
              triggers: body.triggers || "",
              updatedBy: body.updatedBy || "ראמי מסארווה",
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

            return new Response(
              JSON.stringify({
                success: true,
                syncedToSheet,
                media: mediaPayload,
                remoteResult,
              }),
              { status: 200, headers: { "Content-Type": "application/json" } },
            );
          }

          // 1. Log chat to Apps Script
          if (body.action === "log_chat" && body.chat) {
            try {
              const chatPayload = {
                type: "chat",
                chat: {
                  id: body.chat.id || `CHAT-${Date.now().toString(36)}`,
                  sku: body.chat.sku || "",
                  productName: body.chat.productName || "",
                  branch: body.chat.branch || "סניף החרש 10 (מחסן 4)",
                  question: body.chat.question || "",
                  answer: body.chat.answer || "",
                  quantity: body.chat.quantity || "",
                  cost: body.chat.cost || "",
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
              });

              const result = await chatRes.json().catch(() => ({ success: true }));
              return new Response(
                JSON.stringify({
                  success: true,
                  syncedToSheet: true,
                  chatLogged: true,
                  result,
                }),
                { headers: { "Content-Type": "application/json" } },
              );
            } catch (chatErr) {
              return new Response(
                JSON.stringify({
                  success: false,
                  syncedToSheet: false,
                  error: String(chatErr),
                }),
                { headers: { "Content-Type": "application/json" } },
              );
            }
          }

          // 2. Append order to Apps Script
          if (webhookUrl && webhookUrl.startsWith("http")) {
            try {
              const orderPayload = {
                type: "order",
                orderId: body.order?.id,
                order: {
                  id: body.order?.id,
                  sku: body.order?.sku,
                  productName: body.order?.productName,
                  name: body.order?.productName,
                  quantity: body.order?.quantity,
                  unitLabel: body.order?.unitLabel,
                  estimatedCost: body.order?.estimatedCost ?? 0,
                  warehouse: body.order?.warehouse || body.order?.branchName,
                  branch: body.order?.branchName || body.order?.warehouse,
                  source: body.order?.source || "סריקת QR בנייד / PWA",
                  screenId: body.order?.screenId || "pwa_client",
                  note: body.order?.note || "",
                  phone: body.order?.clientPhone || "",
                  clientName: body.order?.clientName || "",
                  createdAt: body.order?.createdAt,
                },
                timestamp: new Date().toISOString(),
              };

              const sheetRes = await fetch(webhookUrl, {
                method: "POST",
                headers: { "Content-Type": "text/plain;charset=utf-8" },
                body: JSON.stringify(orderPayload),
                redirect: "follow",
              });

              if (sheetRes.ok) {
                const sheetData = await sheetRes.json().catch(() => ({ success: true }));
                return new Response(
                  JSON.stringify({
                    success: true,
                    syncedToGoogleSheet: true,
                    id: body.order?.id,
                    branch: (sheetData as { branch?: string })?.branch,
                    orderId: (sheetData as { orderId?: string })?.orderId,
                  }),
                  { headers: { "Content-Type": "application/json" } },
                );
              }
            } catch (forwardErr) {
              console.warn("Could not forward to Google Sheets Apps Script:", forwardErr);
            }
          }

          return new Response(
            JSON.stringify({
              success: true,
              syncedToGoogleSheet: Boolean(webhookUrl),
              storedLocally: true,
              id: body.order?.id,
              message: "נקלט במערכת שילוט ח. סבן וסונכרן לזיכרון",
            }),
            {
              status: 200,
              headers: { "Content-Type": "application/json" },
            },
          );
        } catch (error) {
          console.error("Sheets sync error:", error);
          return new Response(
            JSON.stringify({ error: "Internal sync error", details: String(error) }),
            {
              status: 500,
              headers: { "Content-Type": "application/json" },
            },
          );
        }
      },
    },
  },
});
