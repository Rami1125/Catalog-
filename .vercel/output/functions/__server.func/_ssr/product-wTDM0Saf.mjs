import { f as lazyRouteComponent, p as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/product-wTDM0Saf.js
var $$splitComponentImporter = () => import("./product-Cb9P_BbC.mjs");
var Route = createFileRoute("/product/")({
	validateSearch: (search) => ({
		...typeof search["sku"] === "string" ? { sku: search["sku"] } : {},
		...typeof search["source"] === "string" ? { source: search["source"] } : {},
		...typeof search["warehouse"] === "string" ? { warehouse: search["warehouse"] } : {},
		...typeof search["screen_id"] === "string" ? { screen_id: search["screen_id"] } : {}
	}),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
