import { createFileRoute } from "@tanstack/react-router";
import { unauthorizedResponse, verifyAdminRequest } from "@/lib/auth.server";
import {
  deleteCounterOrder,
  getCustomerCounterQueue,
  getRepCounterQueue,
  normalizeCounterStatus,
  updateCounterOrderStatus,
} from "@/lib/counter-queue.server";
import { APPS_SCRIPT_ENDPOINT } from "@/lib/lobby.server";

export const Route = createFileRoute("/api/counter-queue")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const view = url.searchParams.get("view") === "rep" ? "rep" : "customer";

        if (view === "rep") {
          if (!verifyAdminRequest(request)) {
            return unauthorizedResponse("גישה לתצוגת נציג דלפק שמורה לצוות המורשה בלבד.");
          }
          return Response.json({
            success: true,
            view: "rep",
            orders: getRepCounterQueue(),
            timestamp: new Date().toISOString(),
          });
        }

        return Response.json({
          success: true,
          view: "customer",
          orders: getCustomerCounterQueue(),
          timestamp: new Date().toISOString(),
        });
      },
      PATCH: async ({ request }) => {
        if (!verifyAdminRequest(request)) {
          return unauthorizedResponse("נדרשת הרשאת נציג דלפק לעדכון סטטוס הזמנה.");
        }

        const body = (await request.json().catch(() => ({}))) as {
          id?: string;
          status?: string;
          note?: string;
        };

        const id = String(body.id || "").trim();
        if (!id) {
          return Response.json({ success: false, error: "חסר מזהה הזמנה" }, { status: 400 });
        }

        const nextStatus = normalizeCounterStatus(body.status);
        const updated = updateCounterOrderStatus(id, nextStatus, body.note);
        if (!updated) {
          return Response.json({ success: false, error: "הזמנה לא נמצאה בתור" }, { status: 404 });
        }

        if (APPS_SCRIPT_ENDPOINT.startsWith("http")) {
          fetch(APPS_SCRIPT_ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({
              action: "update_status",
              orderId: updated.orderNumber,
              status: updated.status,
              note: body.note || "",
            }),
            redirect: "follow",
            signal: AbortSignal.timeout(4500),
          }).catch(() => {});
        }

        return Response.json({
          success: true,
          order: updated,
        });
      },
      DELETE: async ({ request }) => {
        if (!verifyAdminRequest(request)) {
          return unauthorizedResponse("נדרשת הרשאת נציג דלפק להסרת הזמנה.");
        }
        const url = new URL(request.url);
        const id = url.searchParams.get("id")?.trim() || "";
        if (!id) {
          return Response.json({ success: false, error: "חסר מזהה הזמנה" }, { status: 400 });
        }
        const removed = deleteCounterOrder(id);
        return Response.json({
          success: removed,
          id,
        });
      },
    },
  },
});
