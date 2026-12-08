import { createFileRoute } from "@tanstack/react-router";
import { unauthorizedResponse, verifyAdminRequestAsync } from "@/lib/auth.server";
import {
  runFiveStepProductEnrichment,
  runTargetedFieldSearch,
} from "@/lib/gemini-enrichment.server";
import { getLobbyProductsCached } from "@/lib/lobby.server";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit.server";
import { findProduct, normalizeSku } from "@/lib/sku";
import type { TargetedSearchFieldKey } from "@/types/enrichment";

interface EnrichRequestBody {
  sku?: unknown;
  targetField?: unknown;
}

const VALID_TARGET_FIELDS = new Set<string>([
  "full_product_name",
  "internal_sku",
  "logistic_category",
  "unit_of_measure",
  "unit_weight_logistics",
  "commercial_alt_name",
  "manufacturer",
  "official_product_page",
  "technical_sheet_pdf",
  "israeli_standard",
  "coverage_and_mix",
  "application_guide",
  "safety_and_limits",
  "product_relationships",
  "product_image",
  "instructional_video",
  "all_missing",
]);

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

        const rawTargetField = typeof body.targetField === "string" ? body.targetField.trim() : "";
        const targetField = VALID_TARGET_FIELDS.has(rawTargetField)
          ? (rawTargetField as TargetedSearchFieldKey)
          : undefined;

        try {
          const { products, source } = await getLobbyProductsCached();
          const product = findProduct(products, targetSku);

          if (!product) {
            return Response.json(
              {
                success: false,
                error: `מק״ט ${targetSku} לא נמצא בגליון מילון_לוגיסט.`,
              },
              { status: 404 },
            );
          }

          if (targetField && targetField !== "all_missing") {
            const targetedResult = await runTargetedFieldSearch({
              product,
              catalog: products,
              targetField,
            });
            return Response.json({
              success: true,
              catalogSource: source,
              targetedResult,
            });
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
