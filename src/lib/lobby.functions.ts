import { createServerFn } from "@tanstack/react-start";
import type { MediaRepoItem } from "./media-repo";
import { findProduct, normalizeSku, type Product } from "./sku";

export type LobbyFeed = {
  products: Product[];
  media: MediaRepoItem[];
  source: "apps_script" | "sheets_gviz" | "fallback";
  whatsappNumber: string;
};

export const getLobbyProducts = createServerFn({ method: "GET" }).handler(
  async (): Promise<LobbyFeed> => {
    const { getLobbyProductsCached, getConfiguredWhatsappNumber } = await import("./lobby.server");
    const { products, media, source } = await getLobbyProductsCached();
    return {
      products: products.filter((p) => p.isActive !== false),
      media,
      source,
      whatsappNumber: getConfiguredWhatsappNumber(),
    };
  },
);

export const getProductBySku = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => ({ sku: normalizeSku((input as { sku?: unknown })?.sku) }))
  .handler(
    async ({
      data,
    }): Promise<{
      product: Product | null;
      media: MediaRepoItem[];
      source: string;
      whatsappNumber: string;
    }> => {
      const {
        getLobbyProductsCached,
        fetchSingleProductBySkuFromSheet,
        getConfiguredWhatsappNumber,
      } = await import("./lobby.server");
      const { products, media, source } = await getLobbyProductsCached();
      const whatsappNumber = getConfiguredWhatsappNumber();
      const localMatch = findProduct(products, data.sku) ?? null;
      if (localMatch) {
        return { product: localMatch, media, source, whatsappNumber };
      }
      const single = await fetchSingleProductBySkuFromSheet(data.sku, media);
      return {
        product: single,
        media,
        source: single ? "apps_script" : "none",
        whatsappNumber,
      };
    },
  );

export const refreshLobbyCatalog = createServerFn({ method: "POST" }).handler(
  async (): Promise<LobbyFeed> => {
    const { invalidateLobbyCache, getLobbyProductsCached, getConfiguredWhatsappNumber } =
      await import("./lobby.server");
    invalidateLobbyCache();
    const { products, media, source } = await getLobbyProductsCached();
    return {
      products: products.filter((p) => p.isActive !== false),
      media,
      source,
      whatsappNumber: getConfiguredWhatsappNumber(),
    };
  },
);
