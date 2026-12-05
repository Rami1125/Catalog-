import { _ as Navigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as normalizeSku } from "./sku-40cqd6ri.mjs";
import { t as require_jsx_dev_runtime } from "../_libs/react.mjs";
import { t as Route } from "./product-wTDM0Saf.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/product-Cb9P_BbC.js
var import_jsx_dev_runtime = require_jsx_dev_runtime();
var _jsxFileName = "/app/applet/src/routes/product/index.tsx?tsr-split=component";
function ProductIndex() {
	const search = Route.useSearch();
	const clientSku = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("sku") : null;
	const rawSku = search.sku || clientSku;
	const targetSku = normalizeSku(rawSku) || "19255";
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Navigate, {
		to: "/product/$sku",
		params: { sku: targetSku },
		search: {
			source: search.source || "lobby_qr",
			warehouse: search.warehouse || "auto",
			...search.screen_id ? { screen_id: search.screen_id } : {}
		},
		replace: true
	}, void 0, false, {
		fileName: _jsxFileName,
		lineNumber: 15,
		columnNumber: 10
	}, this);
}
//#endregion
export { ProductIndex as component };
