import { c as createServerFn, i as TSS_SERVER_FUNCTION } from "./createServerFn-CIHAFgYl.mjs";
import { a as normalizeSku, r as findProduct } from "./sku-40cqd6ri.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/lobby.functions-B5ig9dgP.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var getLobbyProducts_createServerFn_handler = createServerRpc({
	id: "56b3dcc5ef554cff98681a1f15687073bb37675058705f10b004489d88337b8b",
	name: "getLobbyProducts",
	filename: "src/lib/lobby.functions.ts"
}, (opts) => getLobbyProducts.__executeServer(opts));
var getLobbyProducts = createServerFn({ method: "GET" }).handler(getLobbyProducts_createServerFn_handler, async () => {
	const { getLobbyProductsCached, getConfiguredWhatsappNumber } = await import("./lobby.server-BfOE8vcp.mjs").then((n) => n.r);
	const { products, media, source } = await getLobbyProductsCached();
	return {
		products: products.filter((p) => p.isActive !== false),
		media,
		source,
		whatsappNumber: getConfiguredWhatsappNumber()
	};
});
var getProductBySku_createServerFn_handler = createServerRpc({
	id: "1dc6fa5879de9626f49b849e4559cc19a82e074c5ee90b3bd60f543c2d42b939",
	name: "getProductBySku",
	filename: "src/lib/lobby.functions.ts"
}, (opts) => getProductBySku.__executeServer(opts));
var getProductBySku = createServerFn({ method: "GET" }).inputValidator((input) => ({ sku: normalizeSku(input?.sku) })).handler(getProductBySku_createServerFn_handler, async ({ data }) => {
	const { getLobbyProductsCached, fetchSingleProductBySkuFromSheet, getConfiguredWhatsappNumber } = await import("./lobby.server-BfOE8vcp.mjs").then((n) => n.r);
	const { products, media, source } = await getLobbyProductsCached();
	const whatsappNumber = getConfiguredWhatsappNumber();
	const localMatch = findProduct(products, data.sku) ?? null;
	if (localMatch) return {
		product: localMatch,
		media,
		source,
		whatsappNumber
	};
	const single = await fetchSingleProductBySkuFromSheet(data.sku, media);
	return {
		product: single,
		media,
		source: single ? "apps_script" : "none",
		whatsappNumber
	};
});
var refreshLobbyCatalog_createServerFn_handler = createServerRpc({
	id: "e60e10070bd5dc5a1a37ea2369d5371eb5467991be4a5d011ba4d70671191694",
	name: "refreshLobbyCatalog",
	filename: "src/lib/lobby.functions.ts"
}, (opts) => refreshLobbyCatalog.__executeServer(opts));
var refreshLobbyCatalog = createServerFn({ method: "POST" }).handler(refreshLobbyCatalog_createServerFn_handler, async () => {
	const { invalidateLobbyCache, getLobbyProductsCached, getConfiguredWhatsappNumber } = await import("./lobby.server-BfOE8vcp.mjs").then((n) => n.r);
	invalidateLobbyCache();
	const { products, media, source } = await getLobbyProductsCached();
	return {
		products: products.filter((p) => p.isActive !== false),
		media,
		source,
		whatsappNumber: getConfiguredWhatsappNumber()
	};
});
//#endregion
export { getLobbyProducts_createServerFn_handler, getProductBySku_createServerFn_handler, refreshLobbyCatalog_createServerFn_handler };
