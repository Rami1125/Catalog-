import { createFileRoute, Navigate } from "@tanstack/react-router";
import { normalizeSku } from "@/lib/sku";

type ProductSearch = {
  sku?: string;
  source?: string;
  warehouse?: string;
  screen_id?: string;
};

export const Route = createFileRoute("/product/")({
  validateSearch: (search: Record<string, unknown>): ProductSearch => ({
    ...(typeof search["sku"] === "string" ? { sku: search["sku"] } : {}),
    ...(typeof search["source"] === "string" ? { source: search["source"] } : {}),
    ...(typeof search["warehouse"] === "string" ? { warehouse: search["warehouse"] } : {}),
    ...(typeof search["screen_id"] === "string" ? { screen_id: search["screen_id"] } : {}),
  }),
  component: ProductIndex,
});

function ProductIndex() {
  const search = Route.useSearch();
  const clientSku =
    typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("sku") : null;
  const rawSku = search.sku || clientSku;
  const targetSku = normalizeSku(rawSku) || "19255";

  return (
    <Navigate
      to="/product/$sku"
      params={{ sku: targetSku }}
      search={{
        source: search.source || "lobby_qr",
        warehouse: search.warehouse || "auto",
        ...(search.screen_id ? { screen_id: search.screen_id } : {}),
      }}
      replace
    />
  );
}
