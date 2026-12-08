import { createFileRoute } from "@tanstack/react-router";
import { unauthorizedResponse, verifyAdminRequestAsync } from "@/lib/auth.server";
import { runFiveStepProductEnrichment } from "@/lib/gemini-enrichment.server";
import { getLobbyProductsCached } from "@/lib/lobby.server";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit.server";
import { findProduct, normalizeSku } from "@/lib/sku";

interface EnrichRequestBody {
  sku?: unknown;
}

export const Route = createFileRoute("/api/enrich-product")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!(await verifyAdminRequestAsync(request))) {
          return unauthorizedResponse("הרצת מנוע ההעשרה (5 שלבים) מחייבת הזדהות מנהל.");
        }

        const rl = checkRateLimit(request, "enrich-product", 25, 60_000);
        if (!rl.allowed) {
          return rateLimitResponse(rl.retryAfterSec);
        }

        const body = (await request.json().catch(() => ({}))) as EnrichRequestBody;
        const targetSku = normalizeSku(body.sku);
        if (!targetSku) {
          return Response.json(
            { success: false, error: "חסר מק״ט תקין להרצת מנוע הידע." },
            { status: 400 },
          );
        }

        try {
          const { products, source } = await getLobbyProductsCached();
          const product = findProduct(products, targetSku);

          if (!product) {
            return Response.json(
              {
                success: false,
                error: `מק״ט ${targetSku} לא נמצא בגליון מילון_לוגסטי.`,
              },
              { status: 404 },
            );
          }

          const enrichment = await runFiveStepProductEnrichment({
            product,
            catalog: products,
          });

          return Response.json({
            success: true,
            catalogSource: source,
            enrichment,
          });
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err);
          const isQuota =
            msg.includes("429") ||
            msg.includes("RESOURCE_EXHAUSTED") ||
            msg.toLowerCase().includes("quota");
          const status = msg.includes("חסר בהגדרות") ? 503 : isQuota ? 429 : 500;
          return Response.json(
            {
              success: false,
              error: msg,
              ...(isQuota ? { code: "RESOURCE_EXHAUSTED" } : {}),
            },
            { status },
          );
        }
      },
    },
  },
});
