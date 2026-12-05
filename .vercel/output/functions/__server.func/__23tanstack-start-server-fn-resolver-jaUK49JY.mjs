//#region node_modules/.nitro/vite/services/ssr/assets/__23tanstack-start-server-fn-resolver-jaUK49JY.js
var manifest = {
	"1dc6fa5879de9626f49b849e4559cc19a82e074c5ee90b3bd60f543c2d42b939": {
		functionName: "getProductBySku_createServerFn_handler",
		importer: () => import("./_ssr/lobby.functions-B5ig9dgP.mjs")
	},
	"56b3dcc5ef554cff98681a1f15687073bb37675058705f10b004489d88337b8b": {
		functionName: "getLobbyProducts_createServerFn_handler",
		importer: () => import("./_ssr/lobby.functions-B5ig9dgP.mjs")
	},
	"e60e10070bd5dc5a1a37ea2369d5371eb5467991be4a5d011ba4d70671191694": {
		functionName: "refreshLobbyCatalog_createServerFn_handler",
		importer: () => import("./_ssr/lobby.functions-B5ig9dgP.mjs")
	}
};
async function getServerFnById(id, access) {
	const serverFnInfo = manifest[id];
	if (!serverFnInfo) throw new Error("Server function info not found for " + id);
	const fnModule = serverFnInfo.module ?? await serverFnInfo.importer();
	if (!fnModule) throw new Error("Server function module not resolved for " + id);
	const action = fnModule[serverFnInfo.functionName];
	if (!action) throw new Error("Server function module export not resolved for serverFn ID: " + id);
	return action;
}
//#endregion
export { getServerFnById as t };
