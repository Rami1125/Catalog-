import { createServerFn } from "@tanstack/react-start";
import type { MediaRepoItem } from "./media-repo";
import { findProduct, normalizeSku, type Product } from "./products";

export type LobbyFeed = {
  products: Product[];
  media: MediaRepoItem[];
  source: "apps_script" | "sheets_gviz" | "fallback";
};

export const getLobbyProducts = createServerFn({ method: "GET" }).handler(
  async (): Promise<LobbyFeed> => {
    const { getLobbyProductsCached } = await import("./lobby.server");
    const { products, media, source } = await getLobbyProductsCached();
    return {
      products: products.filter((p) => p.isActive !== false),
      media,
      source,
    };
  },
);

export const getProductBySku = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => ({ sku: normalizeSku((input as { sku?: unknown })?.sku) }))
  .handler(
    async ({
      data,
    }): Promise<{ product: Product | null; media: MediaRepoItem[]; source: string }> => {
      const { getLobbyProductsCached, fetchSingleProductBySkuFromSheet } =
        await import("./lobby.server");
      const { products, media, source } = await getLobbyProductsCached();
      const localMatch = findProduct(products, data.sku) ?? null;
      if (localMatch) {
        return { product: localMatch, media, source };
      }
      const single = await fetchSingleProductBySkuFromSheet(data.sku, media);
      return { product: single, media, source: single ? "apps_script" : "none" };
    },
  );

export const refreshLobbyCatalog = createServerFn({ method: "POST" }).handler(
  async (): Promise<LobbyFeed> => {
    const { invalidateLobbyCache, getLobbyProductsCached } = await import("./lobby.server");
    invalidateLobbyCache();
    const { products, media, source } = await getLobbyProductsCached();
    return {
      products: products.filter((p) => p.isActive !== false),
      media,
      source,
    };
  },
);
