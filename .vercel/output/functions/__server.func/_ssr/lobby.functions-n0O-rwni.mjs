import { t as getServerFnById } from "../__23tanstack-start-server-fn-resolver-jaUK49JY.mjs";
import { c as createServerFn, i as TSS_SERVER_FUNCTION } from "./createServerFn-CIHAFgYl.mjs";
import { a as normalizeSku } from "./sku-40cqd6ri.mjs";
import { o as __exportAll } from "./lobby.server-BfOE8vcp.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/lobby.functions-n0O-rwni.js
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var lobby_functions_exports = /* @__PURE__ */ __exportAll({
	getLobbyProducts: () => getLobbyProducts,
	getProductBySku: () => getProductBySku,
	refreshLobbyCatalog: () => refreshLobbyCatalog
});
var getLobbyProducts = createServerFn({ method: "GET" }).handler(createSsrRpc("56b3dcc5ef554cff98681a1f15687073bb37675058705f10b004489d88337b8b"));
var getProductBySku = createServerFn({ method: "GET" }).inputValidator((input) => ({ sku: normalizeSku(input?.sku) })).handler(createSsrRpc("1dc6fa5879de9626f49b849e4559cc19a82e074c5ee90b3bd60f543c2d42b939"));
var refreshLobbyCatalog = createServerFn({ method: "POST" }).handler(createSsrRpc("e60e10070bd5dc5a1a37ea2369d5371eb5467991be4a5d011ba4d70671191694"));
//#endregion
export { getProductBySku as n, lobby_functions_exports as r, getLobbyProducts as t };
