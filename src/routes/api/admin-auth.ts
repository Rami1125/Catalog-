import { createFileRoute } from "@tanstack/react-router";
import {
  buildAdminClearCookieHeader,
  buildAdminSetCookieHeader,
  createAdminSessionToken,
  isAdminAuthConfigured,
  validateAdminCredential,
  verifyAdminRequest,
} from "@/lib/auth.server";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit.server";

export const Route = createFileRoute("/api/admin-auth")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const authenticated = verifyAdminRequest(request);
        const configured = isAdminAuthConfigured();
        return Response.json({
          authenticated,
          configured,
        });
      },
      POST: async ({ request }) => {
        const rl = checkRateLimit(request, "admin-auth", 8, 60_000);
        if (!rl.allowed) {
          return rateLimitResponse(rl.retryAfterSec);
        }

        if (!isAdminAuthConfigured()) {
          return Response.json(
            {
              success: false,
              authenticated: false,
              configured: false,
              error: "משתני הסביבה ADMIN_PIN / ADMIN_TOKEN טרם הוגדרו בשרת.",
            },
            { status: 503 },
          );
        }

        const body = (await request.json().catch(() => ({}))) as {
          pin?: unknown;
          token?: unknown;
        };
        const candidate =
          typeof body.pin === "string"
            ? body.pin
            : typeof body.token === "string"
              ? body.token
              : "";

        if (!validateAdminCredential(candidate)) {
          return Response.json(
            {
              success: false,
              authenticated: false,
              configured: true,
              error: "קוד גישה שגוי. נסה שנית.",
            },
            { status: 401 },
          );
        }

        const sessionToken = createAdminSessionToken();
        return new Response(
          JSON.stringify({
            success: true,
            authenticated: true,
            configured: true,
          }),
          {
            status: 200,
            headers: {
              "Content-Type": "application/json",
              "Set-Cookie": buildAdminSetCookieHeader(sessionToken),
            },
          },
        );
      },
      DELETE: async () => {
        return new Response(
          JSON.stringify({
            success: true,
            authenticated: false,
          }),
          {
            status: 200,
            headers: {
              "Content-Type": "application/json",
              "Set-Cookie": buildAdminClearCookieHeader(),
            },
          },
        );
      },
    },
  },
});
