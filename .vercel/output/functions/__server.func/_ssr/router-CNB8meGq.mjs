import { o as __toESM } from "../_runtime.mjs";
import { _ as Navigate, c as HeadContent, d as Outlet, h as Link, m as createRootRouteWithContext, p as createFileRoute, s as Scripts, u as createRouter, y as useRouter } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as normalizeSku, i as isValidKioskProduct, n as extractProductMarketingSlogans, r as findProduct, t as extractKioskMarketingPhrase } from "./sku-40cqd6ri.mjs";
import { t as getLobbyProducts } from "./lobby.functions-n0O-rwni.mjs";
import { a as createUIMessageStreamResponse, c as require_react, i as createUIMessageStream, o as streamText, r as convertToModelMessages } from "../_libs/@ai-sdk/react+[...].mjs";
import { $ as Link2, A as Ruler, B as Palette, C as ShieldAlert, Ct as Camera, D as Send, Dt as ArrowRight, E as Settings, Et as Bell, F as Plus, G as MonitorPlay, H as Package, I as Play, J as MessageCircle, L as Phone, M as RefreshCw, N as QrCode, O as Search, Ot as ArrowLeft, R as PhoneCall, S as ShieldCheck, Tt as Building2, U as Navigation, V as PaintBucket, W as Monitor, X as MapPin, Y as Maximize2, Z as Lock, a as Volume2, at as Film, b as SlidersVertical, c as Upload, ct as Download, et as Layers, f as Trash2, ft as Compass, gt as CircleAlert, h as Store, ht as CircleCheck, i as VolumeX, it as Hammer, j as RotateCcw, l as Tv, n as Wrench, nt as Info, o as Video, ot as ExternalLink, pt as Clock, q as Minimize2, r as WifiOff, rt as ImagePlus, st as Droplets, t as X, tt as KeyRound, v as Sparkles, vt as ChevronRight, w as Share, xt as Check, y as Smartphone, yt as ChevronLeft, z as Pause } from "../_libs/lucide-react.mjs";
import { t as require_jsx_dev_runtime } from "../_libs/react.mjs";
import { t as toast } from "../_libs/sonner.mjs";
import { t as createGoogle } from "../_libs/@ai-sdk/google+[...].mjs";
import { t as GoogleGenAI } from "../_libs/@google/genai.mjs";
import { a as NoaAvatar, c as RoomWallSimulatorModal, d as dispatchToCounter, f as findColorByCode, i as ColorPaletteDrawer, l as Route$7, n as BRANCH_TALMID, o as NoaChat, p as whatsappLink, r as Button, s as QrOrderDrawer, t as BRANCH_HARASH, u as addItemToQrCart } from "../_sku-DGGZpsqb.mjs";
import { a as resolveProductImage, i as normalizeMediaUrl, n as invalidateLobbyCache, t as APPS_SCRIPT_ENDPOINT } from "./lobby.server-BfOE8vcp.mjs";
import { t as Route$8 } from "./product-wTDM0Saf.mjs";
import { t as QueryClientProvider } from "../_libs/tanstack__react-query.mjs";
import { t as QueryClient } from "../_libs/tanstack__query-core.mjs";
import { t as QRCodeSVG } from "../_libs/qrcode.react.mjs";
import crypto from "node:crypto";
//#region node_modules/.nitro/vite/services/ssr/assets/router-CNB8meGq.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_dev_runtime = require_jsx_dev_runtime();
var styles_default = "/assets/styles-BSM9qlSm.css";
function reportLovableError(error, context = {}) {
	if (typeof window === "undefined") return;
	window.__lovableEvents?.captureException?.(error, {
		source: "react_error_boundary",
		route: window.location.pathname,
		...context
	}, {
		mechanism: "react_error_boundary",
		handled: false,
		severity: "error"
	});
	const message = error instanceof Response ? `Response ${error.status}${error.url ? ` at ${error.url}` : ""}` : error instanceof Error ? error.message : String(error);
	const stack = error instanceof Error ? error.stack : void 0;
	window.__lovableReportRuntimeError?.({
		message,
		...stack !== void 0 && { stack },
		filename: window.location.pathname
	});
}
function useOnlineStatus() {
	const [isOnline, setIsOnline] = (0, import_react.useState)(typeof navigator !== "undefined" ? navigator.onLine : true);
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined") return;
		const handleOnline = () => setIsOnline(true);
		const handleOffline = () => setIsOnline(false);
		window.addEventListener("online", handleOnline);
		window.addEventListener("offline", handleOffline);
		return () => {
			window.removeEventListener("online", handleOnline);
			window.removeEventListener("offline", handleOffline);
		};
	}, []);
	return isOnline;
}
var _jsxFileName$15 = "/app/applet/src/components/pwa/OfflineIndicator.tsx";
var OfflineIndicator = ({ pendingCount = 0 }) => {
	const isOnline = useOnlineStatus();
	const [showReconnected, setShowReconnected] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (isOnline) {
			setShowReconnected(true);
			const timer = setTimeout(() => setShowReconnected(false), 3e3);
			return () => clearTimeout(timer);
		}
	}, [isOnline]);
	if (!isOnline) return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		className: "fixed top-14 inset-x-0 z-50 flex items-center justify-center px-4 pointer-events-none",
		children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: "flex items-center gap-2 rounded-2xl bg-amber-600/95 text-white px-4 py-2 text-xs font-semibold shadow-lg backdrop-blur-xs animate-in slide-in-from-top-4 duration-200 pointer-events-auto",
			children: [
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(WifiOff, { className: "size-4 shrink-0 animate-pulse" }, void 0, false, {
					fileName: _jsxFileName$15,
					lineNumber: 23,
					columnNumber: 11
				}, void 0),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "עבודה במצב לא מקוון — הנתונים נשמרים בזיכרון המכשיר" }, void 0, false, {
					fileName: _jsxFileName$15,
					lineNumber: 24,
					columnNumber: 11
				}, void 0),
				pendingCount > 0 && /* @__PURE__ */ (void 0)("span", {
					className: "rounded-full bg-white/20 px-2 py-0.5 text-[11px]",
					children: [pendingCount, " פעולות ממתינות לסנכרון"]
				}, void 0, true, {
					fileName: _jsxFileName$15,
					lineNumber: 26,
					columnNumber: 13
				}, void 0)
			]
		}, void 0, true, {
			fileName: _jsxFileName$15,
			lineNumber: 22,
			columnNumber: 9
		}, void 0)
	}, void 0, false, {
		fileName: _jsxFileName$15,
		lineNumber: 21,
		columnNumber: 7
	}, void 0);
	if (showReconnected && pendingCount === 0) return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		className: "fixed top-14 inset-x-0 z-50 flex items-center justify-center px-4 pointer-events-none",
		children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: "flex items-center gap-2 rounded-2xl bg-emerald-600/95 text-white px-4 py-1.5 text-xs font-semibold shadow-md backdrop-blur-xs animate-in fade-in duration-200",
			children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(RefreshCw, { className: "size-3.5 shrink-0 animate-spin" }, void 0, false, {
				fileName: _jsxFileName$15,
				lineNumber: 39,
				columnNumber: 11
			}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "החיבור שוחזר — הנתונים סונכרנו בהצלחה עם הגליון ☁️" }, void 0, false, {
				fileName: _jsxFileName$15,
				lineNumber: 40,
				columnNumber: 11
			}, void 0)]
		}, void 0, true, {
			fileName: _jsxFileName$15,
			lineNumber: 38,
			columnNumber: 9
		}, void 0)
	}, void 0, false, {
		fileName: _jsxFileName$15,
		lineNumber: 37,
		columnNumber: 7
	}, void 0);
	return null;
};
var _jsxFileName$14 = "/app/applet/src/routes/__root.tsx";
function NotFoundComponent() {
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h1", {
					className: "text-7xl font-bold text-foreground",
					children: "404"
				}, void 0, false, {
					fileName: _jsxFileName$14,
					lineNumber: 20,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h2", {
					className: "mt-4 text-xl font-semibold text-foreground",
					children: "Page not found"
				}, void 0, false, {
					fileName: _jsxFileName$14,
					lineNumber: 21,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "The page you're looking for doesn't exist or has been moved."
				}, void 0, false, {
					fileName: _jsxFileName$14,
					lineNumber: 22,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "mt-6",
					children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Link, {
						to: "/",
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Go home"
					}, void 0, false, {
						fileName: _jsxFileName$14,
						lineNumber: 26,
						columnNumber: 11
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName$14,
					lineNumber: 25,
					columnNumber: 9
				}, this)
			]
		}, void 0, true, {
			fileName: _jsxFileName$14,
			lineNumber: 19,
			columnNumber: 7
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$14,
		lineNumber: 18,
		columnNumber: 5
	}, this);
}
function ErrorComponent({ error, reset }) {
	console.error(error);
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		reportLovableError(error, { boundary: "tanstack_root_error_component" });
	}, [error]);
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h1", {
					className: "text-xl font-semibold tracking-tight text-foreground",
					children: "This page didn't load"
				}, void 0, false, {
					fileName: _jsxFileName$14,
					lineNumber: 48,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "Something went wrong on our end. You can try refreshing or head back home."
				}, void 0, false, {
					fileName: _jsxFileName$14,
					lineNumber: 51,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "mt-6 flex flex-wrap justify-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
						onClick: () => {
							router.invalidate();
							reset();
						},
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Try again"
					}, void 0, false, {
						fileName: _jsxFileName$14,
						lineNumber: 55,
						columnNumber: 11
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("a", {
						href: "/",
						className: "inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent",
						children: "Go home"
					}, void 0, false, {
						fileName: _jsxFileName$14,
						lineNumber: 64,
						columnNumber: 11
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$14,
					lineNumber: 54,
					columnNumber: 9
				}, this)
			]
		}, void 0, true, {
			fileName: _jsxFileName$14,
			lineNumber: 47,
			columnNumber: 7
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$14,
		lineNumber: 46,
		columnNumber: 5
	}, this);
}
var Route$6 = createRootRouteWithContext()({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no"
			},
			{ title: "ח. סבן 1994 | שילוט חכם ודלפק לקוח PWA" },
			{
				name: "description",
				content: "אפליקציית לקוח PWA מקצועית לח. סבן חומרי בניין (1994) בע״מ — מפרטים טכניים, צלצול מיקומי לדלפק, מחשבון כמויות, שמירה כפולה במכשיר ובגליון וייעוץ מומחה נועה AI"
			},
			{
				name: "author",
				content: "ח. סבן חומרי בניין (1994) בע״מ"
			},
			{
				name: "theme-color",
				content: "#0f172a"
			},
			{
				name: "mobile-web-app-capable",
				content: "yes"
			},
			{
				name: "apple-mobile-web-app-capable",
				content: "yes"
			},
			{
				name: "apple-mobile-web-app-status-bar-style",
				content: "black-translucent"
			},
			{
				name: "apple-mobile-web-app-title",
				content: "ח. סבן 1994"
			},
			{
				property: "og:title",
				content: "ח. סבן 1994 | שילוט חכם ודלפק לקוח PWA"
			},
			{
				property: "og:description",
				content: "מפרטים טכניים, צלצול מיקומי לדלפק, מחשבון כמויות, שמירת זיכרון במכשיר ובגליון ושידור הזמנות מהיר"
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				property: "og:url",
				content: "https://tv-noa-three.vercel.app/"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			},
			{
				name: "twitter:site",
				content: "@saban1994"
			}
		],
		links: [
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=Heebo:wght@400;500;600;700;800;900&display=swap"
			},
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "manifest",
				href: "/manifest.webmanifest"
			},
			{
				rel: "icon",
				href: "/favicon.ico",
				type: "image/x-icon"
			},
			{
				rel: "icon",
				href: "/icon.svg",
				type: "image/svg+xml"
			},
			{
				rel: "apple-touch-icon",
				href: "/apple-touch-icon.png"
			},
			{
				rel: "canonical",
				href: "https://tv-noa-three.vercel.app/"
			}
		],
		scripts: [{
			src: "https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js",
			defer: true
		}]
	}),
	shellComponent: RootShell,
	component: RootComponent,
	notFoundComponent: NotFoundComponent,
	errorComponent: ErrorComponent
});
function RootShell({ children }) {
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("html", {
		lang: "he",
		dir: "rtl",
		children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("head", { children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(HeadContent, {}, void 0, false, {
			fileName: _jsxFileName$14,
			lineNumber: 139,
			columnNumber: 9
		}, this) }, void 0, false, {
			fileName: _jsxFileName$14,
			lineNumber: 138,
			columnNumber: 7
		}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("body", { children: [children, /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Scripts, {}, void 0, false, {
			fileName: _jsxFileName$14,
			lineNumber: 143,
			columnNumber: 9
		}, this)] }, void 0, true, {
			fileName: _jsxFileName$14,
			lineNumber: 141,
			columnNumber: 7
		}, this)]
	}, void 0, true, {
		fileName: _jsxFileName$14,
		lineNumber: 137,
		columnNumber: 5
	}, this);
}
function RootComponent() {
	const { queryClient } = Route$6.useRouteContext();
	(0, import_react.useEffect)(() => {
		if (typeof window !== "undefined") {
			window.OneSignalDeferred = window.OneSignalDeferred || [];
			window.OneSignalDeferred.push(async function(OneSignal) {
				await OneSignal.init({
					appId: "acc8a2bc-d54e-4261-b3d2-cc5c5f7b39d3",
					notifyButton: { enable: false },
					allowLocalhostAsSecureOrigin: true
				});
			});
		}
		if (typeof window !== "undefined" && "serviceWorker" in navigator) window.addEventListener("load", () => {
			navigator.serviceWorker.register("/sw.js").then((reg) => {
				console.log("[PWA] Service Worker registered with scope:", reg.scope);
			}).catch((err) => {
				console.warn("[PWA] Service Worker registration failed:", err);
			});
		});
	}, []);
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(QueryClientProvider, {
		client: queryClient,
		children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(OfflineIndicator, {}, void 0, false, {
			fileName: _jsxFileName$14,
			lineNumber: 198,
			columnNumber: 7
		}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Outlet, {}, void 0, false, {
			fileName: _jsxFileName$14,
			lineNumber: 200,
			columnNumber: 7
		}, this)]
	}, void 0, true, {
		fileName: _jsxFileName$14,
		lineNumber: 197,
		columnNumber: 5
	}, this);
}
var _jsxFileName$13 = "/app/applet/src/components/admin/AdminAuthGate.tsx";
function AdminAuthGate({ children, title = "גישת צוות ודלפק מורשה", subtitle = "הזן קוד PIN או טוקן ניהול להפעלת העמדה" }) {
	const [checking, setChecking] = (0, import_react.useState)(true);
	const [authenticated, setAuthenticated] = (0, import_react.useState)(false);
	const [configured, setConfigured] = (0, import_react.useState)(true);
	const [pinInput, setPinInput] = (0, import_react.useState)("");
	const [errorMsg, setErrorMsg] = (0, import_react.useState)("");
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const checkSession = async () => {
		setChecking(true);
		try {
			const data = await (await fetch("/api/admin-auth", { credentials: "include" })).json();
			setAuthenticated(Boolean(data.authenticated));
			setConfigured(data.configured !== false);
		} catch {
			setAuthenticated(false);
		} finally {
			setChecking(false);
		}
	};
	(0, import_react.useEffect)(() => {
		checkSession();
	}, []);
	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!pinInput.trim() || submitting) return;
		setSubmitting(true);
		setErrorMsg("");
		try {
			const res = await fetch("/api/admin-auth", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				credentials: "include",
				body: JSON.stringify({
					pin: pinInput.trim(),
					token: pinInput.trim()
				})
			});
			const data = await res.json();
			if (res.ok && data.authenticated) {
				setAuthenticated(true);
				setPinInput("");
			} else setErrorMsg(data.error || "קוד הגישה שגוי.");
		} catch {
			setErrorMsg("תקלת תקשורת בבדיקת ההרשאה.");
		} finally {
			setSubmitting(false);
		}
	};
	if (checking) return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		dir: "rtl",
		className: "p-8 text-center space-y-3 text-slate-600",
		children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(RefreshCw, { className: "size-6 animate-spin mx-auto text-[#f59e0b]" }, void 0, false, {
			fileName: _jsxFileName$13,
			lineNumber: 74,
			columnNumber: 9
		}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
			className: "text-sm font-bold",
			children: "בודק הרשאות גישה..."
		}, void 0, false, {
			fileName: _jsxFileName$13,
			lineNumber: 75,
			columnNumber: 9
		}, this)]
	}, void 0, true, {
		fileName: _jsxFileName$13,
		lineNumber: 73,
		columnNumber: 7
	}, this);
	if (authenticated) return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(import_jsx_dev_runtime.Fragment, { children }, void 0, false, {
		fileName: _jsxFileName$13,
		lineNumber: 81,
		columnNumber: 12
	}, this);
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		dir: "rtl",
		className: "p-6 max-w-md mx-auto space-y-5",
		children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: "rounded-3xl bg-[#0f172a] text-white p-6 border border-slate-800 shadow-2xl space-y-4",
			children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "flex items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
					className: "size-11 rounded-2xl bg-[#f59e0b]/20 text-[#f59e0b] flex items-center justify-center border border-[#f59e0b]/30",
					children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Lock, { className: "size-5" }, void 0, false, {
						fileName: _jsxFileName$13,
						lineNumber: 89,
						columnNumber: 13
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 88,
					columnNumber: 11
				}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h2", {
					className: "text-lg font-black",
					children: title
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 92,
					columnNumber: 13
				}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
					className: "text-xs text-slate-300",
					children: subtitle
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 93,
					columnNumber: 13
				}, this)] }, void 0, true, {
					fileName: _jsxFileName$13,
					lineNumber: 91,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$13,
				lineNumber: 87,
				columnNumber: 9
			}, this), !configured ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "rounded-2xl bg-amber-500/15 border border-amber-500/35 p-4 text-xs text-amber-200 space-y-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
					className: "font-bold flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ShieldAlert, { className: "size-4 text-[#f59e0b]" }, void 0, false, {
						fileName: _jsxFileName$13,
						lineNumber: 100,
						columnNumber: 15
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "השרת ממתין להגדרת משתני סביבה" }, void 0, false, {
						fileName: _jsxFileName$13,
						lineNumber: 101,
						columnNumber: 15
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$13,
					lineNumber: 99,
					columnNumber: 13
				}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
					className: "text-amber-100/90 leading-relaxed",
					children: [
						"כדי להפעיל עמדה זו יש להגדיר ב-Vercel את המשתנים",
						" ",
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("code", {
							className: "font-mono font-bold",
							children: "ADMIN_PIN"
						}, void 0, false, {
							fileName: _jsxFileName$13,
							lineNumber: 105,
							columnNumber: 15
						}, this),
						" או",
						" ",
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("code", {
							className: "font-mono font-bold",
							children: "ADMIN_TOKEN"
						}, void 0, false, {
							fileName: _jsxFileName$13,
							lineNumber: 106,
							columnNumber: 15
						}, this),
						"."
					]
				}, void 0, true, {
					fileName: _jsxFileName$13,
					lineNumber: 103,
					columnNumber: 13
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$13,
				lineNumber: 98,
				columnNumber: 11
			}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("form", {
				onSubmit: handleSubmit,
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("label", {
						htmlFor: "saban-admin-pin",
						className: "block text-xs font-bold text-slate-300",
						children: "קוד PIN / טוקן צוות"
					}, void 0, false, {
						fileName: _jsxFileName$13,
						lineNumber: 111,
						columnNumber: 13
					}, this),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "relative",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(KeyRound, { className: "size-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" }, void 0, false, {
							fileName: _jsxFileName$13,
							lineNumber: 115,
							columnNumber: 15
						}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
							id: "saban-admin-pin",
							type: "password",
							autoComplete: "current-password",
							value: pinInput,
							onChange: (e) => setPinInput(e.target.value),
							placeholder: "הזן קוד גישה...",
							className: "w-full h-12 pr-10 pl-3 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#f59e0b]"
						}, void 0, false, {
							fileName: _jsxFileName$13,
							lineNumber: 116,
							columnNumber: 15
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$13,
						lineNumber: 114,
						columnNumber: 13
					}, this),
					errorMsg && /* @__PURE__ */ (void 0)("p", {
						className: "text-xs font-bold text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3 py-2",
						children: errorMsg
					}, void 0, false, {
						fileName: _jsxFileName$13,
						lineNumber: 128,
						columnNumber: 15
					}, this),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
						type: "submit",
						disabled: submitting || !pinInput.trim(),
						className: "w-full h-12 rounded-xl bg-[#f59e0b] hover:bg-amber-400 disabled:opacity-50 text-[#0f172a] font-black text-sm transition-colors cursor-pointer",
						children: submitting ? "מאמת גישה..." : "כניסה לעמדה"
					}, void 0, false, {
						fileName: _jsxFileName$13,
						lineNumber: 133,
						columnNumber: 13
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$13,
				lineNumber: 110,
				columnNumber: 11
			}, this)]
		}, void 0, true, {
			fileName: _jsxFileName$13,
			lineNumber: 86,
			columnNumber: 7
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$13,
		lineNumber: 85,
		columnNumber: 5
	}, this);
}
var _jsxFileName$12 = "/app/applet/src/components/admin/QuickMediaAdminModal.tsx";
var PRESET_MEDIA_CODES = [
	{
		code: "WELCOME_CARD",
		label: "WELCOME_CARD — כרטיס פתיחה ראשי",
		eventType: "WELCOME_CARD"
	},
	{
		code: "NOA_HERO_COMPOSITE",
		label: "NOA_HERO_COMPOSITE — באנר נועה",
		eventType: "פתיחה"
	},
	{
		code: "BRANCH_HAHARASH",
		label: "BRANCH_HAHARASH — סניף החרש 10",
		eventType: "מיקום"
	},
	{
		code: "BRANCH_HATALMID",
		label: "BRANCH_HATALMID — סניף התלמיד 6",
		eventType: "מיקום"
	},
	{
		code: "SUCCESS_ORDER",
		label: "SUCCESS_ORDER — אישור הזמנה",
		eventType: "הצלחה"
	},
	{
		code: "CUSTOM_SKU",
		label: "תמונת מוצר לפי מק״ט (SKU_...)",
		eventType: "מוצר"
	}
];
function QuickMediaAdminModal({ isOpen, onClose, defaultSku = "", onSynced }) {
	const [preset, setPreset] = (0, import_react.useState)(defaultSku ? "CUSTOM_SKU" : "WELCOME_CARD");
	const [skuInput, setSkuInput] = (0, import_react.useState)(defaultSku);
	const [directUrl, setDirectUrl] = (0, import_react.useState)("");
	const [lang, setLang] = (0, import_react.useState)("he");
	const [triggers, setTriggers] = (0, import_react.useState)("");
	const [isSaving, setIsSaving] = (0, import_react.useState)(false);
	if (!isOpen) return null;
	const selectedPreset = PRESET_MEDIA_CODES.find((p) => p.code === preset);
	const cleanSku = skuInput.trim();
	const resolvedMediaCode = preset === "CUSTOM_SKU" ? `SKU_${cleanSku}` : preset;
	const resolvedEventType = selectedPreset?.eventType || "מוצר";
	const previewUrl = normalizeMediaUrl(directUrl);
	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!directUrl.trim()) {
			toast.error("נא להזין קישור ישיר לתמונה");
			return;
		}
		if (preset === "CUSTOM_SKU" && !cleanSku) {
			toast.error("נא להזין מק״ט מוצר");
			return;
		}
		setIsSaving(true);
		try {
			const res = await fetch("/api/sheets-sync", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				credentials: "include",
				body: JSON.stringify({
					action: "upsert_media",
					mediaCode: resolvedMediaCode,
					eventType: resolvedEventType,
					lang,
					linkedSku: preset === "CUSTOM_SKU" ? cleanSku : "",
					directUrl: directUrl.trim(),
					triggers: triggers.trim(),
					updatedBy: "מנהל דלפק"
				})
			});
			if (res.status === 401) {
				toast.error("הגישה פגה או אינה מורשית. נא להתחבר מחדש.");
				return;
			}
			if ((await res.json()).success) {
				toast.success("המדיה סונכרנה מול מאגר_מדיה ומילון_לוגיסט", { description: `קוד מדיה: ${resolvedMediaCode}` });
				onSynced?.();
				onClose();
			} else toast.error("שגיאה בסנכרון המדיה");
		} catch (err) {
			toast.error("שגיאת תקשורת בעדכון המדיה");
			console.error(err);
		} finally {
			setIsSaving(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		dir: "rtl",
		className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/65 backdrop-blur-xs p-0 sm:p-4",
		onClick: onClose,
		children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: "w-full sm:max-w-lg bg-[#f8fafc] text-[#0f172a] rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col",
			onClick: (e) => e.stopPropagation(),
			children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "px-5 py-4 bg-[#0f172a] text-white flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex items-center gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
						className: "size-9 rounded-xl bg-[#f59e0b] text-[#0f172a] flex items-center justify-center font-bold",
						children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ImagePlus, { className: "size-5" }, void 0, false, {
							fileName: _jsxFileName$12,
							lineNumber: 109,
							columnNumber: 15
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 108,
						columnNumber: 13
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h3", {
						className: "text-base font-bold leading-tight",
						children: "ניהול מדיה מהיר (אדמין)"
					}, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 112,
						columnNumber: 15
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
						className: "text-xs text-slate-300",
						children: "סנכרון דו-כיווני מול מאגר_מדיה ומילון_לוגיסט"
					}, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 113,
						columnNumber: 15
					}, this)] }, void 0, true, {
						fileName: _jsxFileName$12,
						lineNumber: 111,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$12,
					lineNumber: 107,
					columnNumber: 11
				}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
					type: "button",
					onClick: onClose,
					className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer",
					"aria-label": "סגור",
					children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(X, { className: "size-5" }, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 123,
						columnNumber: 13
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName$12,
					lineNumber: 117,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$12,
				lineNumber: 106,
				columnNumber: 9
			}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "overflow-y-auto",
				children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(AdminAuthGate, {
					title: "הרשאת עדכון מאגר המדיה",
					subtitle: "נדרש קוד מנהל לשמירה ישירה לגיליון Google Sheets",
					children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("form", {
						onSubmit: handleSubmit,
						className: "p-5 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("label", {
									htmlFor: "media-preset",
									className: "text-xs font-bold text-slate-700 block",
									children: "יעד מדיה / קמפיין"
								}, void 0, false, {
									fileName: _jsxFileName$12,
									lineNumber: 134,
									columnNumber: 17
								}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("select", {
									id: "media-preset",
									value: preset,
									onChange: (e) => setPreset(e.target.value),
									className: "w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#f59e0b]",
									children: PRESET_MEDIA_CODES.map((p) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("option", {
										value: p.code,
										children: p.label
									}, p.code, false, {
										fileName: _jsxFileName$12,
										lineNumber: 144,
										columnNumber: 21
									}, this))
								}, void 0, false, {
									fileName: _jsxFileName$12,
									lineNumber: 137,
									columnNumber: 17
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$12,
								lineNumber: 133,
								columnNumber: 15
							}, this),
							preset === "CUSTOM_SKU" && /* @__PURE__ */ (void 0)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (void 0)("label", {
									htmlFor: "media-sku",
									className: "text-xs font-bold text-slate-700 block",
									children: [
										"מק״ט מוצר לקישור (יישמר כ-",
										resolvedMediaCode,
										")"
									]
								}, void 0, true, {
									fileName: _jsxFileName$12,
									lineNumber: 153,
									columnNumber: 19
								}, this), /* @__PURE__ */ (void 0)("input", {
									id: "media-sku",
									type: "text",
									value: skuInput,
									onChange: (e) => setSkuInput(e.target.value),
									placeholder: "למשל: 10002 או 112260",
									className: "w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#f59e0b]"
								}, void 0, false, {
									fileName: _jsxFileName$12,
									lineNumber: 156,
									columnNumber: 19
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$12,
								lineNumber: 152,
								columnNumber: 17
							}, this),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "space-y-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("label", {
										htmlFor: "media-url",
										className: "text-xs font-bold text-slate-700 flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Link2, { className: "size-3.5 text-slate-500" }, void 0, false, {
											fileName: _jsxFileName$12,
											lineNumber: 172,
											columnNumber: 19
										}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "קישור ישיר לתמונה (Google Drive / ibb.co / GitHub)" }, void 0, false, {
											fileName: _jsxFileName$12,
											lineNumber: 173,
											columnNumber: 19
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$12,
										lineNumber: 168,
										columnNumber: 17
									}, this),
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
										id: "media-url",
										type: "url",
										dir: "ltr",
										value: directUrl,
										onChange: (e) => setDirectUrl(e.target.value),
										placeholder: "https://drive.google.com/file/d/.../view",
										className: "w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#f59e0b]"
									}, void 0, false, {
										fileName: _jsxFileName$12,
										lineNumber: 175,
										columnNumber: 17
									}, this),
									previewUrl && /* @__PURE__ */ (void 0)("div", {
										className: "mt-2 rounded-2xl border border-slate-200 bg-white p-2 flex items-center gap-3",
										children: [/* @__PURE__ */ (void 0)("img", {
											src: previewUrl,
											alt: "תצוגה מקדימה",
											referrerPolicy: "no-referrer",
											className: "size-16 rounded-xl object-contain bg-slate-50 border border-slate-100 shrink-0"
										}, void 0, false, {
											fileName: _jsxFileName$12,
											lineNumber: 186,
											columnNumber: 21
										}, this), /* @__PURE__ */ (void 0)("div", {
											className: "min-w-0 flex-1 text-left",
											dir: "ltr",
											children: [/* @__PURE__ */ (void 0)("p", {
												className: "text-[11px] font-bold text-[#059669] flex items-center gap-1",
												children: [/* @__PURE__ */ (void 0)(CircleCheck, { className: "size-3.5" }, void 0, false, {
													fileName: _jsxFileName$12,
													lineNumber: 194,
													columnNumber: 25
												}, this), /* @__PURE__ */ (void 0)("span", { children: "Normalized URL" }, void 0, false, {
													fileName: _jsxFileName$12,
													lineNumber: 195,
													columnNumber: 25
												}, this)]
											}, void 0, true, {
												fileName: _jsxFileName$12,
												lineNumber: 193,
												columnNumber: 23
											}, this), /* @__PURE__ */ (void 0)("p", {
												className: "text-[10px] font-mono text-slate-500 truncate",
												children: previewUrl
											}, void 0, false, {
												fileName: _jsxFileName$12,
												lineNumber: 197,
												columnNumber: 23
											}, this)]
										}, void 0, true, {
											fileName: _jsxFileName$12,
											lineNumber: 192,
											columnNumber: 21
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$12,
										lineNumber: 185,
										columnNumber: 19
									}, this)
								]
							}, void 0, true, {
								fileName: _jsxFileName$12,
								lineNumber: 167,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("label", {
										htmlFor: "media-lang",
										className: "text-xs font-bold text-slate-700 block",
										children: "שפת תצוגה"
									}, void 0, false, {
										fileName: _jsxFileName$12,
										lineNumber: 205,
										columnNumber: 19
									}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("select", {
										id: "media-lang",
										value: lang,
										onChange: (e) => setLang(e.target.value),
										className: "w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900",
										children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("option", {
											value: "he",
											children: "עברית (he)"
										}, void 0, false, {
											fileName: _jsxFileName$12,
											lineNumber: 214,
											columnNumber: 21
										}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("option", {
											value: "ar",
											children: "ערבית (ar)"
										}, void 0, false, {
											fileName: _jsxFileName$12,
											lineNumber: 215,
											columnNumber: 21
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$12,
										lineNumber: 208,
										columnNumber: 19
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$12,
									lineNumber: 204,
									columnNumber: 17
								}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
									className: "sm:col-span-2 space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("label", {
										htmlFor: "media-triggers",
										className: "text-xs font-bold text-slate-700 flex items-center gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Sparkles, { className: "size-3.5 text-amber-500" }, void 0, false, {
											fileName: _jsxFileName$12,
											lineNumber: 224,
											columnNumber: 21
										}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "מילות טריגר ונרדפות (עברית / ערבית)" }, void 0, false, {
											fileName: _jsxFileName$12,
											lineNumber: 225,
											columnNumber: 21
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$12,
										lineNumber: 220,
										columnNumber: 19
									}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
										id: "media-triggers",
										type: "text",
										value: triggers,
										onChange: (e) => setTriggers(e.target.value),
										placeholder: "מלט, צמנט, اسمنت, רמל...",
										className: "w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900"
									}, void 0, false, {
										fileName: _jsxFileName$12,
										lineNumber: 227,
										columnNumber: 19
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$12,
									lineNumber: 219,
									columnNumber: 17
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$12,
								lineNumber: 203,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
								type: "submit",
								disabled: isSaving,
								className: "w-full min-h-[48px] rounded-2xl bg-[#047857] hover:bg-emerald-800 disabled:opacity-60 text-white font-bold text-sm px-5 py-3 flex items-center justify-center gap-2 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(RefreshCw, { className: `size-4 ${isSaving ? "animate-spin" : ""}` }, void 0, false, {
									fileName: _jsxFileName$12,
									lineNumber: 243,
									columnNumber: 17
								}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: isSaving ? "שומר ומסנכרן גיליון..." : "שמור וסנכרן למאגר המדיה" }, void 0, false, {
									fileName: _jsxFileName$12,
									lineNumber: 244,
									columnNumber: 17
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$12,
								lineNumber: 238,
								columnNumber: 15
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$12,
						lineNumber: 132,
						columnNumber: 13
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName$12,
					lineNumber: 128,
					columnNumber: 11
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName$12,
				lineNumber: 127,
				columnNumber: 9
			}, this)]
		}, void 0, true, {
			fileName: _jsxFileName$12,
			lineNumber: 102,
			columnNumber: 7
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$12,
		lineNumber: 97,
		columnNumber: 5
	}, this);
}
var _jsxFileName$11 = "/app/applet/src/components/catalog/MediaHeroCarousel.tsx";
var ARABIC_HEBREW_QUICK_CHIPS = [
	{
		label: "מלט / اسمنت",
		query: "מלט"
	},
	{
		label: "חול / רמל / رمل",
		query: "חול"
	},
	{
		label: "גבס / جبس",
		query: "גבס"
	},
	{
		label: "איטום / סיקה",
		query: "איטום"
	},
	{
		label: "דבק ריצוף",
		query: "דבק"
	}
];
function MediaHeroCarousel({ mediaItems, activeWarehouseFilter, onSelectWarehouseFilter, onQuickSearchTerm }) {
	const [dismissed, setDismissed] = (0, import_react.useState)(false);
	const [slideIdx, setSlideIdx] = (0, import_react.useState)(0);
	const heroSlides = (0, import_react.useMemo)(() => {
		return [mediaItems.find((m) => m.mediaCode.trim().toUpperCase() === "WELCOME_CARD"), mediaItems.find((m) => m.mediaCode.trim().toUpperCase() === "NOA_HERO_COMPOSITE")].filter((x) => Boolean(x?.normalizedUrl));
	}, [mediaItems]);
	const branchHarash = (0, import_react.useMemo)(() => mediaItems.find((m) => m.mediaCode.trim().toUpperCase() === "BRANCH_HAHARASH") || null, [mediaItems]);
	const branchTalmid = (0, import_react.useMemo)(() => mediaItems.find((m) => m.mediaCode.trim().toUpperCase() === "BRANCH_HATALMID") || null, [mediaItems]);
	const dynamicTriggers = (0, import_react.useMemo)(() => {
		const interesting = (heroSlides[slideIdx % Math.max(1, heroSlides.length)]?.triggers || []).filter((t) => t.length >= 2 && t.length <= 18).slice(0, 6);
		if (interesting.length > 0) return interesting.map((t) => ({
			label: t,
			query: t
		}));
		return ARABIC_HEBREW_QUICK_CHIPS;
	}, [heroSlides, slideIdx]);
	if (dismissed) return null;
	const currentHero = heroSlides[slideIdx % Math.max(1, heroSlides.length)];
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("section", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: "relative rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-xs",
			children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
				type: "button",
				onClick: () => setDismissed(true),
				className: "absolute top-3 left-3 z-20 size-9 rounded-full bg-slate-900/75 text-white hover:bg-slate-900 flex items-center justify-center cursor-pointer",
				"aria-label": "הסתר באנר פתיחה",
				title: "הסתר באנר",
				children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(X, { className: "size-4" }, void 0, false, {
					fileName: _jsxFileName$11,
					lineNumber: 72,
					columnNumber: 11
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName$11,
				lineNumber: 65,
				columnNumber: 9
			}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 items-stretch",
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "lg:col-span-5 relative bg-[#0f172a] aspect-[16/9] lg:aspect-auto lg:min-h-[220px] flex items-center justify-center overflow-hidden",
					children: [currentHero?.normalizedUrl ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("img", {
						src: currentHero.normalizedUrl,
						alt: currentHero.mediaCode,
						referrerPolicy: "no-referrer",
						className: "size-full object-cover"
					}, void 0, false, {
						fileName: _jsxFileName$11,
						lineNumber: 79,
						columnNumber: 15
					}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "p-6 text-center text-white space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
							className: "inline-flex items-center justify-center rounded-xl bg-[#f59e0b] text-[#0f172a] font-black text-sm px-3 py-1",
							children: "סבן"
						}, void 0, false, {
							fileName: _jsxFileName$11,
							lineNumber: 87,
							columnNumber: 17
						}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
							className: "text-base font-bold",
							children: "ח. סבן חומרי בניין (1994) בע״מ"
						}, void 0, false, {
							fileName: _jsxFileName$11,
							lineNumber: 90,
							columnNumber: 17
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$11,
						lineNumber: 86,
						columnNumber: 15
					}, this), heroSlides.length > 1 && /* @__PURE__ */ (void 0)("div", {
						className: "absolute bottom-3 inset-x-3 flex items-center justify-between pointer-events-none",
						children: [
							/* @__PURE__ */ (void 0)("button", {
								type: "button",
								onClick: () => setSlideIdx((prev) => (prev - 1 + heroSlides.length) % heroSlides.length),
								className: "pointer-events-auto size-9 rounded-full bg-slate-950/75 text-white hover:bg-slate-950 flex items-center justify-center cursor-pointer",
								"aria-label": "הקודם",
								children: /* @__PURE__ */ (void 0)(ChevronRight, { className: "size-4" }, void 0, false, {
									fileName: _jsxFileName$11,
									lineNumber: 104,
									columnNumber: 19
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$11,
								lineNumber: 96,
								columnNumber: 17
							}, this),
							/* @__PURE__ */ (void 0)("div", {
								className: "flex items-center gap-1.5 bg-slate-950/60 px-2.5 py-1 rounded-full",
								children: heroSlides.map((s, idx) => /* @__PURE__ */ (void 0)("button", {
									type: "button",
									onClick: () => setSlideIdx(idx),
									className: `size-2 rounded-full transition-colors cursor-pointer ${idx === slideIdx % heroSlides.length ? "bg-[#f59e0b]" : "bg-white/40"}`,
									"aria-label": `שקופית ${idx + 1}`
								}, s.mediaCode, false, {
									fileName: _jsxFileName$11,
									lineNumber: 108,
									columnNumber: 21
								}, this))
							}, void 0, false, {
								fileName: _jsxFileName$11,
								lineNumber: 106,
								columnNumber: 17
							}, this),
							/* @__PURE__ */ (void 0)("button", {
								type: "button",
								onClick: () => setSlideIdx((prev) => (prev + 1) % heroSlides.length),
								className: "pointer-events-auto size-9 rounded-full bg-slate-950/75 text-white hover:bg-slate-950 flex items-center justify-center cursor-pointer",
								"aria-label": "הבא",
								children: /* @__PURE__ */ (void 0)(ChevronLeft, { className: "size-4" }, void 0, false, {
									fileName: _jsxFileName$11,
									lineNumber: 125,
									columnNumber: 19
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$11,
								lineNumber: 119,
								columnNumber: 17
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$11,
						lineNumber: 95,
						columnNumber: 15
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$11,
					lineNumber: 77,
					columnNumber: 11
				}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "flex items-center gap-2 text-xs text-slate-500",
								children: [
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "קטלוג חומרי בניין מקצועי" }, void 0, false, {
										fileName: _jsxFileName$11,
										lineNumber: 135,
										columnNumber: 17
									}, this),
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
										"aria-hidden": "true",
										children: "·"
									}, void 0, false, {
										fileName: _jsxFileName$11,
										lineNumber: 136,
										columnNumber: 17
									}, this),
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "חיפוש מהיר בעברית וערבית" }, void 0, false, {
										fileName: _jsxFileName$11,
										lineNumber: 137,
										columnNumber: 17
									}, this)
								]
							}, void 0, true, {
								fileName: _jsxFileName$11,
								lineNumber: 134,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h2", {
								className: "text-xl sm:text-2xl font-bold text-[#0f172a] leading-snug text-balance",
								children: "סרקו מדף או הזמינו ישירות מהקטלוג המלא"
							}, void 0, false, {
								fileName: _jsxFileName$11,
								lineNumber: 139,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
								className: "text-sm text-slate-600 leading-relaxed",
								children: "אספקה מיידית ממחסן 4 (החרש 10) וממחסן 1 (התלמיד 6) בהוד השרון, כולל תמיכה במילות שטח ובמונחים בערבית."
							}, void 0, false, {
								fileName: _jsxFileName$11,
								lineNumber: 142,
								columnNumber: 15
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$11,
						lineNumber: 133,
						columnNumber: 13
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
							className: "text-xs font-semibold text-slate-500",
							children: "חיפוש מהיר לפי חומר / טריגרים:"
						}, void 0, false, {
							fileName: _jsxFileName$11,
							lineNumber: 149,
							columnNumber: 15
						}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex flex-wrap gap-2",
							children: [ARABIC_HEBREW_QUICK_CHIPS.map((chip) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
								type: "button",
								onClick: () => onQuickSearchTerm(chip.query),
								className: "min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-[#f59e0b]/20 text-slate-800 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer",
								children: chip.label
							}, chip.label, false, {
								fileName: _jsxFileName$11,
								lineNumber: 152,
								columnNumber: 19
							}, this)), dynamicTriggers.filter((dt) => !ARABIC_HEBREW_QUICK_CHIPS.some((c) => c.query === dt.query) && ![
								"שלום",
								"היי",
								"הי"
							].includes(dt.query)).slice(0, 4).map((chip) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
								type: "button",
								onClick: () => onQuickSearchTerm(chip.query),
								className: "min-h-[36px] px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-[#f59e0b]/20 text-slate-700 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer",
								children: chip.label
							}, chip.label, false, {
								fileName: _jsxFileName$11,
								lineNumber: 169,
								columnNumber: 21
							}, this))]
						}, void 0, true, {
							fileName: _jsxFileName$11,
							lineNumber: 150,
							columnNumber: 15
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$11,
						lineNumber: 148,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$11,
					lineNumber: 132,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$11,
				lineNumber: 75,
				columnNumber: 9
			}, this)]
		}, void 0, true, {
			fileName: _jsxFileName$11,
			lineNumber: 64,
			columnNumber: 7
		}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: "grid grid-cols-1 md:grid-cols-2 gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: `rounded-2xl border bg-white p-3.5 flex items-center gap-3.5 transition-all ${activeWarehouseFilter === "harash" ? "border-[#059669] ring-2 ring-[#059669]/20" : "border-slate-200 hover:border-slate-300"}`,
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
					type: "button",
					onClick: () => onSelectWarehouseFilter(activeWarehouseFilter === "harash" ? "all" : "harash"),
					className: "flex items-center gap-3 flex-1 min-w-0 text-right cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "size-16 rounded-xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200",
						children: branchHarash?.normalizedUrl ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("img", {
							src: branchHarash.normalizedUrl,
							alt: "סניף החרש 10",
							referrerPolicy: "no-referrer",
							className: "size-full object-cover"
						}, void 0, false, {
							fileName: _jsxFileName$11,
							lineNumber: 203,
							columnNumber: 17
						}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "size-full flex items-center justify-center text-slate-400",
							children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(MapPin, { className: "size-6" }, void 0, false, {
								fileName: _jsxFileName$11,
								lineNumber: 211,
								columnNumber: 19
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$11,
							lineNumber: 210,
							columnNumber: 17
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$11,
						lineNumber: 201,
						columnNumber: 13
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "min-w-0 flex-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "flex items-center gap-1.5 text-[11px] text-slate-500",
								children: [
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "מחסן 4" }, void 0, false, {
										fileName: _jsxFileName$11,
										lineNumber: 217,
										columnNumber: 17
									}, this),
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
										"aria-hidden": "true",
										children: "·"
									}, void 0, false, {
										fileName: _jsxFileName$11,
										lineNumber: 218,
										columnNumber: 17
									}, this),
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "מגרש ראשי וחומרים כבדים" }, void 0, false, {
										fileName: _jsxFileName$11,
										lineNumber: 219,
										columnNumber: 17
									}, this)
								]
							}, void 0, true, {
								fileName: _jsxFileName$11,
								lineNumber: 216,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h3", {
								className: "text-sm font-bold text-[#0f172a] truncate",
								children: "🏭 סניף החרש 10 — הוד השרון"
							}, void 0, false, {
								fileName: _jsxFileName$11,
								lineNumber: 221,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
								className: "text-xs text-[#059669] font-semibold mt-0.5",
								children: activeWarehouseFilter === "harash" ? "מסנן כרגע לפי מחסן 4 (לחץ לאיפוס)" : "לחץ לסינון מוצרי מחסן 4"
							}, void 0, false, {
								fileName: _jsxFileName$11,
								lineNumber: 224,
								columnNumber: 15
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$11,
						lineNumber: 215,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$11,
					lineNumber: 194,
					columnNumber: 11
				}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex flex-col gap-1.5 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("a", {
						href: "tel:097402575",
						className: "size-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center",
						title: "חייג לסניף החרש 09-7402575",
						"aria-label": "חייג לסניף החרש",
						children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Phone, { className: "size-4" }, void 0, false, {
							fileName: _jsxFileName$11,
							lineNumber: 239,
							columnNumber: 15
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$11,
						lineNumber: 233,
						columnNumber: 13
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("a", {
						href: "https://waze.com/ul?q=%D7%94%D7%97%D7%A8%D7%A9%2010%20%D7%94%D7%95%D7%93%20%D7%94%D7%A9%D7%A8%D7%95%D7%9F",
						target: "_blank",
						rel: "noopener noreferrer",
						className: "size-9 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 flex items-center justify-center",
						title: "ניווט ב-Waze לסניף החרש 10",
						"aria-label": "ניווט ב-Waze לסניף החרש",
						children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Navigation, { className: "size-4" }, void 0, false, {
							fileName: _jsxFileName$11,
							lineNumber: 249,
							columnNumber: 15
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$11,
						lineNumber: 241,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$11,
					lineNumber: 232,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$11,
				lineNumber: 187,
				columnNumber: 9
			}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: `rounded-2xl border bg-white p-3.5 flex items-center gap-3.5 transition-all ${activeWarehouseFilter === "hatalmid" ? "border-[#059669] ring-2 ring-[#059669]/20" : "border-slate-200 hover:border-slate-300"}`,
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
					type: "button",
					onClick: () => onSelectWarehouseFilter(activeWarehouseFilter === "hatalmid" ? "all" : "hatalmid"),
					className: "flex items-center gap-3 flex-1 min-w-0 text-right cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "size-16 rounded-xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200",
						children: branchTalmid?.normalizedUrl ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("img", {
							src: branchTalmid.normalizedUrl,
							alt: "סניף התלמיד 6",
							referrerPolicy: "no-referrer",
							className: "size-full object-cover"
						}, void 0, false, {
							fileName: _jsxFileName$11,
							lineNumber: 271,
							columnNumber: 17
						}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "size-full flex items-center justify-center text-slate-400",
							children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(MapPin, { className: "size-6" }, void 0, false, {
								fileName: _jsxFileName$11,
								lineNumber: 279,
								columnNumber: 19
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$11,
							lineNumber: 278,
							columnNumber: 17
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$11,
						lineNumber: 269,
						columnNumber: 13
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "min-w-0 flex-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "flex items-center gap-1.5 text-[11px] text-slate-500",
								children: [
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "מחסן 1" }, void 0, false, {
										fileName: _jsxFileName$11,
										lineNumber: 285,
										columnNumber: 17
									}, this),
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
										"aria-hidden": "true",
										children: "·"
									}, void 0, false, {
										fileName: _jsxFileName$11,
										lineNumber: 286,
										columnNumber: 17
									}, this),
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "גבס, צבע, איטום ופרזול" }, void 0, false, {
										fileName: _jsxFileName$11,
										lineNumber: 287,
										columnNumber: 17
									}, this)
								]
							}, void 0, true, {
								fileName: _jsxFileName$11,
								lineNumber: 284,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h3", {
								className: "text-sm font-bold text-[#0f172a] truncate",
								children: "🏟️ סניף התלמיד 6 — הוד השרון"
							}, void 0, false, {
								fileName: _jsxFileName$11,
								lineNumber: 289,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
								className: "text-xs text-[#059669] font-semibold mt-0.5",
								children: activeWarehouseFilter === "hatalmid" ? "מסנן כרגע לפי מחסן 1 (לחץ לאיפוס)" : "לחץ לסינון מוצרי מחסן 1"
							}, void 0, false, {
								fileName: _jsxFileName$11,
								lineNumber: 292,
								columnNumber: 15
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$11,
						lineNumber: 283,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$11,
					lineNumber: 262,
					columnNumber: 11
				}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex flex-col gap-1.5 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("a", {
						href: "tel:097602010",
						className: "size-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center",
						title: "חייג לסניף התלמיד 09-7602010",
						"aria-label": "חייג לסניף התלמיד",
						children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Phone, { className: "size-4" }, void 0, false, {
							fileName: _jsxFileName$11,
							lineNumber: 307,
							columnNumber: 15
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$11,
						lineNumber: 301,
						columnNumber: 13
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("a", {
						href: "https://waze.com/ul?q=%D7%94%D7%AA%D7%9C%D7%9E%D7%99%D7%93%206%20%D7%94%D7%95%D7%93%20%D7%94%D7%A9%D7%A8%D7%95%D7%9F",
						target: "_blank",
						rel: "noopener noreferrer",
						className: "size-9 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 flex items-center justify-center",
						title: "ניווט ב-Waze לסניף התלמיד 6",
						"aria-label": "ניווט ב-Waze לסניף התלמיד",
						children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Navigation, { className: "size-4" }, void 0, false, {
							fileName: _jsxFileName$11,
							lineNumber: 317,
							columnNumber: 15
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$11,
						lineNumber: 309,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$11,
					lineNumber: 300,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$11,
				lineNumber: 255,
				columnNumber: 9
			}, this)]
		}, void 0, true, {
			fileName: _jsxFileName$11,
			lineNumber: 185,
			columnNumber: 7
		}, this)]
	}, void 0, true, {
		fileName: _jsxFileName$11,
		lineNumber: 62,
		columnNumber: 5
	}, this);
}
var _jsxFileName$10 = "/app/applet/src/components/noa/LightChatAssistant.tsx";
function calculateDistanceMeters(lat1, lon1, lat2, lon2) {
	const R = 6371e3;
	const phi1 = lat1 * Math.PI / 180;
	const phi2 = lat2 * Math.PI / 180;
	const deltaPhi = (lat2 - lat1) * Math.PI / 180;
	const deltaLambda = (lon2 - lon1) * Math.PI / 180;
	const a = Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) + Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
	return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}
function playSoftAssistantChime() {
	if (typeof window === "undefined") return;
	try {
		const AudioContextClass = window.AudioContext || window.webkitAudioContext;
		if (!AudioContextClass) return;
		const ctx = new AudioContextClass();
		if (ctx.state === "suspended") ctx.resume();
		const now = ctx.currentTime;
		const osc1 = ctx.createOscillator();
		const osc2 = ctx.createOscillator();
		const gainNode = ctx.createGain();
		osc1.type = "sine";
		osc2.type = "triangle";
		osc1.frequency.setValueAtTime(783.99, now);
		osc1.frequency.exponentialRampToValueAtTime(1046.5, now + .14);
		osc2.frequency.setValueAtTime(783.99 * 1.5, now);
		osc2.frequency.exponentialRampToValueAtTime(1569.75, now + .14);
		gainNode.gain.setValueAtTime(0, now);
		gainNode.gain.linearRampToValueAtTime(.2, now + .02);
		gainNode.gain.exponentialRampToValueAtTime(1e-4, now + .55);
		osc1.connect(gainNode);
		osc2.connect(gainNode);
		gainNode.connect(ctx.destination);
		osc1.start(now);
		osc2.start(now);
		osc1.stop(now + .55);
		osc2.stop(now + .55);
	} catch {}
}
var LightChatAssistant = ({ initialBranch = "harash", onClose }) => {
	const [userCoords, setUserCoords] = (0, import_react.useState)(null);
	const [geoError, setGeoError] = (0, import_react.useState)(null);
	const [isLocating, setIsLocating] = (0, import_react.useState)(false);
	const [activeBranchGeofence, setActiveBranchGeofence] = (0, import_react.useState)(null);
	const [onboardingDismissed, setOnboardingDismissed] = (0, import_react.useState)(false);
	const [activeOnboardingStep, setActiveOnboardingStep] = (0, import_react.useState)(1);
	const [selectedBranch, setSelectedBranch] = (0, import_react.useState)(initialBranch);
	const [inputVal, setInputVal] = (0, import_react.useState)("");
	const [isAssistantThinking, setIsAssistantThinking] = (0, import_react.useState)(false);
	const messagesEndRef = (0, import_react.useRef)(null);
	const distanceToHarash = (0, import_react.useMemo)(() => {
		if (!userCoords) return null;
		return calculateDistanceMeters(userCoords.lat, userCoords.lng, BRANCH_HARASH.lat, BRANCH_HARASH.lng);
	}, [userCoords]);
	const distanceToTalmid = (0, import_react.useMemo)(() => {
		if (!userCoords) return null;
		return calculateDistanceMeters(userCoords.lat, userCoords.lng, BRANCH_TALMID.lat, BRANCH_TALMID.lng);
	}, [userCoords]);
	const requestLocation = (0, import_react.useCallback)(() => {
		if (typeof window === "undefined" || !navigator.geolocation) {
			setGeoError("התקן זה אינו תומך בשירותי מיקום");
			return;
		}
		setIsLocating(true);
		setGeoError(null);
		navigator.geolocation.getCurrentPosition((pos) => {
			setIsLocating(false);
			const { latitude, longitude } = pos.coords;
			setUserCoords({
				lat: latitude,
				lng: longitude
			});
			const dHarash = calculateDistanceMeters(latitude, longitude, BRANCH_HARASH.lat, BRANCH_HARASH.lng);
			const dTalmid = calculateDistanceMeters(latitude, longitude, BRANCH_TALMID.lat, BRANCH_TALMID.lng);
			if (dHarash <= 250) {
				setActiveBranchGeofence("harash");
				setSelectedBranch("harash");
				toast.success("זיהינו שאתה נמצא בסניף החרש 10! 📍");
			} else if (dTalmid <= 250) {
				setActiveBranchGeofence("talmid");
				setSelectedBranch("talmid");
				toast.success("זיהינו שאתה נמצא בסניף התלמיד 6! 📍");
			} else {
				setActiveBranchGeofence(null);
				if (dHarash < dTalmid) setSelectedBranch("harash");
				else setSelectedBranch("talmid");
			}
		}, (err) => {
			setIsLocating(false);
			console.warn("GPS Geolocation error:", err.message);
			setGeoError("לא התקבלה הרשאת מיקום. ניתן לבחור סניף ידנית.");
		}, {
			enableHighAccuracy: true,
			timeout: 1e4,
			maximumAge: 6e4
		});
	}, []);
	(0, import_react.useEffect)(() => {
		requestLocation();
	}, [requestLocation]);
	const [messages, setMessages] = (0, import_react.useState)([{
		id: "msg-welcome",
		role: "assistant",
		text: "שלום וברוך הבא לדלפק ח. סבן! אני נועה, העוזרת המקצועית שלך. במה אוכל לסייע לך היום?",
		time: "עכשיו",
		chips: [
			{
				label: "🎨 צבעים וגיוון",
				actionText: "אני מעוניין בייעוץ על צבעים וגיוון ממוחשב",
				highlight: true
			},
			{
				label: "📦 גבס ובידוד",
				actionText: "אני צריך לוחות גבס ופרופילים"
			},
			{
				label: "🛡️ איטום וגגות",
				actionText: "אני מחפש חומרי איטום (סיקה 107)"
			},
			{
				label: "🧱 מליטה וצמנט",
				actionText: "מלט, טיט לריצוף או בלות חול"
			},
			{
				label: "🛠️ כלי עבודה",
				actionText: "רולרים, מסקנטייפ וכלי צביעה"
			},
			{
				label: "📍 שעות פתיחה וניווט",
				actionText: "איפה נמצאים הסניפים ומה שעות הפעילות?"
			}
		]
	}]);
	(0, import_react.useEffect)(() => {
		messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
	}, [messages, isAssistantThinking]);
	const openWaze = (branch) => {
		const url = `https://waze.com/ul?ll=${branch.lat},${branch.lng}&navigate=yes`;
		if (typeof window !== "undefined") window.open(url, "_blank", "noopener,noreferrer");
	};
	const activeBranchObj = selectedBranch === "harash" ? BRANCH_HARASH : BRANCH_TALMID;
	const handleUserAction = (text) => {
		if (!text.trim()) return;
		const userMessage = {
			id: `usr-${Date.now()}`,
			role: "user",
			text,
			time: (/* @__PURE__ */ new Date()).toLocaleTimeString("he-IL", {
				hour: "2-digit",
				minute: "2-digit"
			})
		};
		setMessages((prev) => [...prev, userMessage]);
		setInputVal("");
		setIsAssistantThinking(true);
		setTimeout(() => {
			let replyText = "";
			let chips = [];
			let branchCard;
			let orderConfirmation;
			const lower = text.toLowerCase();
			if (lower.includes("סניף") || lower.includes("שעות") || lower.includes("ניווט") || lower.includes("איפה") || lower.includes("כתובת") || lower.includes("החרש") || lower.includes("התלמיד")) {
				replyText = `לחברת ח. סבן שני סניפים פעילים בהוד השרון:

1. **${BRANCH_HARASH.name}:**
   - שעות פתיחה: ימים א'-ה' 06:30–16:00, יום ו' 06:30–13:30
   - מגרש חומרים כבדים, ברזל, מלט, בלוקים ואיטום צמנטי.
   - איש קשר: ${BRANCH_HARASH.contact} (${BRANCH_HARASH.phone})

2. **${BRANCH_TALMID.name}:**
   - שעות פתיחה: ימים א'-ה' 06:30–18:00, יום ו' 06:30–14:00
   - אולם גבס, צבע וגיוון ממוחשב, כלי עבודה ופרזול.
   - איש קשר: ${BRANCH_TALMID.contact} (${BRANCH_TALMID.phone})

*ניתן ללחוץ על כפתור הניווט לניווט Waze מיידי.*`;
				branchCard = "both";
				chips = [
					{
						label: "🚗 ניווט לסניף החרש 10",
						actionText: "נווט אותי לסניף החרש 10"
					},
					{
						label: "🚗 ניווט לסניף התלמיד 6",
						actionText: "נווט אותי לסניף התלמיד 6"
					},
					{
						label: "🎨 ייעוץ צבע וגיוון",
						actionText: "אני מעוניין בייעוץ על צבעים וגיוון ממוחשב"
					},
					{
						label: "🧱 חומרי בניין ומלט",
						actionText: "מלט, טיט לריצוף או בלות חול"
					}
				];
			} else if (lower.includes("צבע") || lower.includes("גיוון") || lower.includes("טמבור") || lower.includes("נירלט") || lower.includes("סופרקריל") || lower.includes("0524t")) {
				replyText = `בסניף התלמיד 6 פועל מרכז גיוון ממוחשב מתקדם של טמבור ונירלט.
מארזי צבע נפוצים:
• **דוגמית 1 ליטר:** כיסוי של עד 8 מ״ר (לבדיקת גוון על הקיר).
• **גלון 5 ליטר:** כיסוי כ-35–40 מ״ר בשתי שכבות (מתאים לחדר ממוצע).
• **חצי פח 10 ליטר:** כיסוי כ-80 מ״ר (הכי פופולרי לדירות).
• **פח 18 ליטר:** כיסוי כ-140–150 מ״ר (לפרויקטים וחללים גדולים).

הגוון המוביל **0524T (אפור בטון עדין)** זמין לגיוון מדויק בבסיס P/A עם בחישה מלאה במערבל.

נציג הדלפק מ${activeBranchObj.name} ייצור איתך קשר מיידית לאחר השליחה לצורך חיוב מדויק ותיאום איסוף.`;
				chips = [
					{
						label: "🎨 הזמן 10L סופרקריל גוון 0524T",
						actionText: "אני רוצה להזמין חצי פח 10L סופרקריל מט 0524T",
						highlight: true
					},
					{
						label: "📏 חישוב כמויות לפי מ״ר",
						actionText: "כיצד מחשבים כמות צבע לפי שטח הקירות?"
					},
					{
						label: "🖌️ הוסף רולר ומסקנטייפ",
						actionText: "אני צריך גם רולר 9 אינץ׳ ומסקנטייפ לצביעה"
					},
					{
						label: "חזרה לתפריט ראשי",
						actionText: "חזרה לתפריט מחלקות ראשי"
					}
				];
			} else if (lower.includes("גבס") || lower.includes("לוח") || lower.includes("בידוד")) {
				replyText = `במחלקת הגבס בסניף התלמיד 6 זמינים כל סוגי הלוחות והפרופילים:
• **לוח גבס לבן סטנדרטי (אורבונד):** 1.20×2.60 מ' (3.12 מ״ר ללוח).
• **לוח גבס ירוק עמיד לחות:** מיועד לחדרי רחצה, מטבחים וחללים לחים.
• **ציוד משלים:** ברגי גבס 25 מ״מ (מק״ט 76206), ניצבים 50/70, מסלולים, שפכטל אמריקאי וסרטי שריון.

נציג הדלפק מ${activeBranchObj.name} ייצור איתך קשר מיידית לאחר השליחה לצורך חיוב מדויק ותיאום איסוף.`;
				chips = [
					{
						label: "📦 הזמן 10 לוחות גבס ירוק",
						actionText: "אני רוצה להזמין 10 לוחות גבס ירוק וברגים",
						highlight: true
					},
					{
						label: "📐 חישוב לוחות למחיצה",
						actionText: "כמה לוחות צריך למחיצה של 12 מ״ר?"
					},
					{
						label: "חזרה לתפריט ראשי",
						actionText: "חזרה לתפריט מחלקות ראשי"
					}
				];
			} else if (lower.includes("איטום") || lower.includes("סיקה") || lower.includes("107")) {
				replyText = `לאיטום מרפסות, מקלחות ומאגרי מים אנו ממליצים על **סיקה טופ 107 (SikaTop Seal-107)**:
• ערכה דו-רכיבית 25 ק״ג (20 ק״ג אבקה + 5 ק״ג נוזל פולימרי).
• כושר כיסוי: 12.5 מ״ר לערכה בשתי שכבות (2 ק״ג למ״ר לשכבה).
• דרישות מקצועיות: חובת יישום סיקה לטקס 10702 ברולקות ורשת פיברגלס שריון בין השכבות.

נציג הדלפק מ${BRANCH_HARASH.name} ייצור איתך קשר מיידית לאחר השליחה לצורך חיוב מדויק ותיאום איסוף.`;
				chips = [
					{
						label: "🛡️ הזמן 2 ערכות סיקה 107",
						actionText: "אני רוצה להזמין 2 ערכות סיקה 107 ורשת פיברגלס",
						highlight: true
					},
					{
						label: "איטום תפרים בסיקפלקס 11FC",
						actionText: "אני צריך גם תרמילי סיקפלקס 11FC אפור"
					},
					{
						label: "חזרה לתפריט ראשי",
						actionText: "חזרה לתפריט מחלקות ראשי"
					}
				];
			} else if (lower.includes("מלט") || lower.includes("טיט") || lower.includes("חול") || lower.includes("בלה")) {
				replyText = `במגרש הראשי ברחוב החרש 10 זמינים כל חומרי המליטה:
• **מלט אפור נשר 25 ק״ג:** CEM II, משטח תקני = 40 שקים.
• **טיט לריצוף 181 כרמית:** כ-5 מ״ר לשק בעובי 5 מ״מ.
• **בלות חול ים / סומסום / טיט:** העמסה ישירה במלגזה לרכב מתאים (טנדר/משאית).
*שים לב: העמסת משטחים ובלות דורשת עמידה במגבלות משקל רכב.*

נציג הדלפק מ${BRANCH_HARASH.name} ייצור איתך קשר מיידית לאחר השליחה לצורך חיוב מדויק ותיאום איסוף.`;
				chips = [
					{
						label: "🧱 הזמן משטח מלט נשר",
						actionText: "אני צריך משטח 40 שקי מלט נשר לאיסוף במגרש החרש",
						highlight: true
					},
					{
						label: "שקי טיט לריצוף 181",
						actionText: "אני צריך 10 שקי טיט לריצוף 181"
					},
					{
						label: "חזרה לתפריט ראשי",
						actionText: "חזרה לתפריט מחלקות ראשי"
					}
				];
			} else if (lower.includes("להזמין") || lower.includes("הזמן") || lower.includes("אני רוצה")) {
				const orderId = `ORD-${Math.floor(1e5 + Math.random() * 9e5)}`;
				dispatchToCounter({
					sku: "ORDER-LIGHT-CHAT",
					productName: text,
					quantity: 1,
					unitLabel: "הזמנה",
					note: `הזמנת לקוח מהצ'אט הבהיר | סניף: ${activeBranchObj.name}`,
					source: "light_chat_assistant"
				});
				replyText = `מעולה! רשמתי את ההזמנה שלך במערכת הדלפק תחת מספר **${orderId}**:
• פריט / מפרט: "${text}"
• סניף איסוף יעד: **${activeBranchObj.name}**
• סטטוס: מועבר להכנה מיידית בדלפק ⏳

נציג הדלפק מ${activeBranchObj.name} ייצור איתך קשר מיידית לאחר השליחה לצורך חיוב מדויק ותיאום איסוף.`;
				orderConfirmation = {
					item: text,
					branch: activeBranchObj.name,
					orderId
				};
				chips = [
					{
						label: "🚗 ניווט לסניף האיסוף",
						actionText: `נווט אותי ל${activeBranchObj.shortName}`,
						highlight: true
					},
					{
						label: "📞 התקשר ישירות לדלפק",
						actionText: `התקשר ל${activeBranchObj.contact}`
					},
					{
						label: "התחל שיחה חדשה",
						actionText: "שלום"
					}
				];
			} else {
				replyText = `רשמתי את בקשתך. כיצד תרצה להמשיך? באפשרותך לבחור מחלקה, לבדוק כמויות מדויקות או לקבל מסלול הגעה לסניף הקרוב.

נציג הדלפק מ${activeBranchObj.name} ייצור איתך קשר מיידית לאחר השליחה לצורך חיוב מדויק ותיאום איסוף.`;
				chips = [
					{
						label: "🎨 צבעים וגיוון",
						actionText: "אני מעוניין בייעוץ על צבעים וגיוון ממוחשב"
					},
					{
						label: "📦 גבס ובידוד",
						actionText: "אני צריך לוחות גבס ופרופילים"
					},
					{
						label: "🛡️ איטום וגגות",
						actionText: "אני מחפש חומרי איטום (סיקה 107)"
					},
					{
						label: "📍 שעות פתיחה וניווט",
						actionText: "איפה נמצאים הסניפים ומה שעות הפעילות?"
					}
				];
			}
			const assistantMsg = {
				id: `ast-${Date.now()}`,
				role: "assistant",
				text: replyText,
				time: (/* @__PURE__ */ new Date()).toLocaleTimeString("he-IL", {
					hour: "2-digit",
					minute: "2-digit"
				}),
				chips,
				...branchCard ? { branchCard } : {},
				...orderConfirmation ? { orderConfirmation } : {}
			};
			setMessages((prev) => [...prev, assistantMsg]);
			setIsAssistantThinking(false);
			playSoftAssistantChime();
		}, 650);
	};
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		dir: "rtl",
		className: "flex flex-col h-full w-full bg-slate-50 text-slate-900 font-sans select-none antialiased",
		children: [
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("header", {
				className: "bg-white border-b border-slate-200/90 px-4 py-3 shadow-xs shrink-0 z-20",
				children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "max-w-4xl mx-auto flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "relative",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(NoaAvatar, {
								size: 42,
								showOnlineStatus: true
							}, void 0, false, {
								fileName: _jsxFileName$10,
								lineNumber: 505,
								columnNumber: 15
							}, void 0), activeBranchGeofence && /* @__PURE__ */ (void 0)("span", {
								className: "absolute -bottom-1 -left-1 size-4 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center text-[9px] text-white font-bold",
								title: "בסניף כעת",
								children: "✓"
							}, void 0, false, {
								fileName: _jsxFileName$10,
								lineNumber: 507,
								columnNumber: 17
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$10,
							lineNumber: 504,
							columnNumber: 13
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h2", {
								className: "font-extrabold text-base text-slate-900 leading-tight",
								children: "נועה • דלפק סבן"
							}, void 0, false, {
								fileName: _jsxFileName$10,
								lineNumber: 518,
								columnNumber: 17
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
								className: "text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200",
								children: "סיוע מהיר"
							}, void 0, false, {
								fileName: _jsxFileName$10,
								lineNumber: 521,
								columnNumber: 17
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$10,
							lineNumber: 517,
							columnNumber: 15
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
							className: "text-xs text-slate-500 flex items-center gap-1.5 mt-0.5",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "סניף פעיל:" }, void 0, false, {
								fileName: _jsxFileName$10,
								lineNumber: 526,
								columnNumber: 17
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("strong", {
								className: "text-slate-800",
								children: activeBranchObj.shortName
							}, void 0, false, {
								fileName: _jsxFileName$10,
								lineNumber: 527,
								columnNumber: 17
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$10,
							lineNumber: 525,
							columnNumber: 15
						}, void 0)] }, void 0, true, {
							fileName: _jsxFileName$10,
							lineNumber: 516,
							columnNumber: 13
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$10,
						lineNumber: 503,
						columnNumber: 11
					}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
									type: "button",
									onClick: () => setSelectedBranch("harash"),
									className: `px-2.5 py-1 rounded-lg font-bold transition-all ${selectedBranch === "harash" ? "bg-white text-slate-950 shadow-xs border border-slate-200/80" : "text-slate-600 hover:text-slate-900"}`,
									children: "סניף החרש 10"
								}, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 535,
									columnNumber: 15
								}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
									type: "button",
									onClick: () => setSelectedBranch("talmid"),
									className: `px-2.5 py-1 rounded-lg font-bold transition-all ${selectedBranch === "talmid" ? "bg-white text-slate-950 shadow-xs border border-slate-200/80" : "text-slate-600 hover:text-slate-900"}`,
									children: "סניף התלמיד 6"
								}, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 546,
									columnNumber: 15
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$10,
								lineNumber: 534,
								columnNumber: 13
							}, void 0),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Button, {
								type: "button",
								variant: "outline",
								size: "sm",
								onClick: requestLocation,
								disabled: isLocating,
								className: "h-8 px-2.5 text-xs font-semibold gap-1.5 bg-white border-slate-200 text-slate-700 hover:bg-slate-100 rounded-xl",
								title: "רענן מיקום GPS",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Compass, { className: `size-3.5 ${isLocating ? "animate-spin text-amber-600" : "text-slate-500"}` }, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 568,
									columnNumber: 15
								}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
									className: "hidden sm:inline",
									children: "GPS"
								}, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 571,
									columnNumber: 15
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$10,
								lineNumber: 559,
								columnNumber: 13
							}, void 0),
							onClose && /* @__PURE__ */ (void 0)(Button, {
								type: "button",
								variant: "ghost",
								size: "sm",
								onClick: onClose,
								className: "h-8 w-8 p-0 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100",
								"aria-label": "סגירה",
								children: "✕"
							}, void 0, false, {
								fileName: _jsxFileName$10,
								lineNumber: 575,
								columnNumber: 15
							}, void 0)
						]
					}, void 0, true, {
						fileName: _jsxFileName$10,
						lineNumber: 533,
						columnNumber: 11
					}, void 0)]
				}, void 0, true, {
					fileName: _jsxFileName$10,
					lineNumber: 501,
					columnNumber: 9
				}, void 0)
			}, void 0, false, {
				fileName: _jsxFileName$10,
				lineNumber: 500,
				columnNumber: 7
			}, void 0),
			activeBranchGeofence ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "bg-emerald-50 border-b border-emerald-200 px-4 py-2.5 text-xs text-emerald-950 animate-in slide-in-from-top-2 duration-300",
				children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "max-w-4xl mx-auto flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex items-center gap-2.5 font-bold",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "size-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs",
							children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Check, { className: "size-3.5" }, void 0, false, {
								fileName: _jsxFileName$10,
								lineNumber: 599,
								columnNumber: 17
							}, void 0)
						}, void 0, false, {
							fileName: _jsxFileName$10,
							lineNumber: 598,
							columnNumber: 15
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
							className: "font-extrabold text-emerald-900",
							children: [
								"זיהינו שאתה נמצא כעת ב",
								activeBranchGeofence === "harash" ? BRANCH_HARASH.name : BRANCH_TALMID.name,
								"!"
							]
						}, void 0, true, {
							fileName: _jsxFileName$10,
							lineNumber: 602,
							columnNumber: 17
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
							className: "block text-[11px] font-normal text-emerald-800",
							children: "נציג הדלפק ישמח לשרת אותך במקום. פנה לדלפק המכירות לאיסוף מהיר."
						}, void 0, false, {
							fileName: _jsxFileName$10,
							lineNumber: 606,
							columnNumber: 17
						}, void 0)] }, void 0, true, {
							fileName: _jsxFileName$10,
							lineNumber: 601,
							columnNumber: 15
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$10,
						lineNumber: 597,
						columnNumber: 13
					}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Button, {
						size: "sm",
						onClick: () => handleUserAction(`אני נמצא כעת ב${activeBranchGeofence === "harash" ? BRANCH_HARASH.shortName : BRANCH_TALMID.shortName}, אשמח שאיש צוות ייגש אליי לדלפק`),
						className: "h-7 px-3 text-[11px] font-black bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg shrink-0",
						children: "קרא לנציג דלפק"
					}, void 0, false, {
						fileName: _jsxFileName$10,
						lineNumber: 612,
						columnNumber: 13
					}, void 0)]
				}, void 0, true, {
					fileName: _jsxFileName$10,
					lineNumber: 596,
					columnNumber: 11
				}, void 0)
			}, void 0, false, {
				fileName: _jsxFileName$10,
				lineNumber: 595,
				columnNumber: 9
			}, void 0) : userCoords ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "bg-amber-50/80 border-b border-amber-200/60 px-4 py-2 text-[11px] text-amber-950",
				children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "max-w-4xl mx-auto flex items-center justify-between gap-2 flex-wrap",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(MapPin, { className: "size-3.5 text-amber-600 shrink-0" }, void 0, false, {
							fileName: _jsxFileName$10,
							lineNumber: 630,
							columnNumber: 15
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: [
							"מרחק ממך: ",
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("strong", { children: "סניף החרש 10" }, void 0, false, {
								fileName: _jsxFileName$10,
								lineNumber: 632,
								columnNumber: 27
							}, void 0),
							" (",
							distanceToHarash ? `${(distanceToHarash / 1e3).toFixed(1)} ק״מ` : "מחשב...",
							") •",
							" ",
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("strong", { children: "סניף התלמיד 6" }, void 0, false, {
								fileName: _jsxFileName$10,
								lineNumber: 634,
								columnNumber: 17
							}, void 0),
							" (",
							distanceToTalmid ? `${(distanceToTalmid / 1e3).toFixed(1)} ק״מ` : "מחשב...",
							")"
						] }, void 0, true, {
							fileName: _jsxFileName$10,
							lineNumber: 631,
							columnNumber: 15
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$10,
						lineNumber: 629,
						columnNumber: 13
					}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
						type: "button",
						onClick: () => openWaze(activeBranchObj),
						className: "font-bold text-amber-800 hover:text-amber-950 underline flex items-center gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Navigation, { className: "size-3" }, void 0, false, {
							fileName: _jsxFileName$10,
							lineNumber: 643,
							columnNumber: 15
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: ["פתח ניווט Waze ל", activeBranchObj.shortName] }, void 0, true, {
							fileName: _jsxFileName$10,
							lineNumber: 644,
							columnNumber: 15
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$10,
						lineNumber: 638,
						columnNumber: 13
					}, void 0)]
				}, void 0, true, {
					fileName: _jsxFileName$10,
					lineNumber: 628,
					columnNumber: 11
				}, void 0)
			}, void 0, false, {
				fileName: _jsxFileName$10,
				lineNumber: 627,
				columnNumber: 9
			}, void 0) : null,
			!onboardingDismissed && /* @__PURE__ */ (void 0)("section", {
				className: "bg-white border-b border-slate-200/90 p-4 shadow-xs",
				children: /* @__PURE__ */ (void 0)("div", {
					className: "max-w-4xl mx-auto",
					children: [/* @__PURE__ */ (void 0)("div", {
						className: "flex items-center justify-between mb-3",
						children: [/* @__PURE__ */ (void 0)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (void 0)("span", {
								className: "size-6 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center font-black text-xs",
								children: "3"
							}, void 0, false, {
								fileName: _jsxFileName$10,
								lineNumber: 658,
								columnNumber: 17
							}, void 0), /* @__PURE__ */ (void 0)("h3", {
								className: "font-extrabold text-sm text-slate-900",
								children: "מדריך קצר לשירות ואיסוף מהיר בסבן (Onboarding):"
							}, void 0, false, {
								fileName: _jsxFileName$10,
								lineNumber: 661,
								columnNumber: 17
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$10,
							lineNumber: 657,
							columnNumber: 15
						}, void 0), /* @__PURE__ */ (void 0)("button", {
							type: "button",
							onClick: () => setOnboardingDismissed(true),
							className: "text-xs text-slate-400 hover:text-slate-700 underline font-medium",
							children: "הבנתי, סגור מדריך"
						}, void 0, false, {
							fileName: _jsxFileName$10,
							lineNumber: 665,
							columnNumber: 15
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$10,
						lineNumber: 656,
						columnNumber: 13
					}, void 0), /* @__PURE__ */ (void 0)("div", {
						className: "grid grid-cols-1 md:grid-cols-3 gap-2.5",
						children: [
							/* @__PURE__ */ (void 0)("div", {
								onClick: () => {
									setActiveOnboardingStep(1);
									handleUserAction("הצג לי את מחלקות המוצרים המובילות");
								},
								className: `p-3 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${activeOnboardingStep === 1 ? "bg-amber-50/70 border-amber-300 ring-1 ring-amber-400/40" : "bg-slate-50 border-slate-200 hover:border-slate-300"}`,
								children: [/* @__PURE__ */ (void 0)("div", {
									className: "size-8 rounded-xl bg-white border border-slate-200 text-amber-600 flex items-center justify-center font-black shrink-0 shadow-xs",
									children: "1"
								}, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 687,
									columnNumber: 17
								}, void 0), /* @__PURE__ */ (void 0)("div", { children: [/* @__PURE__ */ (void 0)("h4", {
									className: "font-extrabold text-xs text-slate-900",
									children: "בחירת מחלקה או מוצר"
								}, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 691,
									columnNumber: 19
								}, void 0), /* @__PURE__ */ (void 0)("p", {
									className: "text-[11px] text-slate-600 mt-0.5 leading-snug",
									children: "צבעים, גבס, איטום, מליטה וכלי עבודה."
								}, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 692,
									columnNumber: 19
								}, void 0)] }, void 0, true, {
									fileName: _jsxFileName$10,
									lineNumber: 690,
									columnNumber: 17
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$10,
								lineNumber: 676,
								columnNumber: 15
							}, void 0),
							/* @__PURE__ */ (void 0)("div", {
								onClick: () => {
									setActiveOnboardingStep(2);
									handleUserAction("כיצד מחשבים כמויות מ״ר לצבע או איטום?");
								},
								className: `p-3 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${activeOnboardingStep === 2 ? "bg-amber-50/70 border-amber-300 ring-1 ring-amber-400/40" : "bg-slate-50 border-slate-200 hover:border-slate-300"}`,
								children: [/* @__PURE__ */ (void 0)("div", {
									className: "size-8 rounded-xl bg-white border border-slate-200 text-amber-600 flex items-center justify-center font-black shrink-0 shadow-xs",
									children: "2"
								}, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 710,
									columnNumber: 17
								}, void 0), /* @__PURE__ */ (void 0)("div", { children: [/* @__PURE__ */ (void 0)("h4", {
									className: "font-extrabold text-xs text-slate-900",
									children: "חישוב כמויות וגוונים"
								}, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 714,
									columnNumber: 19
								}, void 0), /* @__PURE__ */ (void 0)("p", {
									className: "text-[11px] text-slate-600 mt-0.5 leading-snug",
									children: "התאמת ליטרים, שקים או לוחות בלחיצת כפתור."
								}, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 715,
									columnNumber: 19
								}, void 0)] }, void 0, true, {
									fileName: _jsxFileName$10,
									lineNumber: 713,
									columnNumber: 17
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$10,
								lineNumber: 699,
								columnNumber: 15
							}, void 0),
							/* @__PURE__ */ (void 0)("div", {
								onClick: () => {
									setActiveOnboardingStep(3);
									handleUserAction("איך עובד שיגור הזמנת איסוף ישירות לדלפק?");
								},
								className: `p-3 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${activeOnboardingStep === 3 ? "bg-amber-50/70 border-amber-300 ring-1 ring-amber-400/40" : "bg-slate-50 border-slate-200 hover:border-slate-300"}`,
								children: [/* @__PURE__ */ (void 0)("div", {
									className: "size-8 rounded-xl bg-white border border-slate-200 text-amber-600 flex items-center justify-center font-black shrink-0 shadow-xs",
									children: "3"
								}, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 733,
									columnNumber: 17
								}, void 0), /* @__PURE__ */ (void 0)("div", { children: [/* @__PURE__ */ (void 0)("h4", {
									className: "font-extrabold text-xs text-slate-900",
									children: "שיגור הזמנה ישירות לדלפק"
								}, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 737,
									columnNumber: 19
								}, void 0), /* @__PURE__ */ (void 0)("p", {
									className: "text-[11px] text-slate-600 mt-0.5 leading-snug",
									children: "הכנה מראש בסניף ללא צורך בהמתנה בתור."
								}, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 740,
									columnNumber: 19
								}, void 0)] }, void 0, true, {
									fileName: _jsxFileName$10,
									lineNumber: 736,
									columnNumber: 17
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$10,
								lineNumber: 722,
								columnNumber: 15
							}, void 0)
						]
					}, void 0, true, {
						fileName: _jsxFileName$10,
						lineNumber: 674,
						columnNumber: 13
					}, void 0)]
				}, void 0, true, {
					fileName: _jsxFileName$10,
					lineNumber: 655,
					columnNumber: 11
				}, void 0)
			}, void 0, false, {
				fileName: _jsxFileName$10,
				lineNumber: 654,
				columnNumber: 9
			}, void 0),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("main", {
				className: "flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 max-w-4xl mx-auto w-full",
				children: [
					messages.map((msg) => {
						const isUser = msg.role === "user";
						return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: `flex flex-col ${isUser ? "items-start" : "items-end"} space-y-2`,
							children: [
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
									className: `max-w-[92%] sm:max-w-[80%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed shadow-xs ${isUser ? "bg-amber-500 text-slate-950 font-bold rounded-tr-xs" : "bg-white text-slate-800 border border-slate-200/90 rounded-tl-xs shadow-xs"}`,
									children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
										className: "whitespace-pre-line m-0",
										children: msg.text
									}, void 0, false, {
										fileName: _jsxFileName$10,
										lineNumber: 769,
										columnNumber: 17
									}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
										className: `block text-[10px] mt-1.5 font-medium ${isUser ? "text-slate-900/70 text-left" : "text-slate-400 text-left"}`,
										children: msg.time
									}, void 0, false, {
										fileName: _jsxFileName$10,
										lineNumber: 770,
										columnNumber: 17
									}, void 0)]
								}, void 0, true, {
									fileName: _jsxFileName$10,
									lineNumber: 762,
									columnNumber: 15
								}, void 0),
								msg.branchCard && /* @__PURE__ */ (void 0)("div", {
									className: "w-full max-w-xl space-y-2.5 animate-in fade-in duration-200",
									children: [(msg.branchCard === "harash" || msg.branchCard === "both") && /* @__PURE__ */ (void 0)("div", {
										className: "bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-2.5",
										children: [
											/* @__PURE__ */ (void 0)("div", {
												className: "flex items-start justify-between",
												children: [/* @__PURE__ */ (void 0)("div", { children: [/* @__PURE__ */ (void 0)("div", {
													className: "flex items-center gap-1.5",
													children: [/* @__PURE__ */ (void 0)(Building2, { className: "size-4 text-amber-600" }, void 0, false, {
														fileName: _jsxFileName$10,
														lineNumber: 787,
														columnNumber: 29
													}, void 0), /* @__PURE__ */ (void 0)("h4", {
														className: "font-extrabold text-sm text-slate-900",
														children: BRANCH_HARASH.name
													}, void 0, false, {
														fileName: _jsxFileName$10,
														lineNumber: 788,
														columnNumber: 29
													}, void 0)]
												}, void 0, true, {
													fileName: _jsxFileName$10,
													lineNumber: 786,
													columnNumber: 27
												}, void 0), /* @__PURE__ */ (void 0)("p", {
													className: "text-xs text-slate-500 mt-0.5",
													children: BRANCH_HARASH.address
												}, void 0, false, {
													fileName: _jsxFileName$10,
													lineNumber: 792,
													columnNumber: 27
												}, void 0)] }, void 0, true, {
													fileName: _jsxFileName$10,
													lineNumber: 785,
													columnNumber: 25
												}, void 0), /* @__PURE__ */ (void 0)("span", {
													className: "text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700",
													children: "מחסן 4 ראשי"
												}, void 0, false, {
													fileName: _jsxFileName$10,
													lineNumber: 794,
													columnNumber: 25
												}, void 0)]
											}, void 0, true, {
												fileName: _jsxFileName$10,
												lineNumber: 784,
												columnNumber: 23
											}, void 0),
											/* @__PURE__ */ (void 0)("div", {
												className: "grid grid-cols-2 gap-2 text-[11px] bg-slate-50 p-2.5 rounded-xl border border-slate-200/70",
												children: [/* @__PURE__ */ (void 0)("div", { children: [
													/* @__PURE__ */ (void 0)("span", {
														className: "text-slate-400 block",
														children: "שעות פתיחה:"
													}, void 0, false, {
														fileName: _jsxFileName$10,
														lineNumber: 801,
														columnNumber: 27
													}, void 0),
													/* @__PURE__ */ (void 0)("span", {
														className: "font-bold text-slate-800",
														children: ["א'-ה': ", BRANCH_HARASH.hoursWeekday]
													}, void 0, true, {
														fileName: _jsxFileName$10,
														lineNumber: 802,
														columnNumber: 27
													}, void 0),
													/* @__PURE__ */ (void 0)("span", {
														className: "font-bold text-slate-800 block",
														children: ["ו': ", BRANCH_HARASH.hoursFriday]
													}, void 0, true, {
														fileName: _jsxFileName$10,
														lineNumber: 805,
														columnNumber: 27
													}, void 0)
												] }, void 0, true, {
													fileName: _jsxFileName$10,
													lineNumber: 800,
													columnNumber: 25
												}, void 0), /* @__PURE__ */ (void 0)("div", { children: [
													/* @__PURE__ */ (void 0)("span", {
														className: "text-slate-400 block",
														children: "מנהל דלפק:"
													}, void 0, false, {
														fileName: _jsxFileName$10,
														lineNumber: 810,
														columnNumber: 27
													}, void 0),
													/* @__PURE__ */ (void 0)("span", {
														className: "font-bold text-slate-800",
														children: BRANCH_HARASH.contact
													}, void 0, false, {
														fileName: _jsxFileName$10,
														lineNumber: 811,
														columnNumber: 27
													}, void 0),
													/* @__PURE__ */ (void 0)("span", {
														className: "text-slate-600 block",
														children: BRANCH_HARASH.phone
													}, void 0, false, {
														fileName: _jsxFileName$10,
														lineNumber: 812,
														columnNumber: 27
													}, void 0)
												] }, void 0, true, {
													fileName: _jsxFileName$10,
													lineNumber: 809,
													columnNumber: 25
												}, void 0)]
											}, void 0, true, {
												fileName: _jsxFileName$10,
												lineNumber: 799,
												columnNumber: 23
											}, void 0),
											/* @__PURE__ */ (void 0)("div", {
												className: "flex items-center gap-2 pt-1",
												children: [/* @__PURE__ */ (void 0)(Button, {
													size: "sm",
													onClick: () => openWaze(BRANCH_HARASH),
													className: "flex-1 h-8 rounded-xl text-xs font-black bg-blue-600 hover:bg-blue-700 text-white gap-1.5 shadow-xs",
													children: [
														/* @__PURE__ */ (void 0)(Navigation, { className: "size-3.5" }, void 0, false, {
															fileName: _jsxFileName$10,
															lineNumber: 822,
															columnNumber: 27
														}, void 0),
														/* @__PURE__ */ (void 0)("span", { children: "נווט ב-Waze להחרש 10" }, void 0, false, {
															fileName: _jsxFileName$10,
															lineNumber: 823,
															columnNumber: 27
														}, void 0),
														/* @__PURE__ */ (void 0)(ExternalLink, { className: "size-3 opacity-70" }, void 0, false, {
															fileName: _jsxFileName$10,
															lineNumber: 824,
															columnNumber: 27
														}, void 0)
													]
												}, void 0, true, {
													fileName: _jsxFileName$10,
													lineNumber: 817,
													columnNumber: 25
												}, void 0), /* @__PURE__ */ (void 0)(Button, {
													size: "sm",
													variant: "outline",
													onClick: () => {
														if (typeof window !== "undefined") window.location.href = `tel:${BRANCH_HARASH.phone}`;
													},
													className: "h-8 px-3 rounded-xl text-xs font-bold border-slate-200 text-slate-700",
													children: [/* @__PURE__ */ (void 0)(Phone, { className: "size-3.5 text-slate-600" }, void 0, false, {
														fileName: _jsxFileName$10,
														lineNumber: 836,
														columnNumber: 27
													}, void 0), /* @__PURE__ */ (void 0)("span", { children: "חייג" }, void 0, false, {
														fileName: _jsxFileName$10,
														lineNumber: 837,
														columnNumber: 27
													}, void 0)]
												}, void 0, true, {
													fileName: _jsxFileName$10,
													lineNumber: 826,
													columnNumber: 25
												}, void 0)]
											}, void 0, true, {
												fileName: _jsxFileName$10,
												lineNumber: 816,
												columnNumber: 23
											}, void 0)
										]
									}, void 0, true, {
										fileName: _jsxFileName$10,
										lineNumber: 783,
										columnNumber: 21
									}, void 0), (msg.branchCard === "talmid" || msg.branchCard === "both") && /* @__PURE__ */ (void 0)("div", {
										className: "bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-2.5",
										children: [
											/* @__PURE__ */ (void 0)("div", {
												className: "flex items-start justify-between",
												children: [/* @__PURE__ */ (void 0)("div", { children: [/* @__PURE__ */ (void 0)("div", {
													className: "flex items-center gap-1.5",
													children: [/* @__PURE__ */ (void 0)(Building2, { className: "size-4 text-emerald-600" }, void 0, false, {
														fileName: _jsxFileName$10,
														lineNumber: 848,
														columnNumber: 29
													}, void 0), /* @__PURE__ */ (void 0)("h4", {
														className: "font-extrabold text-sm text-slate-900",
														children: BRANCH_TALMID.name
													}, void 0, false, {
														fileName: _jsxFileName$10,
														lineNumber: 849,
														columnNumber: 29
													}, void 0)]
												}, void 0, true, {
													fileName: _jsxFileName$10,
													lineNumber: 847,
													columnNumber: 27
												}, void 0), /* @__PURE__ */ (void 0)("p", {
													className: "text-xs text-slate-500 mt-0.5",
													children: BRANCH_TALMID.address
												}, void 0, false, {
													fileName: _jsxFileName$10,
													lineNumber: 853,
													columnNumber: 27
												}, void 0)] }, void 0, true, {
													fileName: _jsxFileName$10,
													lineNumber: 846,
													columnNumber: 25
												}, void 0), /* @__PURE__ */ (void 0)("span", {
													className: "text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700",
													children: "מחסן 1 אולם"
												}, void 0, false, {
													fileName: _jsxFileName$10,
													lineNumber: 855,
													columnNumber: 25
												}, void 0)]
											}, void 0, true, {
												fileName: _jsxFileName$10,
												lineNumber: 845,
												columnNumber: 23
											}, void 0),
											/* @__PURE__ */ (void 0)("div", {
												className: "grid grid-cols-2 gap-2 text-[11px] bg-slate-50 p-2.5 rounded-xl border border-slate-200/70",
												children: [/* @__PURE__ */ (void 0)("div", { children: [
													/* @__PURE__ */ (void 0)("span", {
														className: "text-slate-400 block",
														children: "שעות פתיחה:"
													}, void 0, false, {
														fileName: _jsxFileName$10,
														lineNumber: 862,
														columnNumber: 27
													}, void 0),
													/* @__PURE__ */ (void 0)("span", {
														className: "font-bold text-slate-800",
														children: ["א'-ה': ", BRANCH_TALMID.hoursWeekday]
													}, void 0, true, {
														fileName: _jsxFileName$10,
														lineNumber: 863,
														columnNumber: 27
													}, void 0),
													/* @__PURE__ */ (void 0)("span", {
														className: "font-bold text-slate-800 block",
														children: ["ו': ", BRANCH_TALMID.hoursFriday]
													}, void 0, true, {
														fileName: _jsxFileName$10,
														lineNumber: 866,
														columnNumber: 27
													}, void 0)
												] }, void 0, true, {
													fileName: _jsxFileName$10,
													lineNumber: 861,
													columnNumber: 25
												}, void 0), /* @__PURE__ */ (void 0)("div", { children: [
													/* @__PURE__ */ (void 0)("span", {
														className: "text-slate-400 block",
														children: "מנהל אולם:"
													}, void 0, false, {
														fileName: _jsxFileName$10,
														lineNumber: 871,
														columnNumber: 27
													}, void 0),
													/* @__PURE__ */ (void 0)("span", {
														className: "font-bold text-slate-800",
														children: BRANCH_TALMID.contact
													}, void 0, false, {
														fileName: _jsxFileName$10,
														lineNumber: 872,
														columnNumber: 27
													}, void 0),
													/* @__PURE__ */ (void 0)("span", {
														className: "text-slate-600 block",
														children: BRANCH_TALMID.phone
													}, void 0, false, {
														fileName: _jsxFileName$10,
														lineNumber: 873,
														columnNumber: 27
													}, void 0)
												] }, void 0, true, {
													fileName: _jsxFileName$10,
													lineNumber: 870,
													columnNumber: 25
												}, void 0)]
											}, void 0, true, {
												fileName: _jsxFileName$10,
												lineNumber: 860,
												columnNumber: 23
											}, void 0),
											/* @__PURE__ */ (void 0)("div", {
												className: "flex items-center gap-2 pt-1",
												children: [/* @__PURE__ */ (void 0)(Button, {
													size: "sm",
													onClick: () => openWaze(BRANCH_TALMID),
													className: "flex-1 h-8 rounded-xl text-xs font-black bg-blue-600 hover:bg-blue-700 text-white gap-1.5 shadow-xs",
													children: [
														/* @__PURE__ */ (void 0)(Navigation, { className: "size-3.5" }, void 0, false, {
															fileName: _jsxFileName$10,
															lineNumber: 883,
															columnNumber: 27
														}, void 0),
														/* @__PURE__ */ (void 0)("span", { children: "נווט ב-Waze לתלמיד 6" }, void 0, false, {
															fileName: _jsxFileName$10,
															lineNumber: 884,
															columnNumber: 27
														}, void 0),
														/* @__PURE__ */ (void 0)(ExternalLink, { className: "size-3 opacity-70" }, void 0, false, {
															fileName: _jsxFileName$10,
															lineNumber: 885,
															columnNumber: 27
														}, void 0)
													]
												}, void 0, true, {
													fileName: _jsxFileName$10,
													lineNumber: 878,
													columnNumber: 25
												}, void 0), /* @__PURE__ */ (void 0)(Button, {
													size: "sm",
													variant: "outline",
													onClick: () => {
														if (typeof window !== "undefined") window.location.href = `tel:${BRANCH_TALMID.phone}`;
													},
													className: "h-8 px-3 rounded-xl text-xs font-bold border-slate-200 text-slate-700",
													children: [/* @__PURE__ */ (void 0)(Phone, { className: "size-3.5 text-slate-600" }, void 0, false, {
														fileName: _jsxFileName$10,
														lineNumber: 897,
														columnNumber: 27
													}, void 0), /* @__PURE__ */ (void 0)("span", { children: "חייג" }, void 0, false, {
														fileName: _jsxFileName$10,
														lineNumber: 898,
														columnNumber: 27
													}, void 0)]
												}, void 0, true, {
													fileName: _jsxFileName$10,
													lineNumber: 887,
													columnNumber: 25
												}, void 0)]
											}, void 0, true, {
												fileName: _jsxFileName$10,
												lineNumber: 877,
												columnNumber: 23
											}, void 0)
										]
									}, void 0, true, {
										fileName: _jsxFileName$10,
										lineNumber: 844,
										columnNumber: 21
									}, void 0)]
								}, void 0, true, {
									fileName: _jsxFileName$10,
									lineNumber: 781,
									columnNumber: 17
								}, void 0),
								msg.orderConfirmation && /* @__PURE__ */ (void 0)("div", {
									className: "w-full max-w-md bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 text-xs text-emerald-950 space-y-1.5",
									children: [/* @__PURE__ */ (void 0)("div", {
										className: "flex items-center justify-between font-black",
										children: [/* @__PURE__ */ (void 0)("span", {
											className: "flex items-center gap-1.5 text-emerald-900",
											children: [/* @__PURE__ */ (void 0)(CircleCheck, { className: "size-4 text-emerald-600" }, void 0, false, {
												fileName: _jsxFileName$10,
												lineNumber: 911,
												columnNumber: 23
											}, void 0), "הזמנת איסוף שודרה בהצלחה!"]
										}, void 0, true, {
											fileName: _jsxFileName$10,
											lineNumber: 910,
											columnNumber: 21
										}, void 0), /* @__PURE__ */ (void 0)("span", {
											className: "font-mono bg-white px-2 py-0.5 rounded-md border border-emerald-200 text-emerald-800",
											children: msg.orderConfirmation.orderId
										}, void 0, false, {
											fileName: _jsxFileName$10,
											lineNumber: 914,
											columnNumber: 21
										}, void 0)]
									}, void 0, true, {
										fileName: _jsxFileName$10,
										lineNumber: 909,
										columnNumber: 19
									}, void 0), /* @__PURE__ */ (void 0)("p", {
										className: "text-[11px] text-emerald-800",
										children: [
											"ממתין להכנה בדלפק ",
											msg.orderConfirmation.branch,
											". נציג ייצור איתך קשר מיידית."
										]
									}, void 0, true, {
										fileName: _jsxFileName$10,
										lineNumber: 918,
										columnNumber: 19
									}, void 0)]
								}, void 0, true, {
									fileName: _jsxFileName$10,
									lineNumber: 908,
									columnNumber: 17
								}, void 0),
								msg.chips && msg.chips.length > 0 && /* @__PURE__ */ (void 0)("div", {
									className: "flex flex-wrap gap-1.5 pt-1 w-full max-w-2xl",
									children: msg.chips.map((chip, idx) => /* @__PURE__ */ (void 0)("button", {
										type: "button",
										onClick: () => handleUserAction(chip.actionText),
										className: `px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border shadow-2xs text-right active:scale-95 ${chip.highlight ? "bg-amber-500 hover:bg-amber-600 text-slate-950 border-amber-600/40 font-bold" : "bg-white hover:bg-amber-50/60 text-slate-800 border-slate-200 hover:border-amber-400"}`,
										children: chip.label
									}, idx, false, {
										fileName: _jsxFileName$10,
										lineNumber: 928,
										columnNumber: 21
									}, void 0))
								}, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 926,
									columnNumber: 17
								}, void 0)
							]
						}, msg.id, true, {
							fileName: _jsxFileName$10,
							lineNumber: 757,
							columnNumber: 13
						}, void 0);
					}),
					isAssistantThinking && /* @__PURE__ */ (void 0)("div", {
						className: "flex items-center gap-2 text-xs text-slate-500 bg-white border border-slate-200 px-3.5 py-2 rounded-2xl w-fit shadow-xs animate-pulse",
						children: [/* @__PURE__ */ (void 0)(NoaAvatar, { size: 20 }, void 0, false, {
							fileName: _jsxFileName$10,
							lineNumber: 950,
							columnNumber: 13
						}, void 0), /* @__PURE__ */ (void 0)("span", { children: "נועה בודקת זמינות מלאי ונתונים טכניים..." }, void 0, false, {
							fileName: _jsxFileName$10,
							lineNumber: 951,
							columnNumber: 13
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$10,
						lineNumber: 949,
						columnNumber: 11
					}, void 0),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { ref: messagesEndRef }, void 0, false, {
						fileName: _jsxFileName$10,
						lineNumber: 955,
						columnNumber: 9
					}, void 0)
				]
			}, void 0, true, {
				fileName: _jsxFileName$10,
				lineNumber: 753,
				columnNumber: 7
			}, void 0),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("footer", {
				className: "bg-white border-t border-slate-200/90 p-3 sm:p-4 shrink-0 shadow-lg z-20",
				children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "max-w-4xl mx-auto space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-[11px]",
							children: [
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
									type: "button",
									onClick: () => handleUserAction("אני מעוניין בייעוץ על צבעים וגיוון ממוחשב"),
									className: "px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium shrink-0",
									children: "🎨 צבעים וגיוון"
								}, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 965,
									columnNumber: 13
								}, void 0),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
									type: "button",
									onClick: () => handleUserAction("אני צריך לוחות גבס ופרופילים"),
									className: "px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium shrink-0",
									children: "📦 גבס ובידוד"
								}, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 972,
									columnNumber: 13
								}, void 0),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
									type: "button",
									onClick: () => handleUserAction("אני מחפש חומרי איטום (סיקה 107)"),
									className: "px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium shrink-0",
									children: "🛡️ איטום סיקה"
								}, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 979,
									columnNumber: 13
								}, void 0),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
									type: "button",
									onClick: () => handleUserAction("איפה נמצאים הסניפים ומה שעות הפעילות?"),
									className: "px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium shrink-0",
									children: "📍 שעות סניפים ו-Waze"
								}, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 986,
									columnNumber: 13
								}, void 0)
							]
						}, void 0, true, {
							fileName: _jsxFileName$10,
							lineNumber: 964,
							columnNumber: 11
						}, void 0),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("form", {
							onSubmit: (e) => {
								e.preventDefault();
								handleUserAction(inputVal);
							},
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
								type: "text",
								value: inputVal,
								onChange: (e) => setInputVal(e.target.value),
								placeholder: "שאל כל שאלה או בחר מהאפשרויות למעלה...",
								className: "flex-1 h-11 px-4 rounded-xl bg-slate-50 border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 shadow-inner"
							}, void 0, false, {
								fileName: _jsxFileName$10,
								lineNumber: 1003,
								columnNumber: 13
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Button, {
								type: "submit",
								disabled: !inputVal.trim() || isAssistantThinking,
								className: "h-11 px-5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs gap-1.5 shadow-md shrink-0",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Send, { className: "size-4" }, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 1015,
									columnNumber: 15
								}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "שלח" }, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 1016,
									columnNumber: 15
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$10,
								lineNumber: 1010,
								columnNumber: 13
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$10,
							lineNumber: 996,
							columnNumber: 11
						}, void 0),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
							className: "text-[10px] text-slate-400 text-center",
							children: [
								"ח. סבן חומרי בניין (1994) בע״מ • נציג הדלפק מ",
								activeBranchObj.shortName,
								" ייצור איתך קשר מיידית לאחר השליחה לצורך חיוב מדויק ותיאום איסוף."
							]
						}, void 0, true, {
							fileName: _jsxFileName$10,
							lineNumber: 1021,
							columnNumber: 11
						}, void 0)
					]
				}, void 0, true, {
					fileName: _jsxFileName$10,
					lineNumber: 962,
					columnNumber: 9
				}, void 0)
			}, void 0, false, {
				fileName: _jsxFileName$10,
				lineNumber: 961,
				columnNumber: 7
			}, void 0)
		]
	}, void 0, true, {
		fileName: _jsxFileName$10,
		lineNumber: 493,
		columnNumber: 5
	}, void 0);
};
var _jsxFileName$9 = "/app/applet/src/components/client/ClientAppView.tsx";
var CLIENT_CATALOG = [
	{
		sku: "9889488",
		name: "סופרקריל מט טמבור — גיוון ממוחשב",
		category: "צבעים וגיוון",
		unit: "פח / חצי פח",
		volumeOrSpec: "1L דוגמית | 5L גלון | 10L חצי פח | 18L פח",
		coverageNote: "כ-8 מ״ר לליטר בשכבה",
		department: "paint",
		defaultBranch: "talmid"
	},
	{
		sku: "9889499",
		name: "סופרקריל משי טמבור מהודר",
		category: "צבעים וגיוון",
		unit: "פח",
		volumeOrSpec: "5L / 18L",
		coverageNote: "ברק עדין ורחיץ לקירות פנים",
		department: "paint",
		defaultBranch: "talmid"
	},
	{
		sku: "9889510",
		name: "נירוקריל EXTRA נירלט — מגוון",
		category: "צבעים וגיוון",
		unit: "פח",
		volumeOrSpec: "5L / 18L",
		coverageNote: "כושר כיסוי גבוה ועמידות לשטיפה",
		department: "paint",
		defaultBranch: "talmid"
	},
	{
		sku: "112260",
		name: "לוח גבס ירוק עמיד לחות (טמבור/אורבונד)",
		category: "גבס ובידוד",
		unit: "לוח",
		volumeOrSpec: "1.20 × 2.60 מטר (3.12 מ״ר)",
		coverageNote: "אידיאלי לחדרי רחצה, מטבחים ואזורים רטובים",
		department: "drywall",
		defaultBranch: "talmid"
	},
	{
		sku: "111260",
		name: "לוח גבס לבן סטנדרטי (אורבונד)",
		category: "גבס ובידוד",
		unit: "לוח",
		volumeOrSpec: "1.20 × 2.60 מטר (3.12 מ״ר)",
		coverageNote: "מחיצות פנים והנמכות תקרה",
		department: "drywall",
		defaultBranch: "talmid"
	},
	{
		sku: "76206",
		name: "ברגי גבס 25 מ״מ מקצועיים בקרטון",
		category: "גבס ובידוד",
		unit: "קופסה (1,000 יח׳)",
		volumeOrSpec: "חוד קידוח מושחר",
		coverageNote: "חיבור לוחות גבס לפרופילי מתכת",
		department: "drywall",
		defaultBranch: "talmid"
	},
	{
		sku: "10701",
		name: "סיקה טופ 107 (SikaTop Seal-107)",
		category: "איטום וגגות",
		unit: "ערכה דו-רכיבית",
		volumeOrSpec: "25 ק״ג (אבקה + נוזל פולימרי)",
		coverageNote: "כיסוי 12.5 מ״ר ב-2 שכבות (מומלץ עם סיקה לטקס ורשת)",
		department: "waterproof",
		defaultBranch: "harash"
	},
	{
		sku: "15680",
		name: "סיקפלקס 11FC תרמיל מסטיק פוליאוריטני",
		category: "איטום וגגות",
		unit: "תרמיל (300 מ״ל)",
		volumeOrSpec: "גוון אפור / לבן / שחור",
		coverageNote: "איטום תפרי התפשטות והדבקה גמישה",
		department: "waterproof",
		defaultBranch: "harash"
	},
	{
		sku: "19255",
		name: "סיקה סרם 255 סטארפלקס דבק גמיש C2TE S1",
		category: "איטום וגגות",
		unit: "שק",
		volumeOrSpec: "25 ק״ג",
		coverageNote: "גרניט פורצלן ובריכות שחייה",
		department: "waterproof",
		defaultBranch: "harash"
	},
	{
		sku: "10002",
		name: "מלט אפור נשר 25 ק״ג CEM II",
		category: "מליטה וצמנט",
		unit: "שק",
		volumeOrSpec: "25 ק״ג (משטח = 40 שקים)",
		coverageNote: "תערובות בטון, טיח והרכבת בלוקים",
		department: "masonry",
		defaultBranch: "harash"
	},
	{
		sku: "15181",
		name: "טיט לריצוף 181 כרמית מיסטר פיקס",
		category: "מליטה וצמנט",
		unit: "שק",
		volumeOrSpec: "25 ק״ג",
		coverageNote: "כ-5 מ״ר לשק בעובי 5 מ״מ (מומלץ ספייסרים ורובה)",
		department: "masonry",
		defaultBranch: "harash"
	},
	{
		sku: "11501",
		name: "בלת חול ים נקי ומנופה לבנייה",
		category: "מליטה וצמנט",
		unit: "בלה",
		volumeOrSpec: "שק ענק (כ-700 ק״ג)",
		coverageNote: "דורש העמסת מלגזה או טנדר כבד",
		department: "masonry",
		defaultBranch: "harash"
	},
	{
		sku: "554102",
		name: "רולר פרו 9 אינץ׳ מושלם עם ידית ארגונומית",
		category: "כלי עבודה ופרזול",
		unit: "יח׳",
		volumeOrSpec: "פרווה איכותית ללא נשירה",
		coverageNote: "כיסוי אחיד ומהיר של קירות פנים ותקרות",
		department: "tools",
		defaultBranch: "talmid"
	},
	{
		sku: "663201",
		name: "סרט הדבקה מסקנטייפ שריון עמיד לצביעה נקייה",
		category: "כלי עבודה ופרזול",
		unit: "יח׳",
		volumeOrSpec: "רוחב 48 מ״מ, גליל 50 מטר",
		coverageNote: "הסרה קלה ללא סימני דבק או קריעה",
		department: "tools",
		defaultBranch: "talmid"
	},
	{
		sku: "14075",
		name: "טיח גבס MP75 קנאוף 25 ק״ג",
		category: "גבס ובידוד",
		unit: "שק",
		volumeOrSpec: "25 ק״ג",
		coverageNote: "2.5 מ״ר לשק בעובי 10 מ״מ (חובת בטונקונטקט)",
		department: "drywall",
		defaultBranch: "talmid"
	}
];
var DEPARTMENTS = [
	{
		id: "paint",
		title: "צבעים וגיוון",
		subtitle: "מניפת גוונים דיגיטלית טמבור & נירלט, שייקר גיוון ממוחשב וצבעי איכות",
		icon: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(PaintBucket, { className: "size-7 sm:size-8" }, void 0, false, {
			fileName: _jsxFileName$9,
			lineNumber: 240,
			columnNumber: 11
		}, void 0),
		accentColor: "from-amber-500/20 via-orange-500/10 to-amber-600/5 border-amber-500/40 text-amber-400",
		badge: "גיוון במקום",
		recommendedBranch: "talmid",
		initialPrompt: "אני מעוניין בייעוץ על גיוון צבע ממוחשב והתאמת כמויות לקירות פנים.",
		popularItems: CLIENT_CATALOG.filter((i) => i.department === "paint")
	},
	{
		id: "drywall",
		title: "גבס ובידוד",
		subtitle: "לוחות גבס לבן וירוק לחות, פרופילי מתכת, צמר סלעים וברגים מקצועיים",
		icon: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Package, { className: "size-7 sm:size-8" }, void 0, false, {
			fileName: _jsxFileName$9,
			lineNumber: 252,
			columnNumber: 11
		}, void 0),
		accentColor: "from-emerald-500/20 via-teal-500/10 to-emerald-600/5 border-emerald-500/40 text-emerald-400",
		badge: "אולם גבס",
		recommendedBranch: "talmid",
		initialPrompt: "אני צריך לוחות גבס וקונסטרוקציה (ניצבים ומסלולים) לחלוקת חדר.",
		popularItems: CLIENT_CATALOG.filter((i) => i.department === "drywall")
	},
	{
		id: "waterproof",
		title: "איטום וגגות",
		subtitle: "סיקה טופ 107 דו-רכיבי, מסטיקים פוליאוריטניים, יריעות ביטומן ודבקים גמישים",
		icon: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ShieldCheck, { className: "size-7 sm:size-8" }, void 0, false, {
			fileName: _jsxFileName$9,
			lineNumber: 264,
			columnNumber: 11
		}, void 0),
		accentColor: "from-blue-500/20 via-sky-500/10 to-blue-600/5 border-blue-500/40 text-blue-400",
		badge: "איטום מקצועי",
		recommendedBranch: "harash",
		initialPrompt: "אני זקוק לחומרי איטום צמנטיים (סיקה 107) ורשת פיברגלס למרפסת/חדר רטוב.",
		popularItems: CLIENT_CATALOG.filter((i) => i.department === "waterproof")
	},
	{
		id: "masonry",
		title: "מליטה וצמנט",
		subtitle: "מלט נשר 25 ק״ג, טיט לריצוף 181, בלות חול וסומסום, בלוקים וברזל בניין",
		icon: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Hammer, { className: "size-7 sm:size-8" }, void 0, false, {
			fileName: _jsxFileName$9,
			lineNumber: 275,
			columnNumber: 11
		}, void 0),
		accentColor: "from-orange-500/20 via-amber-600/10 to-orange-600/5 border-orange-500/40 text-orange-400",
		badge: "מגרש ראשי",
		recommendedBranch: "harash",
		initialPrompt: "אני מתכנן להגיע למגרש הראשי לאיסוף שקי מלט, טיט לריצוף או בלות חול.",
		popularItems: CLIENT_CATALOG.filter((i) => i.department === "masonry")
	},
	{
		id: "tools",
		title: "כלי עבודה ופרזול",
		subtitle: "רולרים מקצועיים 9 אינץ׳, סרטי הדבקה מסקנטייפ שריון, שפכטלים וכלי צביעה",
		icon: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Wrench, { className: "size-7 sm:size-8" }, void 0, false, {
			fileName: _jsxFileName$9,
			lineNumber: 287,
			columnNumber: 11
		}, void 0),
		accentColor: "from-purple-500/20 via-violet-500/10 to-purple-600/5 border-purple-500/40 text-purple-400",
		badge: "ציוד נלווה",
		recommendedBranch: "talmid",
		initialPrompt: "אני מחפש רולר פרו, סרטי מסקנטייפ וציוד משלים לצביעה ועבודות גמר.",
		popularItems: CLIENT_CATALOG.filter((i) => i.department === "tools")
	}
];
function buildSlipFromQueueItem(item) {
	const isReady = item.status === "מוכנה לאיסוף";
	return {
		id: item.orderNumber,
		type: isReady ? "ready" : "question",
		representative: "דלפק ח. סבן הוד השרון",
		branchName: item.branchName || "סניף החרש 10 (מחסן 4 - מגרש ראשי)",
		message: isReady ? `הזמנתך (${item.orderNumber}) מוכנה לאיסוף בדלפק!` : `הזמנה ${item.orderNumber} נמצאת כעת בסטטוס: ${item.status}`,
		timestamp: "עכשיו",
		orderNumber: item.orderNumber,
		customerName: "לקוח דלפק",
		items: [{
			name: item.productName,
			quantity: `${item.quantity} ${item.unitLabel}`
		}],
		pickupInstructions: isReady ? `גש לדלפק בסניף עם קוד ${item.orderNumber}${item.depositLabel && item.depositLabel !== "ללא פיקדון" ? ` · ${item.depositLabel}` : ""}.` : `סטטוס נוכחי: ${item.status}. התראה תופיע כשהליקוט יסתיים.`
	};
}
function playCounterNotificationChime() {
	if (typeof window === "undefined") return;
	try {
		const AudioContextClass = window.AudioContext || window.webkitAudioContext;
		if (!AudioContextClass) return;
		const ctx = new AudioContextClass();
		if (ctx.state === "suspended") ctx.resume();
		const now = ctx.currentTime;
		[
			{
				freq: 659.25,
				time: 0,
				duration: .8,
				gain: .35
			},
			{
				freq: 830.61,
				time: .1,
				duration: .9,
				gain: .38
			},
			{
				freq: 987.77,
				time: .22,
				duration: 1.1,
				gain: .42
			},
			{
				freq: 1318.51,
				time: .35,
				duration: 1.6,
				gain: .3
			}
		].forEach(({ freq, time, duration, gain }) => {
			const osc = ctx.createOscillator();
			const gainNode = ctx.createGain();
			osc.type = "sine";
			osc.frequency.setValueAtTime(freq, now + time);
			gainNode.gain.setValueAtTime(0, now + time);
			gainNode.gain.linearRampToValueAtTime(gain, now + time + .015);
			gainNode.gain.exponentialRampToValueAtTime(1e-4, now + time + duration);
			osc.connect(gainNode);
			gainNode.connect(ctx.destination);
			osc.start(now + time);
			osc.stop(now + time + duration);
		});
		if ("vibrate" in navigator) navigator.vibrate([
			100,
			50,
			100
		]);
	} catch {}
}
var ClientAppView = () => {
	const [selectedBranch, setSelectedBranch] = (0, import_react.useState)("harash");
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [activeDepartment, setActiveDepartment] = (0, import_react.useState)(null);
	const [isChatOpen, setIsChatOpen] = (0, import_react.useState)(false);
	const [chatMessages, setChatMessages] = (0, import_react.useState)([]);
	const [chatInput, setChatInput] = (0, import_react.useState)("");
	const [isAiThinking, setIsAiThinking] = (0, import_react.useState)(false);
	const [isPaletteOpen, setIsPaletteOpen] = (0, import_react.useState)(false);
	const [simulatorColor, setSimulatorColor] = (0, import_react.useState)(null);
	const [isLightChatOpen, setIsLightChatOpen] = (0, import_react.useState)(false);
	const [activeNotification, setActiveNotification] = (0, import_react.useState)(null);
	const [isSlipOpen, setIsSlipOpen] = (0, import_react.useState)(false);
	const [activeSlipData, setActiveSlipData] = (0, import_react.useState)(null);
	const [selectedProduct, setSelectedProduct] = (0, import_react.useState)(null);
	const [orderQuantity, setOrderQuantity] = (0, import_react.useState)("1");
	const [customerName, setCustomerName] = (0, import_react.useState)("");
	const [customerPhone, setCustomerPhone] = (0, import_react.useState)("");
	const [estimatedTime, setEstimatedTime] = (0, import_react.useState)("11:15");
	const chatScrollRef = (0, import_react.useRef)(null);
	const branchLabel = selectedBranch === "harash" ? "סניף החרש 10 (מגרש ראשי לחומרים כבדים)" : "סניף התלמיד 6 (אולם גבס וצבע)";
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		let lastReadyId = "";
		const pollQueue = async () => {
			try {
				const res = await fetch("/api/counter-queue?view=customer");
				if (!res.ok) return;
				const data = await res.json();
				if (cancelled || !data.orders?.length) return;
				const readyItem = data.orders.find((o) => o.status === "מוכנה לאיסוף");
				const target = readyItem ?? data.orders[0];
				if (!target) return;
				const slip = buildSlipFromQueueItem(target);
				setActiveSlipData(slip);
				if (readyItem && readyItem.orderNumber !== lastReadyId) {
					lastReadyId = readyItem.orderNumber;
					setActiveNotification(slip);
					playCounterNotificationChime();
				}
			} catch {}
		};
		pollQueue();
		const interval = setInterval(() => void pollQueue(), 5e3);
		return () => {
			cancelled = true;
			clearInterval(interval);
		};
	}, []);
	const filteredItems = (0, import_react.useMemo)(() => {
		let list = CLIENT_CATALOG;
		if (activeDepartment) list = list.filter((i) => i.department === activeDepartment);
		if (searchQuery.trim()) {
			const q = searchQuery.toLowerCase();
			list = list.filter((i) => i.name.toLowerCase().includes(q) || i.category.toLowerCase().includes(q));
		}
		return list;
	}, [activeDepartment, searchQuery]);
	const handleOpenDepartmentChat = (dept) => {
		setIsChatOpen(true);
		if (chatMessages.length === 0) setChatMessages([{
			id: "welcome-1",
			role: "assistant",
			text: `שלום${customerName ? ` ${customerName}` : ""}! כאן נועה מדלפק ח. סבן. בחרת במחלקת ${dept.title}. איך אוכל לסייע לך בחישוב כמויות, בחירת גוון או תיאום איסוף מהיר בסניף?`,
			time: "עכשיו"
		}]);
		setTimeout(() => {
			handleSendChatMessage(dept.initialPrompt);
		}, 400);
	};
	const handleSendChatMessage = (textToSend) => {
		const text = (textToSend || chatInput).trim();
		if (!text) return;
		const userMsg = {
			id: `usr-${Date.now()}`,
			role: "user",
			text,
			time: (/* @__PURE__ */ new Date()).toLocaleTimeString("he-IL", {
				hour: "2-digit",
				minute: "2-digit"
			})
		};
		setChatMessages((prev) => [...prev, userMsg]);
		if (!textToSend) setChatInput("");
		setIsAiThinking(true);
		setTimeout(() => {
			let replyText = "";
			if (text.includes("צבע") || text.includes("גוון") || text.includes("טמבור") || text.includes("נירלט")) replyText = `בשמחה! לגיוון ממוחשב מומלץ סופרקריל מט+ או סופרקריל משי. המארזים הזמינים: דוגמית 1L (עד 8 מ״ר), גלון 5L (כ-35-40 מ״ר), חצי פח 10L (כ-80 מ״ר) ופח 18L לפרויקטים (כ-140-150 מ״ר בשתי שכבות). 

הגוון המבוקש 0524T (אפור בטון עדין) זמין לגיוון מדויק בבסיס P/A עם בחישה יסודית במערבל הדלפק ומדבקת גוון על המכסה.

*נציג הדלפק מ${branchLabel} ייצור איתך קשר מיידית לאחר השליחה לצורך חיוב מדויק ותיאום איסוף.*`;
			else if (text.includes("גבס") || text.includes("לוח")) replyText = `לוחות גבס ירוק עמיד לחות (1.20×2.60 מ', שטח 3.12 מ״ר ללוח) מומלצים מאוד לחדרים רטובים. לחישוב מדויק: על כל 10 מ״ר נדרשים כ-3.5 לוחות, בתוספת קופסת ברגי גבס 25 מ״מ ופרופילי ניצב/מסלול תואמים.

*נציג הדלפק מ${branchLabel} ייצור איתך קשר מיידית לאחר השליחה לצורך חיוב מדויק ותיאום איסוף.*`;
			else if (text.includes("איטום") || text.includes("107") || text.includes("סיקה")) replyText = `לביצוע איטום מקצועי, סיקה טופ 107 (ערכה דו-רכיבית 25 ק״ג) מכסה 12.5 מ״ר בשתי שכבות. חובה ליישם רשת פיברגלס שריון בין השכבות וסיקה לטקס SBR לרולקות חיבור רצפה-קיר.

*נציג הדלפק מ${branchLabel} ייצור איתך קשר מיידית לאחר השליחה לצורך חיוב מדויק ותיאום איסוף.*`;
			else replyText = `הבקשה נקלטה! רשמתי את הפרטים להכנה מוקדמת בדלפק האיסוף.

*נציג הדלפק מ${branchLabel} ייצור איתך קשר מיידית לאחר השליחה לצורך חיוב מדויק ותיאום איסוף.*`;
			const assistantMsg = {
				id: `ast-${Date.now()}`,
				role: "assistant",
				text: replyText,
				time: (/* @__PURE__ */ new Date()).toLocaleTimeString("he-IL", {
					hour: "2-digit",
					minute: "2-digit"
				})
			};
			setChatMessages((prev) => [...prev, assistantMsg]);
			setIsAiThinking(false);
		}, 1e3);
	};
	(0, import_react.useEffect)(() => {
		if (chatScrollRef.current) chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
	}, [chatMessages, isAiThinking]);
	const handleQuickOrderSubmit = (e) => {
		e.preventDefault();
		if (!selectedProduct) return;
		const orderId = `ORD-${Date.now().toString(36).toUpperCase()}`;
		const qty = Number(orderQuantity) || 1;
		const noteText = `איסוף עצמי${estimatedTime ? ` · מועד: ${estimatedTime}` : ""} · ${branchLabel}`;
		dispatchToCounter({
			id: orderId,
			sku: selectedProduct.sku,
			productName: selectedProduct.name,
			quantity: qty,
			unitLabel: selectedProduct.unit,
			branchName: branchLabel,
			note: noteText,
			source: "client_app_pwa",
			...customerName.trim() ? { customerName: customerName.trim() } : {},
			...customerPhone.trim() ? { customerPhone: customerPhone.trim() } : {}
		});
		fetch("/api/sheets-sync", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				action: "append_order",
				order: {
					id: orderId,
					sku: selectedProduct.sku,
					productName: selectedProduct.name,
					quantity: qty,
					unitLabel: selectedProduct.unit,
					branchName: branchLabel,
					warehouse: branchLabel,
					note: noteText,
					source: "אפליקציית לקוח Click & Collect",
					...customerName.trim() ? { clientName: customerName.trim() } : {},
					...customerPhone.trim() ? { clientPhone: customerPhone.trim() } : {}
				}
			})
		}).catch(() => {});
		setActiveSlipData(buildSlipFromQueueItem({
			orderNumber: orderId,
			productName: selectedProduct.name,
			quantity: qty,
			unitLabel: selectedProduct.unit,
			branchName: branchLabel,
			status: "נקלטה"
		}));
		playCounterNotificationChime();
		toast.success("ההזמנה שודרה בהצלחה לדלפק המכירות!", {
			description: `נציג הדלפק מ${branchLabel} ייצור איתך קשר מיידית לאחר השליחה לצורך תיאום איסוף.`,
			duration: 5e3
		});
		setSelectedProduct(null);
	};
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		dir: "rtl",
		className: "min-h-screen bg-[#0B1320] text-slate-100 flex flex-col font-sans select-none antialiased",
		children: [
			activeNotification && /* @__PURE__ */ (void 0)("div", {
				className: "sticky top-0 z-50 animate-in slide-in-from-top-4 duration-300 px-3 py-2 bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 text-slate-950 shadow-2xl border-b border-amber-300/40",
				children: /* @__PURE__ */ (void 0)("div", {
					className: "max-w-4xl mx-auto flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (void 0)("button", {
						type: "button",
						onClick: () => {
							setActiveSlipData(activeNotification);
							setIsSlipOpen(true);
						},
						className: "flex-1 flex items-center gap-3 text-right hover:opacity-95 transition-opacity",
						children: [/* @__PURE__ */ (void 0)("div", {
							className: "size-9 rounded-xl bg-slate-950 text-amber-400 flex items-center justify-center shrink-0 shadow-md",
							children: /* @__PURE__ */ (void 0)(Bell, { className: "size-4 animate-bounce" }, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 653,
								columnNumber: 17
							}, void 0)
						}, void 0, false, {
							fileName: _jsxFileName$9,
							lineNumber: 652,
							columnNumber: 15
						}, void 0), /* @__PURE__ */ (void 0)("div", {
							className: "leading-tight",
							children: [/* @__PURE__ */ (void 0)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (void 0)("span", {
									className: "text-[10px] font-black uppercase tracking-wider bg-slate-950 text-amber-300 px-1.5 py-0.5 rounded",
									children: "הודעת שירות מהדלפק"
								}, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 657,
									columnNumber: 19
								}, void 0), /* @__PURE__ */ (void 0)("span", {
									className: "text-[11px] font-bold opacity-80",
									children: activeNotification.timestamp
								}, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 660,
									columnNumber: 19
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 656,
								columnNumber: 17
							}, void 0), /* @__PURE__ */ (void 0)("p", {
								className: "text-xs sm:text-sm font-black text-slate-950 mt-0.5 line-clamp-1",
								children: activeNotification.message
							}, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 664,
								columnNumber: 17
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$9,
							lineNumber: 655,
							columnNumber: 15
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$9,
						lineNumber: 644,
						columnNumber: 13
					}, void 0), /* @__PURE__ */ (void 0)("div", {
						className: "flex items-center gap-1.5 shrink-0",
						children: [/* @__PURE__ */ (void 0)(Button, {
							size: "sm",
							onClick: () => {
								setActiveSlipData(activeNotification);
								setIsSlipOpen(true);
							},
							className: "h-8 px-3 text-xs font-black bg-slate-950 hover:bg-slate-900 text-amber-400 rounded-xl",
							children: "פתח פתקית איסוף"
						}, void 0, false, {
							fileName: _jsxFileName$9,
							lineNumber: 671,
							columnNumber: 15
						}, void 0), /* @__PURE__ */ (void 0)("button", {
							type: "button",
							onClick: () => setActiveNotification(null),
							className: "size-7 rounded-lg flex items-center justify-center text-slate-950/70 hover:text-slate-950",
							"aria-label": "סגור התראה",
							children: /* @__PURE__ */ (void 0)(X, { className: "size-4" }, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 687,
								columnNumber: 17
							}, void 0)
						}, void 0, false, {
							fileName: _jsxFileName$9,
							lineNumber: 681,
							columnNumber: 15
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$9,
						lineNumber: 670,
						columnNumber: 13
					}, void 0)]
				}, void 0, true, {
					fileName: _jsxFileName$9,
					lineNumber: 643,
					columnNumber: 11
				}, void 0)
			}, void 0, false, {
				fileName: _jsxFileName$9,
				lineNumber: 642,
				columnNumber: 9
			}, void 0),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("header", {
				className: "sticky top-0 z-40 bg-[#0B1320]/95 backdrop-blur-md border-b border-white/10 px-4 py-3",
				children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "max-w-5xl mx-auto flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "size-11 rounded-2xl bg-gradient-to-br from-amber-500 via-amber-600 to-amber-700 text-slate-950 font-black text-lg flex items-center justify-center shadow-lg border border-amber-400/40 shrink-0",
							children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "ח.ס" }, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 700,
								columnNumber: 15
							}, void 0)
						}, void 0, false, {
							fileName: _jsxFileName$9,
							lineNumber: 699,
							columnNumber: 13
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h1", {
							className: "text-base sm:text-lg font-black tracking-tight text-white leading-tight",
							children: "ח. סבן חומרי בניין (1994) בע״מ"
						}, void 0, false, {
							fileName: _jsxFileName$9,
							lineNumber: 703,
							columnNumber: 15
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
							className: "text-xs text-amber-400/90 font-medium",
							children: "איסוף עצמי מהיר Click & Collect • הוד השרון"
						}, void 0, false, {
							fileName: _jsxFileName$9,
							lineNumber: 706,
							columnNumber: 15
						}, void 0)] }, void 0, true, {
							fileName: _jsxFileName$9,
							lineNumber: 702,
							columnNumber: 13
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$9,
						lineNumber: 698,
						columnNumber: 11
					}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "hidden sm:flex bg-slate-900/90 p-1 rounded-xl border border-white/10 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
									type: "button",
									onClick: () => setSelectedBranch("harash"),
									className: `px-2.5 py-1 rounded-lg font-bold transition-all ${selectedBranch === "harash" ? "bg-amber-500 text-slate-950 shadow-sm" : "text-slate-400 hover:text-white"}`,
									children: "סניף החרש 10 (מגרש)"
								}, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 715,
									columnNumber: 15
								}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
									type: "button",
									onClick: () => setSelectedBranch("talmid"),
									className: `px-2.5 py-1 rounded-lg font-bold transition-all ${selectedBranch === "talmid" ? "bg-amber-500 text-slate-950 shadow-sm" : "text-slate-400 hover:text-white"}`,
									children: "סניף התלמיד 6 (גבס וצבע)"
								}, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 726,
									columnNumber: 15
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 714,
								columnNumber: 13
							}, void 0),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Button, {
								size: "sm",
								variant: "outline",
								onClick: () => setIsLightChatOpen(true),
								className: "h-9 px-3 font-bold text-xs gap-1.5 border-amber-400/40 text-amber-300 hover:bg-amber-400/10 rounded-xl shadow-xs",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Navigation, { className: "size-3.5 text-amber-400" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 746,
									columnNumber: 15
								}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "צ׳אט בהיר (GPS)" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 747,
									columnNumber: 15
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 740,
								columnNumber: 13
							}, void 0),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Button, {
								size: "sm",
								onClick: () => {
									setIsChatOpen(true);
									if (chatMessages.length === 0) setChatMessages([{
										id: "welcome-main",
										role: "assistant",
										text: `שלום${customerName ? ` ${customerName}` : ""}! כאן נועה מדלפק ח. סבן. אני עומדת לשירותך לחישוב כמויות, תיאום גיוון צבע או סגירת הזמנת איסוף מהיר בסניפי הוד השרון.`,
										time: "עכשיו"
									}]);
								},
								className: "h-9 px-3.5 font-black text-xs gap-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 rounded-xl shadow-md",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(MessageCircle, { className: "size-4" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 768,
									columnNumber: 15
								}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "צ׳אט עם נועה" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 769,
									columnNumber: 15
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 751,
								columnNumber: 13
							}, void 0)
						]
					}, void 0, true, {
						fileName: _jsxFileName$9,
						lineNumber: 713,
						columnNumber: 11
					}, void 0)]
				}, void 0, true, {
					fileName: _jsxFileName$9,
					lineNumber: 696,
					columnNumber: 9
				}, void 0)
			}, void 0, false, {
				fileName: _jsxFileName$9,
				lineNumber: 695,
				columnNumber: 7
			}, void 0),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("section", {
				className: "px-4 pt-4 pb-2 max-w-5xl mx-auto w-full",
				children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-[#121c2e] p-5 sm:p-6 border border-white/10 shadow-xl relative overflow-hidden",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { className: "absolute top-0 right-0 size-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" }, void 0, false, {
						fileName: _jsxFileName$9,
						lineNumber: 779,
						columnNumber: 11
					}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "space-y-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
										className: "text-[11px] font-black uppercase text-amber-400 bg-amber-400/15 px-2 py-0.5 rounded-md",
										children: ["סניף איסוף נוכחי: ", selectedBranch === "harash" ? "סניף החרש 10" : "סניף התלמיד 6"]
									}, void 0, true, {
										fileName: _jsxFileName$9,
										lineNumber: 784,
										columnNumber: 17
									}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
										className: "text-[11px] text-emerald-400 font-bold flex items-center gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { className: "size-1.5 rounded-full bg-emerald-400 animate-pulse" }, void 0, false, {
											fileName: _jsxFileName$9,
											lineNumber: 788,
											columnNumber: 19
										}, void 0), "דלפק פתוח לליקוט"]
									}, void 0, true, {
										fileName: _jsxFileName$9,
										lineNumber: 787,
										columnNumber: 17
									}, void 0)]
								}, void 0, true, {
									fileName: _jsxFileName$9,
									lineNumber: 783,
									columnNumber: 15
								}, void 0),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h2", {
									className: "text-xl sm:text-2xl font-black text-white",
									children: "בחר מחלקה לתיאום איסוף מהיר או התייעצות עם נועה"
								}, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 792,
									columnNumber: 15
								}, void 0),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
									className: "text-xs sm:text-sm text-slate-300 max-w-xl",
									children: "חישוב כמויות מדויק, גיוון צבע ממוחשב והכנת המוצרים בדלפק לפני הגעתך למגרש."
								}, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 795,
									columnNumber: 15
								}, void 0)
							]
						}, void 0, true, {
							fileName: _jsxFileName$9,
							lineNumber: 782,
							columnNumber: 13
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex items-center gap-2 shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Button, {
								variant: "outline",
								size: "sm",
								onClick: () => setIsSlipOpen(true),
								className: "h-10 text-xs font-bold gap-1.5 border-white/20 hover:border-amber-400 text-slate-200 hover:text-white rounded-xl",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(QrCode, { className: "size-4 text-amber-400" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 808,
									columnNumber: 17
								}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "פתקית איסוף דיגיטלית" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 809,
									columnNumber: 17
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 802,
								columnNumber: 15
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Button, {
								size: "sm",
								onClick: () => setIsPaletteOpen(true),
								className: "h-10 text-xs font-bold gap-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-400/30 rounded-xl",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Palette, { className: "size-4" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 817,
									columnNumber: 17
								}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "מניפת גוונים" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 818,
									columnNumber: 17
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 812,
								columnNumber: 15
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$9,
							lineNumber: 801,
							columnNumber: 13
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$9,
						lineNumber: 781,
						columnNumber: 11
					}, void 0)]
				}, void 0, true, {
					fileName: _jsxFileName$9,
					lineNumber: 777,
					columnNumber: 9
				}, void 0)
			}, void 0, false, {
				fileName: _jsxFileName$9,
				lineNumber: 776,
				columnNumber: 7
			}, void 0),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("section", {
				className: "px-4 py-3 max-w-5xl mx-auto w-full",
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex items-center justify-between mb-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h3", {
						className: "text-sm font-black text-white flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Layers, { className: "size-4 text-amber-400" }, void 0, false, {
							fileName: _jsxFileName$9,
							lineNumber: 829,
							columnNumber: 13
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "מחלקות החברה המובילות:" }, void 0, false, {
							fileName: _jsxFileName$9,
							lineNumber: 830,
							columnNumber: 13
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$9,
						lineNumber: 828,
						columnNumber: 11
					}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
						className: "text-xs text-slate-400",
						children: "לחץ לשיחה וליקוט ממוקד"
					}, void 0, false, {
						fileName: _jsxFileName$9,
						lineNumber: 832,
						columnNumber: 11
					}, void 0)]
				}, void 0, true, {
					fileName: _jsxFileName$9,
					lineNumber: 827,
					columnNumber: 9
				}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3",
					children: DEPARTMENTS.map((dept) => {
						const isCurrentActive = activeDepartment === dept.id;
						return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: `relative rounded-3xl p-4 sm:p-5 border-2 transition-all flex flex-col justify-between bg-gradient-to-br ${dept.accentColor} ${isCurrentActive ? "ring-2 ring-amber-400 shadow-2xl scale-[1.01]" : "hover:border-white/30 bg-slate-900/60 shadow-lg"}`,
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
									className: "flex items-start justify-between gap-2 mb-3",
									children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
										className: "p-3 rounded-2xl bg-slate-950/80 border border-white/10 text-amber-400 shadow-inner",
										children: dept.icon
									}, void 0, false, {
										fileName: _jsxFileName$9,
										lineNumber: 849,
										columnNumber: 21
									}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
										className: "text-[10px] font-black px-2 py-0.5 rounded-full bg-slate-950/80 text-amber-300 border border-white/10 font-mono",
										children: dept.badge
									}, void 0, false, {
										fileName: _jsxFileName$9,
										lineNumber: 852,
										columnNumber: 21
									}, void 0)]
								}, void 0, true, {
									fileName: _jsxFileName$9,
									lineNumber: 848,
									columnNumber: 19
								}, void 0),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h4", {
									className: "text-lg font-black text-white tracking-tight",
									children: dept.title
								}, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 857,
									columnNumber: 19
								}, void 0),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
									className: "text-xs text-slate-300 mt-1 leading-relaxed line-clamp-2",
									children: dept.subtitle
								}, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 858,
									columnNumber: 19
								}, void 0)
							] }, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 847,
								columnNumber: 17
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "mt-4 pt-3 border-t border-white/10 flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Button, {
									type: "button",
									size: "sm",
									onClick: () => handleOpenDepartmentChat(dept),
									className: "flex-1 h-9 rounded-xl font-black text-xs gap-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-md",
									children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(MessageCircle, { className: "size-3.5" }, void 0, false, {
										fileName: _jsxFileName$9,
										lineNumber: 870,
										columnNumber: 21
									}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "התייעץ עם נועה" }, void 0, false, {
										fileName: _jsxFileName$9,
										lineNumber: 871,
										columnNumber: 21
									}, void 0)]
								}, void 0, true, {
									fileName: _jsxFileName$9,
									lineNumber: 864,
									columnNumber: 19
								}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Button, {
									type: "button",
									variant: "outline",
									size: "sm",
									onClick: () => setActiveDepartment(isCurrentActive ? null : dept.id),
									className: "h-9 px-3 rounded-xl text-xs font-bold border-white/20 text-slate-200 hover:bg-white/10",
									children: isCurrentActive ? "הצג הכל" : "מוצרים"
								}, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 874,
									columnNumber: 19
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 863,
								columnNumber: 17
							}, void 0)]
						}, dept.id, true, {
							fileName: _jsxFileName$9,
							lineNumber: 839,
							columnNumber: 15
						}, void 0);
					})
				}, void 0, false, {
					fileName: _jsxFileName$9,
					lineNumber: 835,
					columnNumber: 9
				}, void 0)]
			}, void 0, true, {
				fileName: _jsxFileName$9,
				lineNumber: 826,
				columnNumber: 7
			}, void 0),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("section", {
				className: "px-4 py-3 max-w-5xl mx-auto w-full flex-1",
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h3", {
							className: "text-sm font-black text-white flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Package, { className: "size-4 text-amber-400" }, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 895,
								columnNumber: 15
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "פריטים נבחרים לאיסוף עצמי בדלפק:" }, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 896,
								columnNumber: 15
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$9,
							lineNumber: 894,
							columnNumber: 13
						}, void 0), activeDepartment && /* @__PURE__ */ (void 0)("button", {
							type: "button",
							onClick: () => setActiveDepartment(null),
							className: "text-[11px] text-amber-400 hover:underline",
							children: "(נקה סינון מחלקה)"
						}, void 0, false, {
							fileName: _jsxFileName$9,
							lineNumber: 899,
							columnNumber: 15
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$9,
						lineNumber: 893,
						columnNumber: 11
					}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "relative w-full sm:w-64",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Search, { className: "size-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" }, void 0, false, {
							fileName: _jsxFileName$9,
							lineNumber: 911,
							columnNumber: 13
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
							type: "text",
							value: searchQuery,
							onChange: (e) => setSearchQuery(e.target.value),
							placeholder: "חיפוש מהיר של מוצר או מק״ט...",
							className: "w-full h-8 pr-8 pl-3 rounded-xl bg-slate-900 border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
						}, void 0, false, {
							fileName: _jsxFileName$9,
							lineNumber: 912,
							columnNumber: 13
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$9,
						lineNumber: 910,
						columnNumber: 11
					}, void 0)]
				}, void 0, true, {
					fileName: _jsxFileName$9,
					lineNumber: 892,
					columnNumber: 9
				}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5",
					children: filteredItems.map((item) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "rounded-2xl border border-white/10 bg-slate-900/80 p-3.5 flex flex-col justify-between hover:border-amber-500/40 transition-all shadow-md group",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "flex items-center justify-between text-[11px] text-slate-400 mb-1",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
									className: "font-mono text-amber-400",
									children: ["מק״ט ", item.sku]
								}, void 0, true, {
									fileName: _jsxFileName$9,
									lineNumber: 931,
									columnNumber: 19
								}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
									className: "text-[10px]",
									children: item.category
								}, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 932,
									columnNumber: 19
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 930,
								columnNumber: 17
							}, void 0),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h5", {
								className: "font-bold text-sm text-white group-hover:text-amber-300 transition-colors leading-snug",
								children: item.name
							}, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 934,
								columnNumber: 17
							}, void 0),
							item.volumeOrSpec && /* @__PURE__ */ (void 0)("p", {
								className: "text-[11px] text-slate-300 mt-1",
								children: item.volumeOrSpec
							}, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 938,
								columnNumber: 19
							}, void 0),
							item.coverageNote && /* @__PURE__ */ (void 0)("p", {
								className: "text-[10px] text-slate-400 mt-0.5 line-clamp-1",
								children: ["💡 ", item.coverageNote]
							}, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 941,
								columnNumber: 19
							}, void 0),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "mt-2.5 p-2 rounded-xl bg-slate-950/70 border border-white/5 text-[10px] text-slate-300 leading-snug flex items-start gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Info, { className: "size-3 text-amber-400 shrink-0 mt-0.5" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 948,
									columnNumber: 19
								}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: [
									"נציג הדלפק מ",
									branchLabel,
									" ייצור איתך קשר מיידית לאחר השליחה לצורך חיוב מדויק ותיאום איסוף."
								] }, void 0, true, {
									fileName: _jsxFileName$9,
									lineNumber: 949,
									columnNumber: 19
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 947,
								columnNumber: 17
							}, void 0)
						] }, void 0, true, {
							fileName: _jsxFileName$9,
							lineNumber: 929,
							columnNumber: 15
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "mt-3 pt-2.5 border-t border-white/10 flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Button, {
								size: "sm",
								onClick: () => setSelectedProduct(item),
								className: "flex-1 h-8 rounded-xl text-xs font-black bg-amber-500 hover:bg-amber-600 text-slate-950",
								children: "הזמן לאיסוף בדלפק"
							}, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 957,
								columnNumber: 17
							}, void 0), item.department === "paint" && /* @__PURE__ */ (void 0)(Button, {
								size: "sm",
								variant: "outline",
								onClick: () => {
									const sampleColor = findColorByCode("0524T");
									if (sampleColor) setSimulatorColor(sampleColor);
								},
								className: "h-8 px-2.5 rounded-xl text-xs font-bold border-white/20 text-slate-200",
								title: "הדמיית קיר בצבע",
								children: /* @__PURE__ */ (void 0)(Camera, { className: "size-3.5 text-amber-400" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 976,
									columnNumber: 21
								}, void 0)
							}, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 966,
								columnNumber: 19
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$9,
							lineNumber: 956,
							columnNumber: 15
						}, void 0)]
					}, item.sku, true, {
						fileName: _jsxFileName$9,
						lineNumber: 925,
						columnNumber: 13
					}, void 0))
				}, void 0, false, {
					fileName: _jsxFileName$9,
					lineNumber: 923,
					columnNumber: 9
				}, void 0)]
			}, void 0, true, {
				fileName: _jsxFileName$9,
				lineNumber: 891,
				columnNumber: 7
			}, void 0),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("footer", {
				className: "mt-auto border-t border-white/10 bg-[#070D17] px-4 py-4 text-xs text-slate-400 text-center space-y-1",
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
					className: "font-bold text-slate-300",
					children: "ח. סבן חומרי בניין (1994) בע״מ • ח.פ 512001678"
				}, void 0, false, {
					fileName: _jsxFileName$9,
					lineNumber: 987,
					columnNumber: 9
				}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
					className: "text-[11px] text-slate-500",
					children: "סניף החרש 10 (מחסן 4 - ראשי) • סניף התלמיד 6 (מחסן 1 - אולם גבס וצבע) • הוד השרון"
				}, void 0, false, {
					fileName: _jsxFileName$9,
					lineNumber: 988,
					columnNumber: 9
				}, void 0)]
			}, void 0, true, {
				fileName: _jsxFileName$9,
				lineNumber: 986,
				columnNumber: 7
			}, void 0),
			isChatOpen && /* @__PURE__ */ (void 0)("div", {
				className: "fixed inset-0 z-50 flex flex-col bg-[#0B1320] text-slate-100 animate-in fade-in duration-200",
				children: [
					/* @__PURE__ */ (void 0)("div", {
						className: "flex items-center justify-between px-4 py-3 border-b border-white/10 bg-[#070D17]",
						children: [/* @__PURE__ */ (void 0)("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ (void 0)(NoaAvatar, {
								size: 42,
								showOnlineStatus: true
							}, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 1001,
								columnNumber: 15
							}, void 0), /* @__PURE__ */ (void 0)("div", { children: [/* @__PURE__ */ (void 0)("h3", {
								className: "font-black text-sm sm:text-base text-white flex items-center gap-1.5",
								children: [/* @__PURE__ */ (void 0)("span", { children: "נועה • נציגת דלפק ושירות" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 1004,
									columnNumber: 19
								}, void 0), /* @__PURE__ */ (void 0)("span", {
									className: "text-amber-400",
									children: "★"
								}, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 1005,
									columnNumber: 19
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 1003,
								columnNumber: 17
							}, void 0), /* @__PURE__ */ (void 0)("p", {
								className: "text-[11px] text-emerald-400 font-semibold flex items-center gap-1",
								children: [
									/* @__PURE__ */ (void 0)("span", { className: "size-1.5 rounded-full bg-emerald-400 animate-pulse" }, void 0, false, {
										fileName: _jsxFileName$9,
										lineNumber: 1008,
										columnNumber: 19
									}, void 0),
									"מחוברת לדלפק • ",
									branchLabel
								]
							}, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 1007,
								columnNumber: 17
							}, void 0)] }, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 1002,
								columnNumber: 15
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$9,
							lineNumber: 1e3,
							columnNumber: 13
						}, void 0), /* @__PURE__ */ (void 0)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (void 0)(Button, {
								variant: "outline",
								size: "sm",
								onClick: () => setIsPaletteOpen(true),
								className: "h-8 text-xs font-bold gap-1 border-white/20 text-amber-300 hover:bg-white/10",
								children: [/* @__PURE__ */ (void 0)(Palette, { className: "size-3.5" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 1021,
									columnNumber: 17
								}, void 0), /* @__PURE__ */ (void 0)("span", {
									className: "hidden sm:inline",
									children: "מניפת גוונים"
								}, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 1022,
									columnNumber: 17
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 1015,
								columnNumber: 15
							}, void 0), /* @__PURE__ */ (void 0)("button", {
								type: "button",
								onClick: () => setIsChatOpen(false),
								className: "size-8 rounded-xl flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition-colors",
								"aria-label": "סגור צ'אט",
								children: /* @__PURE__ */ (void 0)(X, { className: "size-5" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 1030,
									columnNumber: 17
								}, void 0)
							}, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 1024,
								columnNumber: 15
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$9,
							lineNumber: 1014,
							columnNumber: 13
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$9,
						lineNumber: 999,
						columnNumber: 11
					}, void 0),
					/* @__PURE__ */ (void 0)("div", {
						className: "bg-amber-500/10 border-b border-amber-500/20 px-4 py-2 text-[11px] text-amber-300 font-medium flex items-center justify-between",
						children: [/* @__PURE__ */ (void 0)("span", {
							className: "flex items-center gap-1.5",
							children: [/* @__PURE__ */ (void 0)(Info, { className: "size-3.5 text-amber-400 shrink-0" }, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 1038,
								columnNumber: 15
							}, void 0), /* @__PURE__ */ (void 0)("span", { children: [
								"נציג הדלפק מ",
								branchLabel,
								" ייצור איתך קשר מיידית לאחר השליחה לצורך חיוב מדויק ותיאום איסוף."
							] }, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 1039,
								columnNumber: 15
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$9,
							lineNumber: 1037,
							columnNumber: 13
						}, void 0), /* @__PURE__ */ (void 0)("span", {
							className: "text-[10px] text-slate-400 shrink-0 font-mono",
							children: selectedBranch === "harash" ? "דלפק החרש 10" : "דלפק התלמיד 6"
						}, void 0, false, {
							fileName: _jsxFileName$9,
							lineNumber: 1044,
							columnNumber: 13
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$9,
						lineNumber: 1036,
						columnNumber: 11
					}, void 0),
					/* @__PURE__ */ (void 0)("div", {
						ref: chatScrollRef,
						className: "flex-1 overflow-y-auto p-4 space-y-3 max-w-3xl mx-auto w-full",
						children: [chatMessages.map((msg) => {
							const isUser = msg.role === "user";
							return /* @__PURE__ */ (void 0)("div", {
								className: `flex w-full ${isUser ? "justify-start" : "justify-end"}`,
								children: /* @__PURE__ */ (void 0)("div", {
									className: `max-w-[85%] rounded-2xl p-3.5 text-xs sm:text-sm leading-relaxed shadow-md ${isUser ? "bg-amber-500 text-slate-950 font-bold rounded-tr-xs" : "bg-slate-900 text-slate-100 border border-white/10 rounded-tl-xs"}`,
									children: [/* @__PURE__ */ (void 0)("p", {
										className: "whitespace-pre-line m-0",
										children: msg.text
									}, void 0, false, {
										fileName: _jsxFileName$9,
										lineNumber: 1068,
										columnNumber: 21
									}, void 0), /* @__PURE__ */ (void 0)("span", {
										className: `block text-[9px] mt-1 text-left ${isUser ? "text-slate-900/70" : "text-slate-400"}`,
										children: msg.time
									}, void 0, false, {
										fileName: _jsxFileName$9,
										lineNumber: 1069,
										columnNumber: 21
									}, void 0)]
								}, void 0, true, {
									fileName: _jsxFileName$9,
									lineNumber: 1061,
									columnNumber: 19
								}, void 0)
							}, msg.id, false, {
								fileName: _jsxFileName$9,
								lineNumber: 1057,
								columnNumber: 17
							}, void 0);
						}), isAiThinking && /* @__PURE__ */ (void 0)("div", {
							className: "flex justify-end",
							children: /* @__PURE__ */ (void 0)("div", {
								className: "bg-slate-900 text-slate-400 border border-white/10 rounded-2xl rounded-tl-xs px-4 py-2.5 text-xs flex items-center gap-2",
								children: [/* @__PURE__ */ (void 0)("span", { className: "size-2 rounded-full bg-amber-400 animate-ping" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 1084,
									columnNumber: 19
								}, void 0), /* @__PURE__ */ (void 0)("span", { children: "נועה בודקת במערכת הדלפק ומחשבת כמויות..." }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 1085,
									columnNumber: 19
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 1083,
								columnNumber: 17
							}, void 0)
						}, void 0, false, {
							fileName: _jsxFileName$9,
							lineNumber: 1082,
							columnNumber: 15
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$9,
						lineNumber: 1050,
						columnNumber: 11
					}, void 0),
					/* @__PURE__ */ (void 0)("div", {
						className: "p-2 border-t border-white/10 bg-slate-950/80 max-w-3xl mx-auto w-full",
						children: [/* @__PURE__ */ (void 0)("div", {
							className: "flex items-center gap-1.5 overflow-x-auto pb-1.5 scrollbar-none text-xs",
							children: [
								/* @__PURE__ */ (void 0)("button", {
									type: "button",
									onClick: () => handleSendChatMessage("אני רוצה להזמין פח 10L סופרקריל מט בגוון 0524T אפור בטון עדין"),
									className: "px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-amber-300 border border-white/10 shrink-0 font-medium",
									children: "🎨 גיוון 10L אפור בטון (0524T)"
								}, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 1094,
									columnNumber: 15
								}, void 0),
								/* @__PURE__ */ (void 0)("button", {
									type: "button",
									onClick: () => handleSendChatMessage("כמה שקי סיקה 107 צריך לאיטום מרפסת של 25 מ״ר?"),
									className: "px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-white/10 shrink-0",
									children: "🛡️ חישוב סיקה 107 ל-25 מ״ר"
								}, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 1105,
									columnNumber: 15
								}, void 0),
								/* @__PURE__ */ (void 0)("button", {
									type: "button",
									onClick: () => handleSendChatMessage("כמה לוחות גבס ירוק צריך למחיצה באורך 4 מטר?"),
									className: "px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-white/10 shrink-0",
									children: "📐 לוחות גבס למחיצה"
								}, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 1114,
									columnNumber: 15
								}, void 0)
							]
						}, void 0, true, {
							fileName: _jsxFileName$9,
							lineNumber: 1093,
							columnNumber: 13
						}, void 0), /* @__PURE__ */ (void 0)("form", {
							onSubmit: (e) => {
								e.preventDefault();
								handleSendChatMessage();
							},
							className: "flex items-center gap-2 mt-1",
							children: [/* @__PURE__ */ (void 0)("input", {
								type: "text",
								value: chatInput,
								onChange: (e) => setChatInput(e.target.value),
								placeholder: "רשום מוצרים, כמויות מ״ר או שאלת גיוון...",
								className: "flex-1 h-10 px-3.5 rounded-xl bg-slate-900 border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
							}, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 1131,
								columnNumber: 15
							}, void 0), /* @__PURE__ */ (void 0)(Button, {
								type: "submit",
								disabled: !chatInput.trim() || isAiThinking,
								className: "h-10 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs gap-1.5 shadow-md",
								children: [/* @__PURE__ */ (void 0)(Send, { className: "size-3.5" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 1143,
									columnNumber: 17
								}, void 0), /* @__PURE__ */ (void 0)("span", { children: "שלח" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 1144,
									columnNumber: 17
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 1138,
								columnNumber: 15
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$9,
							lineNumber: 1124,
							columnNumber: 13
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$9,
						lineNumber: 1092,
						columnNumber: 11
					}, void 0)
				]
			}, void 0, true, {
				fileName: _jsxFileName$9,
				lineNumber: 997,
				columnNumber: 9
			}, void 0),
			isSlipOpen && /* @__PURE__ */ (void 0)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200",
				children: /* @__PURE__ */ (void 0)("div", {
					className: "relative w-full max-w-lg bg-gradient-to-b from-slate-900 via-slate-900 to-[#0A111E] rounded-3xl border-2 border-amber-500/50 shadow-2xl flex flex-col max-h-[92vh] overflow-hidden text-slate-100",
					children: [/* @__PURE__ */ (void 0)("div", {
						className: "p-4 sm:p-5 bg-[#070D17] border-b border-amber-500/30 flex items-center justify-between",
						children: [/* @__PURE__ */ (void 0)("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ (void 0)("div", {
								className: "size-10 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center font-black text-lg shadow-md",
								children: /* @__PURE__ */ (void 0)(QrCode, { className: "size-6 text-slate-950" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 1160,
									columnNumber: 19
								}, void 0)
							}, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 1159,
								columnNumber: 17
							}, void 0), /* @__PURE__ */ (void 0)("div", { children: [/* @__PURE__ */ (void 0)("span", {
								className: "text-[10px] font-black text-amber-400 uppercase tracking-wider bg-amber-400/10 px-2 py-0.5 rounded",
								children: "ח. סבן חומרי בניין (1994) בע״מ"
							}, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 1163,
								columnNumber: 19
							}, void 0), /* @__PURE__ */ (void 0)("h3", {
								className: "text-base font-black text-white mt-0.5",
								children: "פתקית איסוף עצמי דיגיטלית — Click & Collect"
							}, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 1166,
								columnNumber: 19
							}, void 0)] }, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 1162,
								columnNumber: 17
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$9,
							lineNumber: 1158,
							columnNumber: 15
						}, void 0), /* @__PURE__ */ (void 0)("button", {
							type: "button",
							onClick: () => setIsSlipOpen(false),
							className: "size-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10",
							children: /* @__PURE__ */ (void 0)(X, { className: "size-5" }, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 1176,
								columnNumber: 17
							}, void 0)
						}, void 0, false, {
							fileName: _jsxFileName$9,
							lineNumber: 1171,
							columnNumber: 15
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$9,
						lineNumber: 1157,
						columnNumber: 13
					}, void 0), !activeSlipData ? /* @__PURE__ */ (void 0)("div", {
						className: "p-8 text-center space-y-3",
						children: [
							/* @__PURE__ */ (void 0)(Package, { className: "size-10 text-amber-400 mx-auto" }, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 1182,
								columnNumber: 17
							}, void 0),
							/* @__PURE__ */ (void 0)("p", {
								className: "text-sm font-bold text-white",
								children: "אין פתקית איסוף פעילה כרגע"
							}, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 1183,
								columnNumber: 17
							}, void 0),
							/* @__PURE__ */ (void 0)("p", {
								className: "text-xs text-slate-400",
								children: "בחר מוצר ושדר הזמנה לדלפק כדי לקבל מספר הזמנה ומעקב ליקוט בזמן אמת."
							}, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 1184,
								columnNumber: 17
							}, void 0)
						]
					}, void 0, true, {
						fileName: _jsxFileName$9,
						lineNumber: 1181,
						columnNumber: 15
					}, void 0) : /* @__PURE__ */ (void 0)(import_jsx_dev_runtime.Fragment, { children: [/* @__PURE__ */ (void 0)("div", {
						className: "flex-1 overflow-y-auto p-5 space-y-4",
						children: [
							/* @__PURE__ */ (void 0)("div", {
								className: "rounded-2xl border-2 border-dashed border-amber-500/40 bg-slate-950/90 p-4 text-center space-y-2",
								children: [/* @__PURE__ */ (void 0)("span", {
									className: "text-[11px] text-slate-400 block",
									children: "קוד הזמנה לסריקה בדלפק:"
								}, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 1192,
									columnNumber: 21
								}, void 0), /* @__PURE__ */ (void 0)("span", {
									className: "text-2xl font-black font-mono text-amber-400 tracking-widest block",
									children: activeSlipData.orderNumber
								}, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 1193,
									columnNumber: 21
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 1191,
								columnNumber: 19
							}, void 0),
							/* @__PURE__ */ (void 0)("div", {
								className: "grid grid-cols-2 gap-2 text-xs bg-slate-950/60 p-3 rounded-2xl border border-white/10",
								children: [
									/* @__PURE__ */ (void 0)("div", { children: [/* @__PURE__ */ (void 0)("span", {
										className: "text-slate-400 block text-[10px]",
										children: "מעמד איסוף:"
									}, void 0, false, {
										fileName: _jsxFileName$9,
										lineNumber: 1200,
										columnNumber: 23
									}, void 0), /* @__PURE__ */ (void 0)("strong", {
										className: "text-white font-bold",
										children: activeSlipData.customerName
									}, void 0, false, {
										fileName: _jsxFileName$9,
										lineNumber: 1201,
										columnNumber: 23
									}, void 0)] }, void 0, true, {
										fileName: _jsxFileName$9,
										lineNumber: 1199,
										columnNumber: 21
									}, void 0),
									/* @__PURE__ */ (void 0)("div", { children: [/* @__PURE__ */ (void 0)("span", {
										className: "text-slate-400 block text-[10px]",
										children: "סטטוס נוכחי:"
									}, void 0, false, {
										fileName: _jsxFileName$9,
										lineNumber: 1204,
										columnNumber: 23
									}, void 0), /* @__PURE__ */ (void 0)("span", {
										className: "text-emerald-400 font-bold flex items-center gap-1",
										children: [/* @__PURE__ */ (void 0)(CircleCheck, { className: "size-3" }, void 0, false, {
											fileName: _jsxFileName$9,
											lineNumber: 1206,
											columnNumber: 25
										}, void 0), activeSlipData.type === "ready" ? "מוכנה לאיסוף בדלפק" : "בטיפול דלפק"]
									}, void 0, true, {
										fileName: _jsxFileName$9,
										lineNumber: 1205,
										columnNumber: 23
									}, void 0)] }, void 0, true, {
										fileName: _jsxFileName$9,
										lineNumber: 1203,
										columnNumber: 21
									}, void 0),
									/* @__PURE__ */ (void 0)("div", {
										className: "col-span-2 pt-1 border-t border-white/10",
										children: [/* @__PURE__ */ (void 0)("span", {
											className: "text-slate-400 block text-[10px]",
											children: "סניף יעד לאיסוף:"
										}, void 0, false, {
											fileName: _jsxFileName$9,
											lineNumber: 1211,
											columnNumber: 23
										}, void 0), /* @__PURE__ */ (void 0)("strong", {
											className: "text-amber-300 font-bold",
											children: activeSlipData.branchName
										}, void 0, false, {
											fileName: _jsxFileName$9,
											lineNumber: 1212,
											columnNumber: 23
										}, void 0)]
									}, void 0, true, {
										fileName: _jsxFileName$9,
										lineNumber: 1210,
										columnNumber: 21
									}, void 0)
								]
							}, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 1198,
								columnNumber: 19
							}, void 0),
							/* @__PURE__ */ (void 0)("div", {
								className: "rounded-2xl border border-white/10 bg-slate-950/60 p-3.5 space-y-2 text-xs",
								children: [/* @__PURE__ */ (void 0)("span", {
									className: "font-bold text-white block",
									children: "פריטים לליקוט ומסירה:"
								}, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 1217,
									columnNumber: 21
								}, void 0), /* @__PURE__ */ (void 0)("div", {
									className: "space-y-1.5",
									children: activeSlipData.items.map((it, idx) => /* @__PURE__ */ (void 0)("div", {
										className: "flex items-center justify-between bg-slate-900 p-2 rounded-xl border border-white/5",
										children: [/* @__PURE__ */ (void 0)("span", {
											className: "font-medium text-slate-200",
											children: ["• ", it.name]
										}, void 0, true, {
											fileName: _jsxFileName$9,
											lineNumber: 1224,
											columnNumber: 27
										}, void 0), /* @__PURE__ */ (void 0)("span", {
											className: "font-mono font-bold text-amber-400",
											children: it.quantity
										}, void 0, false, {
											fileName: _jsxFileName$9,
											lineNumber: 1225,
											columnNumber: 27
										}, void 0)]
									}, idx, true, {
										fileName: _jsxFileName$9,
										lineNumber: 1220,
										columnNumber: 25
									}, void 0))
								}, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 1218,
									columnNumber: 21
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 1216,
								columnNumber: 19
							}, void 0),
							/* @__PURE__ */ (void 0)("div", {
								className: "rounded-xl bg-amber-500/10 border border-amber-500/20 p-2.5 text-xs text-amber-300",
								children: [
									/* @__PURE__ */ (void 0)("strong", { children: "הוראות מסירה:" }, void 0, false, {
										fileName: _jsxFileName$9,
										lineNumber: 1232,
										columnNumber: 21
									}, void 0),
									" ",
									activeSlipData.pickupInstructions
								]
							}, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 1231,
								columnNumber: 19
							}, void 0),
							/* @__PURE__ */ (void 0)("div", {
								className: "p-3 rounded-2xl bg-slate-950 border border-white/10 text-xs text-slate-300 text-center leading-relaxed",
								children: [
									"נציג הדלפק מ",
									activeSlipData.branchName,
									" ייצור איתך קשר לתיאום מסירה והסדרת תעודה בעת האיסוף."
								]
							}, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 1235,
								columnNumber: 19
							}, void 0)
						]
					}, void 0, true, {
						fileName: _jsxFileName$9,
						lineNumber: 1190,
						columnNumber: 17
					}, void 0), /* @__PURE__ */ (void 0)("div", {
						className: "p-4 bg-[#070D17] border-t border-white/10 flex flex-col sm:flex-row gap-2",
						children: [/* @__PURE__ */ (void 0)(Button, {
							type: "button",
							className: "flex-1 h-10 rounded-xl font-black text-xs gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white",
							asChild: true,
							children: /* @__PURE__ */ (void 0)("a", {
								href: `https://wa.me/972508860896?text=${encodeURIComponent(`שלום, הגעתי לאיסוף הזמנה ${activeSlipData.orderNumber}.`)}`,
								target: "_blank",
								rel: "noreferrer",
								children: [/* @__PURE__ */ (void 0)(Phone, { className: "size-4" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 1253,
									columnNumber: 23
								}, void 0), /* @__PURE__ */ (void 0)("span", { children: "עדכן דלפק בוואטסאפ" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 1254,
									columnNumber: 23
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 1246,
								columnNumber: 21
							}, void 0)
						}, void 0, false, {
							fileName: _jsxFileName$9,
							lineNumber: 1241,
							columnNumber: 19
						}, void 0), /* @__PURE__ */ (void 0)(Button, {
							type: "button",
							variant: "outline",
							className: "h-10 rounded-xl font-bold text-xs gap-1.5 border-white/20 text-slate-200",
							asChild: true,
							children: /* @__PURE__ */ (void 0)("a", {
								href: selectedBranch === "talmid" ? "https://waze.com/ul?q=התלמיד+6+הוד+השרון" : "https://waze.com/ul?q=החרש+10+הוד+השרון",
								target: "_blank",
								rel: "noreferrer",
								children: [/* @__PURE__ */ (void 0)(Navigation, { className: "size-4 text-sky-400" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 1273,
									columnNumber: 23
								}, void 0), /* @__PURE__ */ (void 0)("span", { children: "ניווט Waze לסניף" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 1274,
									columnNumber: 23
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 1264,
								columnNumber: 21
							}, void 0)
						}, void 0, false, {
							fileName: _jsxFileName$9,
							lineNumber: 1258,
							columnNumber: 19
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$9,
						lineNumber: 1240,
						columnNumber: 17
					}, void 0)] }, void 0, true, {
						fileName: _jsxFileName$9,
						lineNumber: 1189,
						columnNumber: 15
					}, void 0)]
				}, void 0, true, {
					fileName: _jsxFileName$9,
					lineNumber: 1156,
					columnNumber: 11
				}, void 0)
			}, void 0, false, {
				fileName: _jsxFileName$9,
				lineNumber: 1155,
				columnNumber: 9
			}, void 0),
			selectedProduct && /* @__PURE__ */ (void 0)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200",
				children: /* @__PURE__ */ (void 0)("div", {
					className: "relative w-full max-w-md bg-slate-900 rounded-3xl border border-white/15 shadow-2xl p-5 space-y-4",
					children: [/* @__PURE__ */ (void 0)("div", {
						className: "flex items-start justify-between border-b border-white/10 pb-3",
						children: [/* @__PURE__ */ (void 0)("div", { children: [
							/* @__PURE__ */ (void 0)("span", {
								className: "text-[10px] font-mono text-amber-400",
								children: ["מק״ט ", selectedProduct.sku]
							}, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 1292,
								columnNumber: 17
							}, void 0),
							/* @__PURE__ */ (void 0)("h4", {
								className: "font-black text-base text-white mt-0.5",
								children: selectedProduct.name
							}, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 1295,
								columnNumber: 17
							}, void 0),
							/* @__PURE__ */ (void 0)("p", {
								className: "text-xs text-slate-400",
								children: selectedProduct.category
							}, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 1296,
								columnNumber: 17
							}, void 0)
						] }, void 0, true, {
							fileName: _jsxFileName$9,
							lineNumber: 1291,
							columnNumber: 15
						}, void 0), /* @__PURE__ */ (void 0)("button", {
							onClick: () => setSelectedProduct(null),
							className: "size-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-white",
							children: /* @__PURE__ */ (void 0)(X, { className: "size-4" }, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 1302,
								columnNumber: 17
							}, void 0)
						}, void 0, false, {
							fileName: _jsxFileName$9,
							lineNumber: 1298,
							columnNumber: 15
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$9,
						lineNumber: 1290,
						columnNumber: 13
					}, void 0), /* @__PURE__ */ (void 0)("form", {
						onSubmit: handleQuickOrderSubmit,
						className: "space-y-3.5 text-xs",
						children: [
							/* @__PURE__ */ (void 0)("div", { children: [/* @__PURE__ */ (void 0)("label", {
								className: "block font-bold text-white mb-1",
								children: [
									"כמות מבוקשת (",
									selectedProduct.unit,
									"):"
								]
							}, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 1308,
								columnNumber: 17
							}, void 0), /* @__PURE__ */ (void 0)("input", {
								type: "text",
								required: true,
								value: orderQuantity,
								onChange: (e) => setOrderQuantity(e.target.value),
								placeholder: "לדוגמה: 1",
								className: "w-full h-9 rounded-xl bg-slate-950 border border-white/15 px-3 text-white font-mono focus:border-amber-400 focus:outline-none"
							}, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 1311,
								columnNumber: 17
							}, void 0)] }, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 1307,
								columnNumber: 15
							}, void 0),
							/* @__PURE__ */ (void 0)("div", {
								className: "grid grid-cols-2 gap-2",
								children: [/* @__PURE__ */ (void 0)("div", { children: [/* @__PURE__ */ (void 0)("label", {
									className: "block font-bold text-white mb-1",
									children: "שם מלא:"
								}, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 1323,
									columnNumber: 19
								}, void 0), /* @__PURE__ */ (void 0)("input", {
									type: "text",
									required: true,
									value: customerName,
									onChange: (e) => setCustomerName(e.target.value),
									className: "w-full h-9 rounded-xl bg-slate-950 border border-white/15 px-3 text-white focus:border-amber-400 focus:outline-none"
								}, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 1324,
									columnNumber: 19
								}, void 0)] }, void 0, true, {
									fileName: _jsxFileName$9,
									lineNumber: 1322,
									columnNumber: 17
								}, void 0), /* @__PURE__ */ (void 0)("div", { children: [/* @__PURE__ */ (void 0)("label", {
									className: "block font-bold text-white mb-1",
									children: "טלפון נייד:"
								}, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 1333,
									columnNumber: 19
								}, void 0), /* @__PURE__ */ (void 0)("input", {
									type: "tel",
									required: true,
									value: customerPhone,
									onChange: (e) => setCustomerPhone(e.target.value),
									className: "w-full h-9 rounded-xl bg-slate-950 border border-white/15 px-3 text-white font-mono focus:border-amber-400 focus:outline-none"
								}, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 1334,
									columnNumber: 19
								}, void 0)] }, void 0, true, {
									fileName: _jsxFileName$9,
									lineNumber: 1332,
									columnNumber: 17
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 1321,
								columnNumber: 15
							}, void 0),
							/* @__PURE__ */ (void 0)("div", { children: [/* @__PURE__ */ (void 0)("label", {
								className: "block font-bold text-white mb-1",
								children: "שעת איסוף משוערת:"
							}, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 1345,
								columnNumber: 17
							}, void 0), /* @__PURE__ */ (void 0)("input", {
								type: "text",
								value: estimatedTime,
								onChange: (e) => setEstimatedTime(e.target.value),
								placeholder: "11:15",
								className: "w-full h-9 rounded-xl bg-slate-950 border border-white/15 px-3 text-white font-mono focus:border-amber-400 focus:outline-none"
							}, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 1346,
								columnNumber: 17
							}, void 0)] }, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 1344,
								columnNumber: 15
							}, void 0),
							/* @__PURE__ */ (void 0)("div", {
								className: "p-3 rounded-2xl bg-slate-950 border border-amber-500/30 text-[11px] text-amber-300 leading-relaxed",
								children: [
									"📢 ",
									/* @__PURE__ */ (void 0)("strong", { children: "מדיניות הדלפק:" }, void 0, false, {
										fileName: _jsxFileName$9,
										lineNumber: 1357,
										columnNumber: 20
									}, void 0),
									" נציג הדלפק מ",
									branchLabel,
									" ייצור איתך קשר מיידית לאחר השליחה לצורך חיוב מדויק ותיאום איסוף."
								]
							}, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 1356,
								columnNumber: 15
							}, void 0),
							/* @__PURE__ */ (void 0)("div", {
								className: "pt-2 flex gap-2",
								children: [/* @__PURE__ */ (void 0)(Button, {
									type: "submit",
									className: "flex-1 h-10 rounded-xl font-black text-xs bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-md",
									children: "שדר הזמנה לדלפק 🚀"
								}, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 1362,
									columnNumber: 17
								}, void 0), /* @__PURE__ */ (void 0)(Button, {
									type: "button",
									variant: "outline",
									onClick: () => setSelectedProduct(null),
									className: "h-10 px-4 rounded-xl text-xs font-bold border-white/15 text-slate-300",
									children: "ביטול"
								}, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 1368,
									columnNumber: 17
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 1361,
								columnNumber: 15
							}, void 0)
						]
					}, void 0, true, {
						fileName: _jsxFileName$9,
						lineNumber: 1306,
						columnNumber: 13
					}, void 0)]
				}, void 0, true, {
					fileName: _jsxFileName$9,
					lineNumber: 1289,
					columnNumber: 11
				}, void 0)
			}, void 0, false, {
				fileName: _jsxFileName$9,
				lineNumber: 1288,
				columnNumber: 9
			}, void 0),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ColorPaletteDrawer, {
				open: isPaletteOpen,
				onClose: () => setIsPaletteOpen(false),
				onSelectColor: (shade) => {
					setIsPaletteOpen(false);
					setSimulatorColor(shade);
					handleSendChatMessage(`בחרתי את הגוון ${shade.name} (${shade.code}) מבית ${shade.brand}.`);
				}
			}, void 0, false, {
				fileName: _jsxFileName$9,
				lineNumber: 1383,
				columnNumber: 7
			}, void 0),
			simulatorColor && /* @__PURE__ */ (void 0)(RoomWallSimulatorModal, {
				color: simulatorColor,
				open: Boolean(simulatorColor),
				onClose: () => setSimulatorColor(null)
			}, void 0, false, {
				fileName: _jsxFileName$9,
				lineNumber: 1397,
				columnNumber: 9
			}, void 0),
			isLightChatOpen && /* @__PURE__ */ (void 0)("div", {
				className: "fixed inset-0 z-50 animate-in fade-in duration-200",
				children: /* @__PURE__ */ (void 0)(LightChatAssistant, {
					initialBranch: selectedBranch,
					onClose: () => setIsLightChatOpen(false)
				}, void 0, false, {
					fileName: _jsxFileName$9,
					lineNumber: 1407,
					columnNumber: 11
				}, void 0)
			}, void 0, false, {
				fileName: _jsxFileName$9,
				lineNumber: 1406,
				columnNumber: 9
			}, void 0)
		]
	}, void 0, true, {
		fileName: _jsxFileName$9,
		lineNumber: 636,
		columnNumber: 5
	}, void 0);
};
var _jsxFileName$8 = "/app/applet/src/components/brand/SabanLogo.tsx";
var SabanLogo = ({ className = "", size = "md", showTagline = true }) => {
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		className: `flex items-center gap-3.5 select-none ${className}`,
		children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: `relative flex items-center justify-center rounded-2xl bg-gradient-to-br from-[#F97316] via-[#EA580C] to-[#C2410C] text-[#0B1320] font-black shadow-lg border border-[#F97316]/50 shrink-0 ${{
				sm: "size-9 text-base",
				md: "size-11 text-xl",
				lg: "size-14 text-2xl",
				xl: "size-16 text-3xl"
			}[size]}`,
			children: [
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { className: "absolute inset-0 rounded-2xl bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:6px_6px] opacity-25 pointer-events-none" }, void 0, false, {
					fileName: _jsxFileName$8,
					lineNumber: 35,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
					className: "relative z-10 tracking-tighter drop-shadow-xs font-black",
					children: "ח.ס"
				}, void 0, false, {
					fileName: _jsxFileName$8,
					lineNumber: 36,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
					className: "absolute -bottom-1 -right-1 text-[8px] font-mono font-bold bg-[#0B1320] text-[#F97316] px-1 rounded-sm border border-[#F97316]/40",
					children: "94"
				}, void 0, false, {
					fileName: _jsxFileName$8,
					lineNumber: 38,
					columnNumber: 9
				}, void 0)
			]
		}, void 0, true, {
			fileName: _jsxFileName$8,
			lineNumber: 31,
			columnNumber: 7
		}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: "flex flex-col",
			children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h1", {
					className: `font-black tracking-tight text-white leading-none ${{
						sm: "text-sm",
						md: "text-base sm:text-lg",
						lg: "text-lg sm:text-xl",
						xl: "text-xl sm:text-2xl"
					}[size]}`,
					children: "ח. סבן חומרי בניין (1994) בע״מ"
				}, void 0, false, {
					fileName: _jsxFileName$8,
					lineNumber: 45,
					columnNumber: 11
				}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
					className: "hidden sm:inline-flex items-center gap-1 rounded-md bg-[#F97316]/15 border border-[#F97316]/40 px-2 py-0.5 text-[10px] font-black text-[#F97316]",
					children: "PRO KIOSK 4K"
				}, void 0, false, {
					fileName: _jsxFileName$8,
					lineNumber: 48,
					columnNumber: 11
				}, void 0)]
			}, void 0, true, {
				fileName: _jsxFileName$8,
				lineNumber: 44,
				columnNumber: 9
			}, void 0), showTagline && /* @__PURE__ */ (void 0)("p", {
				className: "text-xs text-slate-300 font-medium mt-1 leading-snug",
				children: "הוד השרון • סניף החרש 10 (מגרש ראשי) | סניף התלמיד 6 (גבס וצבע)"
			}, void 0, false, {
				fileName: _jsxFileName$8,
				lineNumber: 54,
				columnNumber: 11
			}, void 0)]
		}, void 0, true, {
			fileName: _jsxFileName$8,
			lineNumber: 43,
			columnNumber: 7
		}, void 0)]
	}, void 0, true, {
		fileName: _jsxFileName$8,
		lineNumber: 29,
		columnNumber: 5
	}, void 0);
};
var _jsxFileName$7 = "/app/applet/src/components/counter/CustomerCounterScreen.tsx";
var STEPS = [
	"נקלטה",
	"בליקוט",
	"מוכנה לאיסוף"
];
function CustomerCounterScreen() {
	const [orders, setOrders] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		const loadQueue = async () => {
			try {
				const res = await fetch("/api/counter-queue?view=customer");
				if (!res.ok) return;
				const data = await res.json();
				if (!cancelled && Array.isArray(data.orders)) setOrders(data.orders);
			} catch {} finally {
				if (!cancelled) setLoading(false);
			}
		};
		loadQueue();
		const timer = setInterval(() => void loadQueue(), 3e3);
		return () => {
			cancelled = true;
			clearInterval(timer);
		};
	}, []);
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("main", {
		dir: "rtl",
		className: "flex-1 w-full bg-[#0f172a] text-white px-4 sm:px-8 py-6 sm:py-8 min-h-[calc(100vh-80px)]",
		children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: "mx-auto max-w-7xl space-y-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex items-center justify-between gap-4 flex-wrap border-b border-slate-800 pb-5",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex items-center gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(SabanLogo, {
							size: "md",
							showTagline: false
						}, void 0, false, {
							fileName: _jsxFileName$7,
							lineNumber: 62,
							columnNumber: 13
						}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h1", {
							className: "text-2xl sm:text-3xl font-black tracking-tight text-white",
							children: "מסך תור לקוחות בדלפק"
						}, void 0, false, {
							fileName: _jsxFileName$7,
							lineNumber: 64,
							columnNumber: 15
						}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
							className: "text-xs sm:text-sm text-slate-300 mt-0.5",
							children: "סטטוס הכנת הזמנות בזמן אמת · ח. סבן חומרי בניין (1994) בע״מ"
						}, void 0, false, {
							fileName: _jsxFileName$7,
							lineNumber: 67,
							columnNumber: 15
						}, this)] }, void 0, true, {
							fileName: _jsxFileName$7,
							lineNumber: 63,
							columnNumber: 13
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$7,
						lineNumber: 61,
						columnNumber: 11
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex items-center gap-3 text-xs font-bold",
						children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
							className: "inline-flex items-center gap-1.5 rounded-xl bg-slate-900 border border-slate-700 px-3.5 py-2 text-slate-200 tabular-nums",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Clock, { className: "size-4 text-[#f59e0b]" }, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 75,
								columnNumber: 15
							}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: ["הזמנות פעילות: ", orders.length] }, void 0, true, {
								fileName: _jsxFileName$7,
								lineNumber: 76,
								columnNumber: 15
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$7,
							lineNumber: 74,
							columnNumber: 13
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$7,
						lineNumber: 73,
						columnNumber: 11
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$7,
					lineNumber: 60,
					columnNumber: 9
				}, this),
				loading && /* @__PURE__ */ (void 0)("div", {
					className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5",
					children: Array.from({ length: 3 }).map((_, i) => /* @__PURE__ */ (void 0)("div", { className: "rounded-3xl bg-slate-900/70 border border-slate-800 p-6 h-56 animate-pulse" }, i, false, {
						fileName: _jsxFileName$7,
						lineNumber: 84,
						columnNumber: 15
					}, this))
				}, void 0, false, {
					fileName: _jsxFileName$7,
					lineNumber: 82,
					columnNumber: 11
				}, this),
				!loading && orders.length === 0 && /* @__PURE__ */ (void 0)("div", {
					className: "rounded-3xl bg-slate-900/70 border border-slate-800 p-12 text-center space-y-3 max-w-xl mx-auto",
					children: [
						/* @__PURE__ */ (void 0)(Package, { className: "size-12 text-[#f59e0b] mx-auto opacity-85" }, void 0, false, {
							fileName: _jsxFileName$7,
							lineNumber: 94,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ (void 0)("h2", {
							className: "text-xl font-black text-white",
							children: "תור הדלפק פנוי כרגע"
						}, void 0, false, {
							fileName: _jsxFileName$7,
							lineNumber: 95,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ (void 0)("p", {
							className: "text-sm text-slate-300 leading-relaxed",
							children: "כל הזמנה שתישלח מסריקת QR בקטלוג או בדף המוצר תופיע כאן מיד עם מד התקדמות ליקוט."
						}, void 0, false, {
							fileName: _jsxFileName$7,
							lineNumber: 96,
							columnNumber: 13
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$7,
					lineNumber: 93,
					columnNumber: 11
				}, this),
				!loading && orders.length > 0 && /* @__PURE__ */ (void 0)("div", {
					className: "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5",
					children: orders.map((order) => {
						const activeStepIdx = Math.max(0, STEPS.indexOf(order.status));
						const isReady = order.status === "מוכנה לאיסוף";
						return /* @__PURE__ */ (void 0)("article", {
							className: `rounded-3xl border p-5 flex flex-col justify-between gap-4 transition-all ${isReady ? "bg-[#047857]/15 border-[#047857]/60 shadow-lg" : "bg-slate-900/90 border-slate-800"}`,
							children: [/* @__PURE__ */ (void 0)("div", {
								className: "flex items-start gap-4",
								children: [/* @__PURE__ */ (void 0)("div", {
									className: "size-20 rounded-2xl bg-white p-2 border border-slate-700 flex items-center justify-center shrink-0 overflow-hidden",
									children: order.image ? /* @__PURE__ */ (void 0)("img", {
										src: order.image,
										alt: order.productName,
										referrerPolicy: "no-referrer",
										className: "max-h-full max-w-full object-contain"
									}, void 0, false, {
										fileName: _jsxFileName$7,
										lineNumber: 120,
										columnNumber: 25
									}, this) : /* @__PURE__ */ (void 0)(Package, { className: "size-8 text-slate-400" }, void 0, false, {
										fileName: _jsxFileName$7,
										lineNumber: 127,
										columnNumber: 25
									}, this)
								}, void 0, false, {
									fileName: _jsxFileName$7,
									lineNumber: 118,
									columnNumber: 21
								}, this), /* @__PURE__ */ (void 0)("div", {
									className: "min-w-0 flex-1 space-y-1.5",
									children: [
										/* @__PURE__ */ (void 0)("div", {
											className: "flex items-center justify-between gap-2",
											children: [/* @__PURE__ */ (void 0)("span", {
												className: "font-mono text-xs font-black text-[#f59e0b] bg-[#f59e0b]/15 px-2.5 py-0.5 rounded-lg",
												children: order.orderNumber
											}, void 0, false, {
												fileName: _jsxFileName$7,
												lineNumber: 133,
												columnNumber: 25
											}, this), /* @__PURE__ */ (void 0)("span", {
												className: "font-mono text-[11px] text-slate-400",
												children: ["מק״ט ", order.sku]
											}, void 0, true, {
												fileName: _jsxFileName$7,
												lineNumber: 136,
												columnNumber: 25
											}, this)]
										}, void 0, true, {
											fileName: _jsxFileName$7,
											lineNumber: 132,
											columnNumber: 23
										}, this),
										/* @__PURE__ */ (void 0)("h2", {
											className: "text-base font-black text-white leading-snug line-clamp-2",
											children: order.productName
										}, void 0, false, {
											fileName: _jsxFileName$7,
											lineNumber: 141,
											columnNumber: 23
										}, this),
										/* @__PURE__ */ (void 0)("div", {
											className: "flex items-center gap-3 text-xs text-slate-300 flex-wrap tabular-nums",
											children: [
												/* @__PURE__ */ (void 0)("span", {
													className: "font-bold text-white",
													children: [
														"כמות: ",
														order.quantity,
														" ",
														order.unitLabel
													]
												}, void 0, true, {
													fileName: _jsxFileName$7,
													lineNumber: 146,
													columnNumber: 25
												}, this),
												/* @__PURE__ */ (void 0)("span", {
													className: "text-slate-500",
													children: "·"
												}, void 0, false, {
													fileName: _jsxFileName$7,
													lineNumber: 149,
													columnNumber: 25
												}, this),
												/* @__PURE__ */ (void 0)("span", {
													className: "inline-flex items-center gap-1 text-amber-300",
													children: [/* @__PURE__ */ (void 0)(Layers, { className: "size-3.5" }, void 0, false, {
														fileName: _jsxFileName$7,
														lineNumber: 151,
														columnNumber: 27
													}, this), order.depositLabel]
												}, void 0, true, {
													fileName: _jsxFileName$7,
													lineNumber: 150,
													columnNumber: 25
												}, this)
											]
										}, void 0, true, {
											fileName: _jsxFileName$7,
											lineNumber: 145,
											columnNumber: 23
										}, this),
										/* @__PURE__ */ (void 0)("p", {
											className: "text-[11px] text-slate-400 flex items-center gap-1",
											children: [/* @__PURE__ */ (void 0)(MapPin, { className: "size-3 text-[#f59e0b] shrink-0" }, void 0, false, {
												fileName: _jsxFileName$7,
												lineNumber: 157,
												columnNumber: 25
											}, this), /* @__PURE__ */ (void 0)("span", {
												className: "truncate",
												children: order.branchName
											}, void 0, false, {
												fileName: _jsxFileName$7,
												lineNumber: 158,
												columnNumber: 25
											}, this)]
										}, void 0, true, {
											fileName: _jsxFileName$7,
											lineNumber: 156,
											columnNumber: 23
										}, this)
									]
								}, void 0, true, {
									fileName: _jsxFileName$7,
									lineNumber: 131,
									columnNumber: 21
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$7,
								lineNumber: 117,
								columnNumber: 19
							}, this), /* @__PURE__ */ (void 0)("div", {
								className: "pt-3 border-t border-slate-800/80 space-y-2.5",
								children: /* @__PURE__ */ (void 0)("div", {
									className: "grid grid-cols-3 gap-2",
									children: STEPS.map((step, idx) => {
										const completed = idx <= activeStepIdx;
										const current = idx === activeStepIdx;
										return /* @__PURE__ */ (void 0)("div", {
											className: "space-y-1.5",
											children: [/* @__PURE__ */ (void 0)("div", { className: `h-2 rounded-full transition-all ${completed ? isReady ? "bg-[#047857]" : "bg-[#f59e0b]" : "bg-slate-800"}` }, void 0, false, {
												fileName: _jsxFileName$7,
												lineNumber: 171,
												columnNumber: 29
											}, this), /* @__PURE__ */ (void 0)("div", {
												className: `text-[11px] font-bold flex items-center justify-center gap-1 ${current ? isReady ? "text-emerald-300" : "text-[#f59e0b]" : completed ? "text-slate-200" : "text-slate-500"}`,
												children: [completed && isReady && idx === 2 && /* @__PURE__ */ (void 0)(CircleCheck, { className: "size-3 shrink-0" }, void 0, false, {
													fileName: _jsxFileName$7,
													lineNumber: 192,
													columnNumber: 33
												}, this), /* @__PURE__ */ (void 0)("span", { children: step }, void 0, false, {
													fileName: _jsxFileName$7,
													lineNumber: 194,
													columnNumber: 31
												}, this)]
											}, void 0, true, {
												fileName: _jsxFileName$7,
												lineNumber: 180,
												columnNumber: 29
											}, this)]
										}, step, true, {
											fileName: _jsxFileName$7,
											lineNumber: 170,
											columnNumber: 27
										}, this);
									})
								}, void 0, false, {
									fileName: _jsxFileName$7,
									lineNumber: 165,
									columnNumber: 21
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 164,
								columnNumber: 19
							}, this)]
						}, order.id, true, {
							fileName: _jsxFileName$7,
							lineNumber: 109,
							columnNumber: 17
						}, this);
					})
				}, void 0, false, {
					fileName: _jsxFileName$7,
					lineNumber: 103,
					columnNumber: 11
				}, this)
			]
		}, void 0, true, {
			fileName: _jsxFileName$7,
			lineNumber: 59,
			columnNumber: 7
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$7,
		lineNumber: 55,
		columnNumber: 5
	}, this);
}
var _jsxFileName$6 = "/app/applet/src/components/counter/RepPosScreen.tsx";
var STATUS_OPTIONS = [
	"נקלטה",
	"בליקוט",
	"מוכנה לאיסוף"
];
function RepPosBoard({ whatsappNumber }) {
	const [orders, setOrders] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [updatingId, setUpdatingId] = (0, import_react.useState)(null);
	const fetchRepQueue = (0, import_react.useCallback)(async () => {
		try {
			const res = await fetch("/api/counter-queue?view=rep", { credentials: "include" });
			if (!res.ok) return;
			const data = await res.json();
			if (Array.isArray(data.orders)) setOrders(data.orders);
		} catch {} finally {
			setLoading(false);
		}
	}, []);
	(0, import_react.useEffect)(() => {
		fetchRepQueue();
		const timer = setInterval(() => void fetchRepQueue(), 3e3);
		return () => clearInterval(timer);
	}, [fetchRepQueue]);
	const handleStatusChange = async (id, status) => {
		setUpdatingId(id);
		try {
			if (!(await fetch("/api/counter-queue", {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				credentials: "include",
				body: JSON.stringify({
					id,
					status
				})
			})).ok) {
				toast.error("שגיאה בעדכון סטטוס ההזמנה");
				return;
			}
			setOrders((prev) => prev.map((o) => o.id === id ? {
				...o,
				status
			} : o));
			toast.success(`סטטוס הזמנה ${id} עודכן ל"${status}"`);
		} catch {
			toast.error("תקלת תקשורת בעדכון הדלפק");
		} finally {
			setUpdatingId(null);
		}
	};
	const handleRemoveOrder = async (id) => {
		setUpdatingId(id);
		try {
			if ((await fetch(`/api/counter-queue?id=${encodeURIComponent(id)}`, {
				method: "DELETE",
				credentials: "include"
			})).ok) {
				setOrders((prev) => prev.filter((o) => o.id !== id));
				toast.info(`הזמנה ${id} הוסרה מתור הדלפק`);
			}
		} catch {
			toast.error("שגיאה בהסרת הזמנה");
		} finally {
			setUpdatingId(null);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("main", {
		className: "flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "flex items-center justify-between gap-4 flex-wrap",
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h2", {
					className: "text-xl sm:text-2xl font-black text-[#0f172a] flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Store, { className: "size-6 text-[#f59e0b]" }, void 0, false, {
						fileName: _jsxFileName$6,
						lineNumber: 116,
						columnNumber: 13
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "עמדת נציג דלפק (POS) — תור ליקוט ומסירה" }, void 0, false, {
						fileName: _jsxFileName$6,
						lineNumber: 117,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$6,
					lineNumber: 115,
					columnNumber: 11
				}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
					className: "text-sm text-slate-500 mt-0.5",
					children: "עדכון סטטוס בזמן אמת משתקף מיידית במסך התור של הלקוחות (ללא חשיפת נתוני מחסן פנימיים)"
				}, void 0, false, {
					fileName: _jsxFileName$6,
					lineNumber: 119,
					columnNumber: 11
				}, this)] }, void 0, true, {
					fileName: _jsxFileName$6,
					lineNumber: 114,
					columnNumber: 9
				}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Button, {
					variant: "outline",
					onClick: () => void fetchRepQueue(),
					className: "rounded-xl text-xs flex items-center gap-1.5 h-10",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(RefreshCw, { className: "size-3.5" }, void 0, false, {
						fileName: _jsxFileName$6,
						lineNumber: 129,
						columnNumber: 11
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: [
						"רענן עכשיו (",
						orders.length,
						")"
					] }, void 0, true, {
						fileName: _jsxFileName$6,
						lineNumber: 130,
						columnNumber: 11
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$6,
					lineNumber: 124,
					columnNumber: 9
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$6,
				lineNumber: 113,
				columnNumber: 7
			}, this),
			loading && /* @__PURE__ */ (void 0)("div", {
				className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4",
				children: Array.from({ length: 3 }).map((_, idx) => /* @__PURE__ */ (void 0)("div", { className: "rounded-3xl border border-slate-200 bg-white p-5 h-52 animate-pulse" }, idx, false, {
					fileName: _jsxFileName$6,
					lineNumber: 137,
					columnNumber: 13
				}, this))
			}, void 0, false, {
				fileName: _jsxFileName$6,
				lineNumber: 135,
				columnNumber: 9
			}, this),
			!loading && orders.length === 0 && /* @__PURE__ */ (void 0)("div", {
				className: "rounded-3xl border border-slate-200 bg-white p-10 text-center space-y-2",
				children: [
					/* @__PURE__ */ (void 0)(Package, { className: "size-10 text-slate-400 mx-auto" }, void 0, false, {
						fileName: _jsxFileName$6,
						lineNumber: 147,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ (void 0)("h3", {
						className: "text-base font-bold text-slate-900",
						children: "אין הזמנות ממתינות לליקוט"
					}, void 0, false, {
						fileName: _jsxFileName$6,
						lineNumber: 148,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ (void 0)("p", {
						className: "text-xs text-slate-500",
						children: "הזמנות חדשות שנשלחות מעגלת ה-QR יופיעו כאן אוטומטית תוך 3 שניות."
					}, void 0, false, {
						fileName: _jsxFileName$6,
						lineNumber: 149,
						columnNumber: 11
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$6,
				lineNumber: 146,
				columnNumber: 9
			}, this),
			!loading && orders.length > 0 && /* @__PURE__ */ (void 0)("div", {
				className: "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4",
				children: orders.map((order) => /* @__PURE__ */ (void 0)("article", {
					className: "rounded-3xl border border-slate-200 bg-white p-5 space-y-4 shadow-xs flex flex-col justify-between",
					children: [/* @__PURE__ */ (void 0)("div", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (void 0)("div", {
								className: "flex items-start justify-between gap-2",
								children: [/* @__PURE__ */ (void 0)("div", { children: [
									/* @__PURE__ */ (void 0)("span", {
										className: "text-xs font-mono font-bold text-[#f59e0b] bg-[#0f172a] px-2.5 py-0.5 rounded-lg",
										children: order.orderNumber
									}, void 0, false, {
										fileName: _jsxFileName$6,
										lineNumber: 165,
										columnNumber: 21
									}, this),
									/* @__PURE__ */ (void 0)("h4", {
										className: "font-bold text-base text-[#0f172a] mt-1.5 leading-snug",
										children: order.productName
									}, void 0, false, {
										fileName: _jsxFileName$6,
										lineNumber: 168,
										columnNumber: 21
									}, this),
									/* @__PURE__ */ (void 0)("span", {
										className: "text-xs font-mono text-[#047857] font-semibold",
										children: ["מק״ט: ", order.sku]
									}, void 0, true, {
										fileName: _jsxFileName$6,
										lineNumber: 171,
										columnNumber: 21
									}, this)
								] }, void 0, true, {
									fileName: _jsxFileName$6,
									lineNumber: 164,
									columnNumber: 19
								}, this), /* @__PURE__ */ (void 0)("button", {
									type: "button",
									disabled: updatingId === order.id,
									onClick: () => void handleRemoveOrder(order.id),
									className: "size-8 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center cursor-pointer",
									title: "הסר מתור הדלפק",
									"aria-label": "הסר הזמנה",
									children: /* @__PURE__ */ (void 0)(Trash2, { className: "size-4" }, void 0, false, {
										fileName: _jsxFileName$6,
										lineNumber: 184,
										columnNumber: 21
									}, this)
								}, void 0, false, {
									fileName: _jsxFileName$6,
									lineNumber: 176,
									columnNumber: 19
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$6,
								lineNumber: 163,
								columnNumber: 17
							}, this),
							/* @__PURE__ */ (void 0)("div", {
								className: "rounded-2xl bg-[#f8fafc] border border-slate-200/80 p-3 text-xs space-y-1.5",
								children: [
									/* @__PURE__ */ (void 0)("div", {
										className: "flex justify-between",
										children: [/* @__PURE__ */ (void 0)("span", {
											className: "text-slate-500",
											children: "כמות מבוקשת:"
										}, void 0, false, {
											fileName: _jsxFileName$6,
											lineNumber: 190,
											columnNumber: 21
										}, this), /* @__PURE__ */ (void 0)("span", {
											className: "font-bold text-slate-900 tabular-nums",
											children: [
												order.quantity,
												" ",
												order.unitLabel
											]
										}, void 0, true, {
											fileName: _jsxFileName$6,
											lineNumber: 191,
											columnNumber: 21
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$6,
										lineNumber: 189,
										columnNumber: 19
									}, this),
									/* @__PURE__ */ (void 0)("div", {
										className: "flex justify-between",
										children: [/* @__PURE__ */ (void 0)("span", {
											className: "text-slate-500",
											children: "מיקום מחסן (פנימי):"
										}, void 0, false, {
											fileName: _jsxFileName$6,
											lineNumber: 196,
											columnNumber: 21
										}, this), /* @__PURE__ */ (void 0)("span", {
											className: "font-bold text-slate-800 flex items-center gap-1",
											children: [/* @__PURE__ */ (void 0)(MapPin, { className: "size-3 text-[#f59e0b]" }, void 0, false, {
												fileName: _jsxFileName$6,
												lineNumber: 198,
												columnNumber: 23
											}, this), order.warehouseLocation]
										}, void 0, true, {
											fileName: _jsxFileName$6,
											lineNumber: 197,
											columnNumber: 21
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$6,
										lineNumber: 195,
										columnNumber: 19
									}, this),
									typeof order.stockQuantity === "number" && /* @__PURE__ */ (void 0)("div", {
										className: "flex justify-between",
										children: [/* @__PURE__ */ (void 0)("span", {
											className: "text-slate-500",
											children: "יתרת מלאי מדווחת:"
										}, void 0, false, {
											fileName: _jsxFileName$6,
											lineNumber: 204,
											columnNumber: 23
										}, this), /* @__PURE__ */ (void 0)("span", {
											className: "font-bold text-slate-900 tabular-nums",
											children: order.stockQuantity
										}, void 0, false, {
											fileName: _jsxFileName$6,
											lineNumber: 205,
											columnNumber: 23
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$6,
										lineNumber: 203,
										columnNumber: 21
									}, this),
									/* @__PURE__ */ (void 0)("div", {
										className: "flex justify-between",
										children: [/* @__PURE__ */ (void 0)("span", {
											className: "text-slate-500",
											children: "סיווג פיקדון:"
										}, void 0, false, {
											fileName: _jsxFileName$6,
											lineNumber: 211,
											columnNumber: 21
										}, this), /* @__PURE__ */ (void 0)("span", {
											className: "font-semibold text-amber-800 flex items-center gap-1",
											children: [/* @__PURE__ */ (void 0)(Layers, { className: "size-3" }, void 0, false, {
												fileName: _jsxFileName$6,
												lineNumber: 213,
												columnNumber: 23
											}, this), order.depositLabel]
										}, void 0, true, {
											fileName: _jsxFileName$6,
											lineNumber: 212,
											columnNumber: 21
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$6,
										lineNumber: 210,
										columnNumber: 19
									}, this),
									order.customerName && /* @__PURE__ */ (void 0)("div", {
										className: "flex justify-between pt-1 border-t border-slate-200/70",
										children: [/* @__PURE__ */ (void 0)("span", {
											className: "text-slate-500",
											children: "לקוח:"
										}, void 0, false, {
											fileName: _jsxFileName$6,
											lineNumber: 219,
											columnNumber: 23
										}, this), /* @__PURE__ */ (void 0)("span", {
											className: "font-bold text-slate-900",
											children: order.customerName
										}, void 0, false, {
											fileName: _jsxFileName$6,
											lineNumber: 220,
											columnNumber: 23
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$6,
										lineNumber: 218,
										columnNumber: 21
									}, this),
									order.customerPhone && /* @__PURE__ */ (void 0)("div", {
										className: "flex justify-between",
										children: [/* @__PURE__ */ (void 0)("span", {
											className: "text-slate-500",
											children: "טלפון:"
										}, void 0, false, {
											fileName: _jsxFileName$6,
											lineNumber: 225,
											columnNumber: 23
										}, this), /* @__PURE__ */ (void 0)("span", {
											className: "font-mono text-slate-800 flex items-center gap-1",
											children: [/* @__PURE__ */ (void 0)(Phone, { className: "size-3" }, void 0, false, {
												fileName: _jsxFileName$6,
												lineNumber: 227,
												columnNumber: 25
											}, this), order.customerPhone]
										}, void 0, true, {
											fileName: _jsxFileName$6,
											lineNumber: 226,
											columnNumber: 23
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$6,
										lineNumber: 224,
										columnNumber: 21
									}, this),
									order.note && /* @__PURE__ */ (void 0)("p", {
										className: "text-[11px] text-slate-600 pt-1 border-t border-slate-200/70",
										children: ["הערה: ", order.note]
									}, void 0, true, {
										fileName: _jsxFileName$6,
										lineNumber: 233,
										columnNumber: 21
									}, this)
								]
							}, void 0, true, {
								fileName: _jsxFileName$6,
								lineNumber: 188,
								columnNumber: 17
							}, this),
							order.companions.length > 0 && /* @__PURE__ */ (void 0)("div", {
								className: "rounded-xl bg-amber-50 border border-amber-200/80 p-2.5 text-[11px] text-amber-900 space-y-1",
								children: [/* @__PURE__ */ (void 0)("span", {
									className: "font-bold block",
									children: "פריטים משלימים מומלצים לליקוט:"
								}, void 0, false, {
									fileName: _jsxFileName$6,
									lineNumber: 241,
									columnNumber: 21
								}, this), order.companions.map((comp, idx) => /* @__PURE__ */ (void 0)("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ (void 0)("span", { children: ["• ", comp.name] }, void 0, true, {
										fileName: _jsxFileName$6,
										lineNumber: 244,
										columnNumber: 25
									}, this), comp.quantity && /* @__PURE__ */ (void 0)("span", {
										className: "font-mono",
										children: comp.quantity
									}, void 0, false, {
										fileName: _jsxFileName$6,
										lineNumber: 245,
										columnNumber: 43
									}, this)]
								}, idx, true, {
									fileName: _jsxFileName$6,
									lineNumber: 243,
									columnNumber: 23
								}, this))]
							}, void 0, true, {
								fileName: _jsxFileName$6,
								lineNumber: 240,
								columnNumber: 19
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$6,
						lineNumber: 162,
						columnNumber: 15
					}, this), /* @__PURE__ */ (void 0)("div", {
						className: "space-y-2.5 pt-2 border-t border-slate-100",
						children: [/* @__PURE__ */ (void 0)("div", {
							className: "grid grid-cols-3 gap-1.5",
							children: STATUS_OPTIONS.map((st) => {
								const active = order.status === st;
								return /* @__PURE__ */ (void 0)("button", {
									type: "button",
									disabled: updatingId === order.id,
									onClick: () => void handleStatusChange(order.id, st),
									className: `h-9 rounded-xl text-[11px] font-bold transition-colors flex items-center justify-center gap-1 cursor-pointer ${active ? st === "מוכנה לאיסוף" ? "bg-[#047857] text-white" : "bg-[#0f172a] text-[#f59e0b]" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`,
									children: [active && /* @__PURE__ */ (void 0)(CircleCheck, { className: "size-3 shrink-0" }, void 0, false, {
										fileName: _jsxFileName$6,
										lineNumber: 270,
										columnNumber: 36
									}, this), /* @__PURE__ */ (void 0)("span", { children: st }, void 0, false, {
										fileName: _jsxFileName$6,
										lineNumber: 271,
										columnNumber: 25
									}, this)]
								}, st, true, {
									fileName: _jsxFileName$6,
									lineNumber: 257,
									columnNumber: 23
								}, this);
							})
						}, void 0, false, {
							fileName: _jsxFileName$6,
							lineNumber: 253,
							columnNumber: 17
						}, this), /* @__PURE__ */ (void 0)("a", {
							href: whatsappLink(`שלום${order.customerName ? ` ${order.customerName}` : ""}, עדכון מדלפק ח. סבן על הזמנה ${order.orderNumber} (${order.productName}, כמות: ${order.quantity} ${order.unitLabel}) — סטטוס נוכחי: ${order.status}.`, order.customerPhone || whatsappNumber),
							target: "_blank",
							rel: "noopener noreferrer",
							className: "w-full h-10 rounded-xl bg-[#047857] hover:bg-emerald-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors",
							children: [/* @__PURE__ */ (void 0)(Smartphone, { className: "size-3.5" }, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 286,
								columnNumber: 19
							}, this), /* @__PURE__ */ (void 0)("span", { children: "עדכן לקוח בוואטסאפ" }, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 287,
								columnNumber: 19
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$6,
							lineNumber: 277,
							columnNumber: 17
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$6,
						lineNumber: 252,
						columnNumber: 15
					}, this)]
				}, order.id, true, {
					fileName: _jsxFileName$6,
					lineNumber: 158,
					columnNumber: 13
				}, this))
			}, void 0, false, {
				fileName: _jsxFileName$6,
				lineNumber: 156,
				columnNumber: 9
			}, this)
		]
	}, void 0, true, {
		fileName: _jsxFileName$6,
		lineNumber: 112,
		columnNumber: 5
	}, this);
}
function RepPosScreen({ whatsappNumber }) {
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(AdminAuthGate, {
		title: "עמדת נציג דלפק (POS)",
		subtitle: "הזן קוד PIN צוות לצפייה בנתוני מחסן ועדכון סטטוס ליקוט",
		children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(RepPosBoard, { whatsappNumber }, void 0, false, {
			fileName: _jsxFileName$6,
			lineNumber: 304,
			columnNumber: 7
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$6,
		lineNumber: 300,
		columnNumber: 5
	}, this);
}
function usePWAInstall() {
	const [deferredPrompt, setDeferredPrompt] = (0, import_react.useState)(null);
	const [isInstalled, setIsInstalled] = (0, import_react.useState)(false);
	const [isIOS, setIsIOS] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined") return;
		const isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
		setIsInstalled(isStandalone);
		const userAgent = window.navigator.userAgent.toLowerCase();
		const isIOSDevice = /iphone|ipad|ipod/.test(userAgent);
		setIsIOS(isIOSDevice);
		const handleBeforeInstallPrompt = (e) => {
			e.preventDefault();
			setDeferredPrompt(e);
		};
		const handleAppInstalled = () => {
			setIsInstalled(true);
			setDeferredPrompt(null);
		};
		window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
		window.addEventListener("appinstalled", handleAppInstalled);
		return () => {
			window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
			window.removeEventListener("appinstalled", handleAppInstalled);
		};
	}, []);
	const install = async () => {
		if (!deferredPrompt) return false;
		try {
			await deferredPrompt.prompt();
			const { outcome } = await deferredPrompt.userChoice;
			if (outcome === "accepted") {
				setIsInstalled(true);
				setDeferredPrompt(null);
				return true;
			}
		} catch (err) {
			console.error("PWA install error:", err);
		}
		return false;
	};
	return {
		isInstallable: !!deferredPrompt,
		isInstalled,
		isIOS,
		install
	};
}
var _jsxFileName$5 = "/app/applet/src/components/pwa/PWAInstallButton.tsx";
var PWAInstallButton = ({ className = "", variant = "badge", hidePrompt = false }) => {
	const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
	const [showIOSGuide, setShowIOSGuide] = (0, import_react.useState)(false);
	if (hidePrompt || isInstalled) return null;
	if (isInstallable) {
		if (variant === "button") return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
			type: "button",
			onClick: install,
			className: `inline-flex items-center gap-2 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all active:scale-95 ${className}`,
			children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Download, { className: "size-4 shrink-0" }, void 0, false, {
				fileName: _jsxFileName$5,
				lineNumber: 33,
				columnNumber: 11
			}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "התקן אפליקציה" }, void 0, false, {
				fileName: _jsxFileName$5,
				lineNumber: 34,
				columnNumber: 11
			}, void 0)]
		}, void 0, true, {
			fileName: _jsxFileName$5,
			lineNumber: 28,
			columnNumber: 9
		}, void 0);
		return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
			type: "button",
			onClick: install,
			className: `inline-flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/10 px-2.5 py-1 text-[11px] font-bold text-primary hover:bg-primary/20 transition-all ${className}`,
			title: "התקן אפליקציה למכשיר",
			children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Smartphone, { className: "size-3.5 shrink-0" }, void 0, false, {
				fileName: _jsxFileName$5,
				lineNumber: 46,
				columnNumber: 9
			}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "התקן PWA" }, void 0, false, {
				fileName: _jsxFileName$5,
				lineNumber: 47,
				columnNumber: 9
			}, void 0)]
		}, void 0, true, {
			fileName: _jsxFileName$5,
			lineNumber: 40,
			columnNumber: 7
		}, void 0);
	}
	if (isIOS) return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(import_jsx_dev_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
		type: "button",
		onClick: () => setShowIOSGuide(true),
		className: `inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1 text-[11px] font-semibold text-foreground hover:bg-muted transition-all ${className}`,
		title: "הוסף למסך הבית ב-iPhone",
		children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Share, { className: "size-3 text-primary shrink-0" }, void 0, false, {
			fileName: _jsxFileName$5,
			lineNumber: 62,
			columnNumber: 11
		}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "הוסף למסך בית" }, void 0, false, {
			fileName: _jsxFileName$5,
			lineNumber: 63,
			columnNumber: 11
		}, void 0)]
	}, void 0, true, {
		fileName: _jsxFileName$5,
		lineNumber: 56,
		columnNumber: 9
	}, void 0), showIOSGuide && /* @__PURE__ */ (void 0)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4",
		children: /* @__PURE__ */ (void 0)("div", {
			role: "dialog",
			"aria-modal": "true",
			className: "w-full max-w-sm rounded-3xl border bg-card p-6 shadow-2xl text-right animate-in fade-in zoom-in-95 duration-200",
			children: [
				/* @__PURE__ */ (void 0)("div", {
					className: "flex items-center justify-between border-b pb-3 mb-4",
					children: [/* @__PURE__ */ (void 0)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (void 0)("div", {
							className: "flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground font-black text-xs",
							children: "סבן"
						}, void 0, false, {
							fileName: _jsxFileName$5,
							lineNumber: 75,
							columnNumber: 19
						}, void 0), /* @__PURE__ */ (void 0)("div", { children: [/* @__PURE__ */ (void 0)("h3", {
							className: "font-bold text-sm text-foreground",
							children: "התקנה ב-iPhone / iPad"
						}, void 0, false, {
							fileName: _jsxFileName$5,
							lineNumber: 79,
							columnNumber: 21
						}, void 0), /* @__PURE__ */ (void 0)("p", {
							className: "text-[11px] text-muted-foreground",
							children: "אפליקציית ח. סבן 1994"
						}, void 0, false, {
							fileName: _jsxFileName$5,
							lineNumber: 80,
							columnNumber: 21
						}, void 0)] }, void 0, true, {
							fileName: _jsxFileName$5,
							lineNumber: 78,
							columnNumber: 19
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$5,
						lineNumber: 74,
						columnNumber: 17
					}, void 0), /* @__PURE__ */ (void 0)("button", {
						type: "button",
						onClick: () => setShowIOSGuide(false),
						className: "rounded-full p-1.5 text-muted-foreground hover:bg-muted",
						"aria-label": "סגור",
						children: /* @__PURE__ */ (void 0)(X, { className: "size-4" }, void 0, false, {
							fileName: _jsxFileName$5,
							lineNumber: 89,
							columnNumber: 19
						}, void 0)
					}, void 0, false, {
						fileName: _jsxFileName$5,
						lineNumber: 83,
						columnNumber: 17
					}, void 0)]
				}, void 0, true, {
					fileName: _jsxFileName$5,
					lineNumber: 73,
					columnNumber: 15
				}, void 0),
				/* @__PURE__ */ (void 0)("div", {
					className: "space-y-3 text-xs text-muted-foreground leading-relaxed",
					children: [
						/* @__PURE__ */ (void 0)("div", {
							className: "flex items-start gap-2.5 rounded-2xl bg-muted/60 p-3",
							children: [/* @__PURE__ */ (void 0)("span", {
								className: "flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary font-bold text-xs",
								children: "1"
							}, void 0, false, {
								fileName: _jsxFileName$5,
								lineNumber: 95,
								columnNumber: 19
							}, void 0), /* @__PURE__ */ (void 0)("p", { children: [
								"לחץ על כפתור ",
								/* @__PURE__ */ (void 0)("strong", { children: "השיתוף (Share)" }, void 0, false, {
									fileName: _jsxFileName$5,
									lineNumber: 99,
									columnNumber: 34
								}, void 0),
								" בתחתית דפדפן Safari (האייקון של ריבוע עם חץ עולה)."
							] }, void 0, true, {
								fileName: _jsxFileName$5,
								lineNumber: 98,
								columnNumber: 19
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$5,
							lineNumber: 94,
							columnNumber: 17
						}, void 0),
						/* @__PURE__ */ (void 0)("div", {
							className: "flex items-start gap-2.5 rounded-2xl bg-muted/60 p-3",
							children: [/* @__PURE__ */ (void 0)("span", {
								className: "flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary font-bold text-xs",
								children: "2"
							}, void 0, false, {
								fileName: _jsxFileName$5,
								lineNumber: 104,
								columnNumber: 19
							}, void 0), /* @__PURE__ */ (void 0)("p", { children: [
								"גלול ובחר באפשרות ",
								/* @__PURE__ */ (void 0)("strong", { children: "״הוסף למסך הבית״ (Add to Home Screen)" }, void 0, false, {
									fileName: _jsxFileName$5,
									lineNumber: 108,
									columnNumber: 39
								}, void 0),
								"."
							] }, void 0, true, {
								fileName: _jsxFileName$5,
								lineNumber: 107,
								columnNumber: 19
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$5,
							lineNumber: 103,
							columnNumber: 17
						}, void 0),
						/* @__PURE__ */ (void 0)("div", {
							className: "flex items-start gap-2.5 rounded-2xl bg-muted/60 p-3",
							children: [/* @__PURE__ */ (void 0)("span", {
								className: "flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary font-bold text-xs",
								children: "3"
							}, void 0, false, {
								fileName: _jsxFileName$5,
								lineNumber: 112,
								columnNumber: 19
							}, void 0), /* @__PURE__ */ (void 0)("p", { children: "האפליקציה תישמר במכשירך עם גישה מלאה לצלצול מיקומי, זיכרון במכשיר ומחשבון כמויות." }, void 0, false, {
								fileName: _jsxFileName$5,
								lineNumber: 115,
								columnNumber: 19
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$5,
							lineNumber: 111,
							columnNumber: 17
						}, void 0)
					]
				}, void 0, true, {
					fileName: _jsxFileName$5,
					lineNumber: 93,
					columnNumber: 15
				}, void 0),
				/* @__PURE__ */ (void 0)("button", {
					type: "button",
					onClick: () => setShowIOSGuide(false),
					className: "mt-5 w-full rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition-all",
					children: "הבנתי, תודה"
				}, void 0, false, {
					fileName: _jsxFileName$5,
					lineNumber: 122,
					columnNumber: 15
				}, void 0)
			]
		}, void 0, true, {
			fileName: _jsxFileName$5,
			lineNumber: 68,
			columnNumber: 13
		}, void 0)
	}, void 0, false, {
		fileName: _jsxFileName$5,
		lineNumber: 67,
		columnNumber: 11
	}, void 0)] }, void 0, true, {
		fileName: _jsxFileName$5,
		lineNumber: 55,
		columnNumber: 7
	}, void 0);
	return null;
};
var _jsxFileName$4 = "/app/applet/src/components/signage/FullScreenVideoPlayer.tsx";
var FullScreenVideoPlayer = ({ video, settings, onFinished, onClose, isManualPreview = false }) => {
	const videoRef = (0, import_react.useRef)(null);
	const [isPlaying, setIsPlaying] = (0, import_react.useState)(true);
	const [isMuted, setIsMuted] = (0, import_react.useState)(settings.videoAudioMuted);
	const [currentTime, setCurrentTime] = (0, import_react.useState)(0);
	const defaultDuration = settings.adDurationSeconds || video.durationSec || 12;
	const [duration, setDuration] = (0, import_react.useState)(defaultDuration);
	const [videoSrc, setVideoSrc] = (0, import_react.useState)(() => {
		if (video.driveFileId && video.sourceType === "drive") return `https://lh3.googleusercontent.com/d/${video.driveFileId}`;
		return video.videoSrc;
	});
	const [isFallbackMode, setIsFallbackMode] = (0, import_react.useState)(false);
	const [hasError, setHasError] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const maxSafetyTimeout = (duration + 3) * 1e3;
		const safetyTimer = setTimeout(() => {
			onFinished();
		}, maxSafetyTimeout);
		return () => clearTimeout(safetyTimer);
	}, [duration, onFinished]);
	(0, import_react.useEffect)(() => {
		const el = videoRef.current;
		if (!el) return;
		el.muted = isMuted;
		const playPromise = el.play();
		if (playPromise !== void 0) playPromise.then(() => {
			setIsPlaying(true);
		}).catch(() => {
			el.muted = true;
			setIsMuted(true);
			el.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
		});
		const onTimeUpdate = () => {
			setCurrentTime(el.currentTime);
			if (el.duration && !isNaN(el.duration)) setDuration(el.duration);
		};
		const onEnded = () => {
			if (settings.autoSkipWhenEnded) onFinished();
			else setIsPlaying(false);
		};
		let fallbackTimer = null;
		const onError = () => {
			if (!isFallbackMode && (video.fallbackSrc || video.videoSrc !== videoSrc)) {
				setIsFallbackMode(true);
				setVideoSrc(video.fallbackSrc || video.videoSrc);
			} else {
				setHasError(true);
				fallbackTimer = setTimeout(() => {
					onFinished();
				}, 3e3);
			}
		};
		el.addEventListener("timeupdate", onTimeUpdate);
		el.addEventListener("ended", onEnded);
		el.addEventListener("error", onError);
		return () => {
			if (fallbackTimer) clearTimeout(fallbackTimer);
			el.removeEventListener("timeupdate", onTimeUpdate);
			el.removeEventListener("ended", onEnded);
			el.removeEventListener("error", onError);
		};
	}, [
		videoSrc,
		settings.autoSkipWhenEnded,
		onFinished,
		isMuted,
		isFallbackMode,
		video.fallbackSrc,
		video.videoSrc
	]);
	const togglePlay = () => {
		const el = videoRef.current;
		if (!el) return;
		if (el.paused) {
			el.play();
			setIsPlaying(true);
		} else {
			el.pause();
			setIsPlaying(false);
		}
	};
	const toggleMute = () => {
		const el = videoRef.current;
		if (!el) return;
		const next = !isMuted;
		el.muted = next;
		setIsMuted(next);
	};
	const progressPercent = duration > 0 ? currentTime / duration * 100 : 0;
	const secondsLeft = Math.max(0, Math.ceil(duration - currentTime));
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		dir: "rtl",
		className: "fixed inset-0 z-50 w-screen h-screen bg-[#0B1320] text-white flex flex-col justify-between overflow-hidden select-none font-sans",
		children: [
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "absolute inset-0 z-0 flex items-center justify-center bg-[#0B1320] overflow-hidden",
				children: [
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("video", {
						ref: videoRef,
						src: videoSrc,
						poster: video.posterSrc,
						playsInline: true,
						autoPlay: true,
						muted: isMuted,
						className: `w-full h-full transform scale-102 transition-transform duration-1000 ease-out ${settings.aspectMode === "contain" ? "object-contain" : "object-cover"}`
					}, void 0, false, {
						fileName: _jsxFileName$4,
						lineNumber: 159,
						columnNumber: 9
					}, void 0),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { className: "absolute inset-0 bg-gradient-to-t from-[#0B1320]/95 via-transparent to-[#0B1320]/75 pointer-events-none" }, void 0, false, {
						fileName: _jsxFileName$4,
						lineNumber: 172,
						columnNumber: 9
					}, void 0),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { className: "absolute top-0 right-0 size-96 bg-[#F97316]/10 rounded-full blur-3xl pointer-events-none" }, void 0, false, {
						fileName: _jsxFileName$4,
						lineNumber: 173,
						columnNumber: 9
					}, void 0)
				]
			}, void 0, true, {
				fileName: _jsxFileName$4,
				lineNumber: 158,
				columnNumber: 7
			}, void 0),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("header", {
				className: "relative z-10 w-full px-6 py-4 flex items-center justify-between bg-gradient-to-b from-[#0B1320]/90 to-transparent",
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex items-center gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F97316] to-[#EA580C] text-[#0B1320] font-black text-xl shadow-lg border border-[#F97316]/40",
						children: "ח.ס"
					}, void 0, false, {
						fileName: _jsxFileName$4,
						lineNumber: 179,
						columnNumber: 11
					}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h2", {
							className: "text-xl font-black tracking-tight text-white drop-shadow-md",
							children: "ח. סבן חומרי בניין (1994) בע״מ"
						}, void 0, false, {
							fileName: _jsxFileName$4,
							lineNumber: 184,
							columnNumber: 15
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
							className: "inline-flex items-center gap-1.5 rounded-full bg-[#F97316] text-[#0B1320] px-3 py-0.5 text-xs font-black shadow-xs",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Sparkles, { className: "size-3" }, void 0, false, {
								fileName: _jsxFileName$4,
								lineNumber: 188,
								columnNumber: 17
							}, void 0), "מעברון תדמית וסרטוני שטח"]
						}, void 0, true, {
							fileName: _jsxFileName$4,
							lineNumber: 187,
							columnNumber: 15
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$4,
						lineNumber: 183,
						columnNumber: 13
					}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
						className: "text-xs text-slate-300 font-medium drop-shadow-xs",
						children: [video.branch, " • שילוט מסכים דיגיטלי"]
					}, void 0, true, {
						fileName: _jsxFileName$4,
						lineNumber: 192,
						columnNumber: 13
					}, void 0)] }, void 0, true, {
						fileName: _jsxFileName$4,
						lineNumber: 182,
						columnNumber: 11
					}, void 0)]
				}, void 0, true, {
					fileName: _jsxFileName$4,
					lineNumber: 178,
					columnNumber: 9
				}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex items-center gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
							type: "button",
							onClick: toggleMute,
							className: "flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/15 text-white transition-all shadow-md",
							title: isMuted ? "הפעל סאונד" : "השתק סאונד",
							children: isMuted ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(import_jsx_dev_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(VolumeX, { className: "size-4 text-[#F97316]" }, void 0, false, {
								fileName: _jsxFileName$4,
								lineNumber: 209,
								columnNumber: 17
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "מושתק" }, void 0, false, {
								fileName: _jsxFileName$4,
								lineNumber: 210,
								columnNumber: 17
							}, void 0)] }, void 0, true, {
								fileName: _jsxFileName$4,
								lineNumber: 208,
								columnNumber: 15
							}, void 0) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(import_jsx_dev_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Volume2, { className: "size-4 text-emerald-400" }, void 0, false, {
								fileName: _jsxFileName$4,
								lineNumber: 214,
								columnNumber: 17
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "סאונד פעיל" }, void 0, false, {
								fileName: _jsxFileName$4,
								lineNumber: 215,
								columnNumber: 17
							}, void 0)] }, void 0, true, {
								fileName: _jsxFileName$4,
								lineNumber: 213,
								columnNumber: 15
							}, void 0)
						}, void 0, false, {
							fileName: _jsxFileName$4,
							lineNumber: 201,
							columnNumber: 11
						}, void 0),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
							type: "button",
							onClick: togglePlay,
							className: "flex items-center justify-center size-9 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/15 text-white transition-all shadow-md",
							title: isPlaying ? "השהה" : "הפעל",
							children: isPlaying ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Pause, { className: "size-4" }, void 0, false, {
								fileName: _jsxFileName$4,
								lineNumber: 227,
								columnNumber: 26
							}, void 0) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Play, { className: "size-4 fill-white" }, void 0, false, {
								fileName: _jsxFileName$4,
								lineNumber: 227,
								columnNumber: 57
							}, void 0)
						}, void 0, false, {
							fileName: _jsxFileName$4,
							lineNumber: 221,
							columnNumber: 11
						}, void 0),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
							type: "button",
							onClick: () => {
								if (onClose) onClose();
								else onFinished();
							},
							className: "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black bg-[#F97316] hover:bg-[#EA580C] text-[#0B1320] transition-transform active:scale-95 shadow-lg",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "דלג לקטלוג" }, void 0, false, {
								fileName: _jsxFileName$4,
								lineNumber: 239,
								columnNumber: 13
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ArrowRight, { className: "size-3.5" }, void 0, false, {
								fileName: _jsxFileName$4,
								lineNumber: 240,
								columnNumber: 13
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$4,
							lineNumber: 231,
							columnNumber: 11
						}, void 0)
					]
				}, void 0, true, {
					fileName: _jsxFileName$4,
					lineNumber: 199,
					columnNumber: 9
				}, void 0)]
			}, void 0, true, {
				fileName: _jsxFileName$4,
				lineNumber: 177,
				columnNumber: 7
			}, void 0),
			!isPlaying && /* @__PURE__ */ (void 0)("div", {
				className: "relative z-10 my-auto flex flex-col items-center justify-center text-center p-6",
				children: [/* @__PURE__ */ (void 0)("button", {
					type: "button",
					onClick: togglePlay,
					className: "size-20 rounded-full bg-[#F97316] hover:bg-[#EA580C] text-[#0B1320] flex items-center justify-center shadow-2xl transition-transform hover:scale-110 active:scale-95 mb-4",
					children: /* @__PURE__ */ (void 0)(Play, { className: "size-10 fill-[#0B1320] mr-1" }, void 0, false, {
						fileName: _jsxFileName$4,
						lineNumber: 253,
						columnNumber: 13
					}, void 0)
				}, void 0, false, {
					fileName: _jsxFileName$4,
					lineNumber: 248,
					columnNumber: 11
				}, void 0), /* @__PURE__ */ (void 0)("span", {
					className: "text-sm font-bold bg-[#0B1320]/90 px-4 py-1.5 rounded-xl border border-slate-700",
					children: "הקש להמשך ניגון"
				}, void 0, false, {
					fileName: _jsxFileName$4,
					lineNumber: 255,
					columnNumber: 11
				}, void 0)]
			}, void 0, true, {
				fileName: _jsxFileName$4,
				lineNumber: 247,
				columnNumber: 9
			}, void 0),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("footer", {
				className: "relative z-10 w-full px-8 py-5 bg-gradient-to-t from-[#0B1320] via-[#0B1320]/85 to-transparent space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex items-center justify-between gap-4 bg-[#0B1320]/80 backdrop-blur-md border border-white/10 rounded-2xl p-3 px-5 shadow-xl",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
								className: "relative flex size-3",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { className: "animate-ping absolute inline-flex h-full w-full rounded-full bg-[#F97316] opacity-75" }, void 0, false, {
									fileName: _jsxFileName$4,
									lineNumber: 267,
									columnNumber: 15
								}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { className: "relative inline-flex rounded-full size-3 bg-[#F97316]" }, void 0, false, {
									fileName: _jsxFileName$4,
									lineNumber: 268,
									columnNumber: 15
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$4,
								lineNumber: 266,
								columnNumber: 13
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Clock, { className: "size-4 text-[#F97316]" }, void 0, false, {
									fileName: _jsxFileName$4,
									lineNumber: 271,
									columnNumber: 15
								}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
									className: "text-sm font-black text-white",
									children: [
										"חוזרים לקטלוג המוצרים בעוד",
										" ",
										/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
											className: "text-[#F97316] font-mono text-base",
											children: secondsLeft
										}, void 0, false, {
											fileName: _jsxFileName$4,
											lineNumber: 274,
											columnNumber: 17
										}, void 0),
										" שניות..."
									]
								}, void 0, true, {
									fileName: _jsxFileName$4,
									lineNumber: 272,
									columnNumber: 15
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$4,
								lineNumber: 270,
								columnNumber: 13
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$4,
							lineNumber: 265,
							columnNumber: 11
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex items-center gap-3 text-xs text-slate-400 font-medium",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: ["מקור סרטון: ", isFallbackMode ? "גיבוי מקומי" : "Google Drive"] }, void 0, true, {
								fileName: _jsxFileName$4,
								lineNumber: 280,
								columnNumber: 13
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
								type: "button",
								onClick: onFinished,
								className: "text-white hover:text-[#F97316] underline underline-offset-4 font-bold text-xs",
								children: "המשך עכשיו ←"
							}, void 0, false, {
								fileName: _jsxFileName$4,
								lineNumber: 281,
								columnNumber: 13
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$4,
							lineNumber: 279,
							columnNumber: 11
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$4,
						lineNumber: 264,
						columnNumber: 9
					}, void 0),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "w-full h-2 bg-white/15 rounded-full overflow-hidden backdrop-blur-xs",
						children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "h-full bg-gradient-to-r from-[#F97316] via-amber-400 to-[#EA580C] transition-all duration-100 ease-linear shadow-xs",
							style: { width: `${progressPercent}%` }
						}, void 0, false, {
							fileName: _jsxFileName$4,
							lineNumber: 293,
							columnNumber: 11
						}, void 0)
					}, void 0, false, {
						fileName: _jsxFileName$4,
						lineNumber: 292,
						columnNumber: 9
					}, void 0),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex items-center justify-between gap-4 flex-wrap",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "flex items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
									className: "rounded-lg bg-[#F97316]/20 text-[#F97316] border border-[#F97316]/30 px-2.5 py-0.5 text-xs font-bold",
									children: video.category
								}, void 0, false, {
									fileName: _jsxFileName$4,
									lineNumber: 303,
									columnNumber: 15
								}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h3", {
									className: "text-2xl font-black text-white drop-shadow-md",
									children: video.title
								}, void 0, false, {
									fileName: _jsxFileName$4,
									lineNumber: 306,
									columnNumber: 15
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$4,
								lineNumber: 302,
								columnNumber: 13
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
								className: "text-sm text-slate-300 font-medium",
								children: video.subtitle
							}, void 0, false, {
								fileName: _jsxFileName$4,
								lineNumber: 308,
								columnNumber: 13
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$4,
							lineNumber: 301,
							columnNumber: 11
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "text-left font-mono bg-[#0B1320] border border-slate-700/80 rounded-xl px-3.5 py-1.5 shadow-md",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
									className: "text-xs text-slate-400 block font-sans",
									children: "זמן נותר:"
								}, void 0, false, {
									fileName: _jsxFileName$4,
									lineNumber: 314,
									columnNumber: 15
								}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
									className: "text-sm font-black text-[#F97316]",
									children: [
										"00:",
										secondsLeft.toString().padStart(2, "0"),
										" / 00:",
										Math.ceil(duration).toString().padStart(2, "0")
									]
								}, void 0, true, {
									fileName: _jsxFileName$4,
									lineNumber: 315,
									columnNumber: 15
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$4,
								lineNumber: 313,
								columnNumber: 13
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "text-xs text-slate-400 hidden sm:block max-w-[200px] text-right font-medium",
								children: "ח. סבן (1994) בע״מ • סניף החרש 4 וסניף התלמיד 6 הוד השרון"
							}, void 0, false, {
								fileName: _jsxFileName$4,
								lineNumber: 321,
								columnNumber: 13
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$4,
							lineNumber: 312,
							columnNumber: 11
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$4,
						lineNumber: 300,
						columnNumber: 9
					}, void 0)
				]
			}, void 0, true, {
				fileName: _jsxFileName$4,
				lineNumber: 262,
				columnNumber: 7
			}, void 0)
		]
	}, void 0, true, {
		fileName: _jsxFileName$4,
		lineNumber: 153,
		columnNumber: 5
	}, void 0);
};
var _jsxFileName$3 = "/app/applet/src/components/signage/ProductMarketingSloganOverlay.tsx";
var HIGHLIGHT_UNIT_REGEX = /(\d+(?:[.,]\d+)?\s*(?:מ״ר|מ"ר|ק״ג|ק"ג|ס״מ|ס"מ|מ״מ|מ"מ|ליטר|דקות|שעות|ללוח|לוחות|לוח|שקים|שק|שכבות|יח׳|%))/g;
function renderHighlightedMarketingText(text) {
	return text.split(HIGHLIGHT_UNIT_REGEX).map((part, idx) => {
		if (!part) return null;
		if (HIGHLIGHT_UNIT_REGEX.test(part)) {
			HIGHLIGHT_UNIT_REGEX.lastIndex = 0;
			return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
				className: "text-[#f59e0b] font-black",
				children: part
			}, idx, false, {
				fileName: _jsxFileName$3,
				lineNumber: 20,
				columnNumber: 9
			}, this);
		}
		HIGHLIGHT_UNIT_REGEX.lastIndex = 0;
		return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(import_react.Fragment, { children: part }, idx, false, {
			fileName: _jsxFileName$3,
			lineNumber: 26,
			columnNumber: 12
		}, this);
	});
}
/**
* Button-free rotating segmented marketing slogan overlay tailored to the active signage product.
* Cycles automatically between 3 product-specific 1-2 sentence slogans using staggered segment animations.
*/
function ProductMarketingSloganOverlay({ product, variant = "tv" }) {
	const slogans = (0, import_react.useMemo)(() => extractProductMarketingSlogans(product), [product]);
	const [activeIdx, setActiveIdx] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		setActiveIdx(0);
	}, [product.sku]);
	(0, import_react.useEffect)(() => {
		if (slogans.length <= 1) return;
		const timer = setInterval(() => {
			setActiveIdx((prev) => (prev + 1) % slogans.length);
		}, 5500);
		return () => clearInterval(timer);
	}, [slogans.length, product.sku]);
	const currentSlogan = slogans[activeIdx % slogans.length] ?? slogans[0];
	if (!currentSlogan) return null;
	const isKiosk = variant === "kiosk";
	const isWidescreen = variant === "widescreen";
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		dir: "rtl",
		className: isKiosk ? "relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0f172a] via-[#131f38] to-[#0f172a] border border-[#f59e0b]/35 p-6 xl:p-7 shadow-2xl space-y-3" : isWidescreen ? "relative overflow-hidden rounded-2xl bg-[#0f172a] text-white p-5 border border-[#f59e0b]/30 shadow-lg space-y-2.5" : "relative overflow-hidden rounded-2xl bg-[#0f172a] text-white p-4 sm:p-5 border border-slate-800 shadow-md space-y-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { className: "pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-sweep-shine" }, `shine-${product.sku}-${currentSlogan.id}`, false, {
				fileName: _jsxFileName$3,
				lineNumber: 71,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "relative z-10 flex items-center justify-between gap-3 flex-wrap",
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
					className: `inline-flex items-center gap-1.5 rounded-lg bg-[#f59e0b]/15 border border-[#f59e0b]/35 px-2.5 py-0.5 font-black text-[#f59e0b] animate-segment-badge ${isKiosk ? "text-sm px-3 py-1" : "text-[11px]"}`,
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Sparkles, { className: isKiosk ? "size-4" : "size-3" }, void 0, false, {
						fileName: _jsxFileName$3,
						lineNumber: 86,
						columnNumber: 11
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: currentSlogan.badge }, void 0, false, {
						fileName: _jsxFileName$3,
						lineNumber: 87,
						columnNumber: 11
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$3,
					lineNumber: 81,
					columnNumber: 9
				}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex items-center gap-1.5",
					"aria-hidden": "true",
					children: slogans.map((s, idx) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { className: `h-1 rounded-full transition-all duration-500 ${idx === activeIdx % slogans.length ? "w-7 bg-[#f59e0b]" : "w-2.5 bg-slate-700"}` }, s.id, false, {
						fileName: _jsxFileName$3,
						lineNumber: 92,
						columnNumber: 13
					}, this))
				}, void 0, false, {
					fileName: _jsxFileName$3,
					lineNumber: 90,
					columnNumber: 9
				}, this)]
			}, `head-${product.sku}-${currentSlogan.id}`, true, {
				fileName: _jsxFileName$3,
				lineNumber: 77,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
				className: `relative z-10 font-black text-white leading-snug animate-segment-headline ${isKiosk ? "text-2xl xl:text-3xl" : isWidescreen ? "text-xl xl:text-2xl" : "text-base sm:text-lg"}`,
				children: renderHighlightedMarketingText(currentSlogan.headlineSegment)
			}, `title-${product.sku}-${currentSlogan.id}`, false, {
				fileName: _jsxFileName$3,
				lineNumber: 105,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
				className: `relative z-10 text-slate-200 leading-relaxed animate-segment-body ${isKiosk ? "text-lg xl:text-xl" : isWidescreen ? "text-sm xl:text-base" : "text-xs sm:text-sm"}`,
				children: renderHighlightedMarketingText(currentSlogan.bodySegment)
			}, `body-${product.sku}-${currentSlogan.id}`, false, {
				fileName: _jsxFileName$3,
				lineNumber: 119,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: `relative z-10 pt-2 border-t border-white/10 flex items-center justify-between gap-2 text-emerald-300 font-bold animate-segment-accent ${isKiosk ? "text-sm xl:text-base" : "text-[11px] sm:text-xs"}`,
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
					className: "inline-flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { className: "size-1.5 rounded-full bg-[#047857] ring-2 ring-emerald-400/40" }, void 0, false, {
						fileName: _jsxFileName$3,
						lineNumber: 140,
						columnNumber: 11
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: currentSlogan.accentSegment }, void 0, false, {
						fileName: _jsxFileName$3,
						lineNumber: 141,
						columnNumber: 11
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$3,
					lineNumber: 139,
					columnNumber: 9
				}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
					className: "font-mono text-[10px] text-slate-400",
					children: [product.unitLabel, product.unitWeight ? ` · ${product.unitWeight}` : ""]
				}, void 0, true, {
					fileName: _jsxFileName$3,
					lineNumber: 143,
					columnNumber: 9
				}, this)]
			}, `accent-${product.sku}-${currentSlogan.id}`, true, {
				fileName: _jsxFileName$3,
				lineNumber: 133,
				columnNumber: 7
			}, this)
		]
	}, void 0, true, {
		fileName: _jsxFileName$3,
		lineNumber: 60,
		columnNumber: 5
	}, this);
}
var _jsxFileName$2 = "/app/applet/src/components/signage/LobbyTvView.tsx";
var SLIDE_TRANSITION_EFFECTS = [
	{
		id: "slide-push",
		label: "גלישה חלקה",
		className: "animate-slide-push"
	},
	{
		id: "zoom-depth",
		label: "זום עומק",
		className: "animate-zoom-depth"
	},
	{
		id: "shutter-wipe",
		label: "חשיפת וילון",
		className: "animate-shutter-wipe"
	},
	{
		id: "flip-perspective",
		label: "הטיית תלת-ממד",
		className: "animate-flip-perspective"
	},
	{
		id: "lift-rise",
		label: "עלייה רכה",
		className: "animate-lift-rise"
	}
];
var CANONICAL_ORIGIN = "https://tv-noa-three.vercel.app";
var NUMBER_UNIT_REGEX = /(\d+(?:[.,]\d+)?\s*(?:מ״ר|מ"ר|ק״ג|ק"ג|ס״מ|ס"מ|מ״מ|מ"מ|ליטר|דקות|שעות|ללוח|לוחות|לוח|שקים|שק|יח׳|%))/g;
function highlightNumbersAndUnits(text) {
	return text.split(NUMBER_UNIT_REGEX).map((part, idx) => {
		if (!part) return null;
		if (NUMBER_UNIT_REGEX.test(part)) {
			NUMBER_UNIT_REGEX.lastIndex = 0;
			return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
				className: "text-[#f59e0b] font-black",
				children: part
			}, idx, false, {
				fileName: _jsxFileName$2,
				lineNumber: 95,
				columnNumber: 9
			}, this);
		}
		NUMBER_UNIT_REGEX.lastIndex = 0;
		return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(import_react.Fragment, { children: part }, idx, false, {
			fileName: _jsxFileName$2,
			lineNumber: 101,
			columnNumber: 12
		}, this);
	});
}
function useCountUpValue(targetNumber, triggerKey) {
	const [value, setValue] = (0, import_react.useState)(targetNumber);
	(0, import_react.useEffect)(() => {
		if (targetNumber === null || !Number.isFinite(targetNumber) || targetNumber <= 0) {
			setValue(targetNumber);
			return;
		}
		let frameId = 0;
		const durationMs = 750;
		const start = performance.now();
		const tick = (now) => {
			const elapsed = now - start;
			const ratio = Math.min(1, elapsed / durationMs);
			const nextVal = targetNumber * (1 - Math.pow(1 - ratio, 3));
			setValue(Number.isInteger(targetNumber) ? Math.round(nextVal) : Number(nextVal.toFixed(1)));
			if (ratio < 1) frameId = requestAnimationFrame(tick);
		};
		setValue(0);
		frameId = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frameId);
	}, [targetNumber, triggerKey]);
	return value;
}
function parseFirstNumber(raw) {
	if (!raw) return null;
	const m = raw.match(/\d+(?:[.,]\d+)?/);
	if (!m) return null;
	const num = Number(m[0].replace(",", "."));
	return Number.isFinite(num) ? num : null;
}
function Kiosk1920SlideStage({ currentProduct, currentIndex, totalProducts, slideDurationSec, progress, selectedScreen, isClient, qrUrl }) {
	const slideKey = `${currentProduct.sku}-${currentIndex}`;
	const marketingPhrase = (0, import_react.useMemo)(() => extractKioskMarketingPhrase(currentProduct), [currentProduct]);
	const animatedCoverage = useCountUpValue(typeof currentProduct.coveragePerUnitM2 === "number" && currentProduct.coveragePerUnitM2 > 0 ? currentProduct.coveragePerUnitM2 : parseFirstNumber(currentProduct.coverageNote), slideKey);
	const animatedDrying = useCountUpValue(parseFirstNumber(currentProduct.dryingTime), slideKey);
	const animatedWeight = useCountUpValue(typeof currentProduct.unitWeightKg === "number" && currentProduct.unitWeightKg > 0 ? currentProduct.unitWeightKg : parseFirstNumber(currentProduct.unitWeight), slideKey);
	const coverageDisplay = animatedCoverage !== null ? `${animatedCoverage} מ״ר ל${currentProduct.unitLabel}` : currentProduct.coverageNote || `עבודה יעילה ל${currentProduct.unitLabel}`;
	const dryingDisplay = currentProduct.dryingTime ? animatedDrying !== null ? currentProduct.dryingTime.replace(/\d+(?:[.,]\d+)?/, String(animatedDrying)) : currentProduct.dryingTime : currentProduct.openTime || "ייבוש מהיר בשטח";
	const weightDisplay = animatedWeight !== null ? `${currentProduct.unitLabel} · ${animatedWeight} ק״ג` : currentProduct.unitWeight || currentProduct.unitLabel;
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		dir: "rtl",
		className: "fixed inset-0 w-screen h-screen bg-[#0f172a] text-white flex flex-col justify-between overflow-hidden select-none cursor-none font-sans z-50",
		children: [
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "w-full h-2 bg-slate-900 overflow-hidden shrink-0",
				children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "h-full bg-gradient-to-r from-[#f59e0b] via-amber-400 to-[#047857] transition-all duration-100 ease-linear",
					style: { width: `${progress}%` }
				}, void 0, false, {
					fileName: _jsxFileName$2,
					lineNumber: 210,
					columnNumber: 9
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName$2,
				lineNumber: 209,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("header", {
				className: "w-full px-10 py-4 flex items-center justify-between border-b border-white/10 bg-[#0f172a]/95 shrink-0",
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(SabanLogo, {
					size: "md",
					showTagline: true
				}, void 0, false, {
					fileName: _jsxFileName$2,
					lineNumber: 218,
					columnNumber: 9
				}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex items-center gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "rounded-2xl bg-[#047857]/20 border border-[#047857]/60 px-4 py-2 text-sm font-black text-emerald-300 flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ShieldCheck, { className: "size-4 text-[#047857]" }, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 222,
							columnNumber: 13
						}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: currentProduct.preferredWarehouse || "סניף החרש 10 (מחסן 4)" }, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 223,
							columnNumber: 13
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$2,
						lineNumber: 221,
						columnNumber: 11
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "font-mono text-base font-black bg-slate-950 text-[#f59e0b] border border-[#f59e0b]/40 px-4 py-2 rounded-2xl tabular-nums",
						children: [
							"מק״ט ",
							currentProduct.sku,
							" · ",
							currentIndex + 1,
							" / ",
							totalProducts
						]
					}, void 0, true, {
						fileName: _jsxFileName$2,
						lineNumber: 226,
						columnNumber: 11
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$2,
					lineNumber: 220,
					columnNumber: 9
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$2,
				lineNumber: 217,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("main", {
				className: "flex-1 px-10 py-6 grid grid-cols-12 gap-8 items-stretch min-h-0 overflow-hidden animate-in fade-in duration-700",
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "col-span-8 flex flex-col justify-between gap-5 min-h-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "animate-kiosk-stagger space-y-3",
							style: { animationDelay: "0ms" },
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "flex items-center gap-3 flex-wrap",
								children: [
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
										className: "rounded-xl bg-[#f59e0b] text-[#0f172a] px-3.5 py-1 text-sm font-black",
										children: currentProduct.category
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 244,
										columnNumber: 15
									}, this),
									currentProduct.brand && /* @__PURE__ */ (void 0)("span", {
										className: "rounded-xl bg-slate-800 border border-slate-700 text-slate-200 px-3.5 py-1 text-sm font-bold",
										children: currentProduct.brand
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 248,
										columnNumber: 17
									}, this),
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
										className: "rounded-xl bg-[#047857] text-white px-4 py-1 text-sm font-black",
										children: "זמין לאיסוף מיידי בדלפק הקבלנים"
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 252,
										columnNumber: 15
									}, this)
								]
							}, void 0, true, {
								fileName: _jsxFileName$2,
								lineNumber: 243,
								columnNumber: 13
							}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h2", {
								className: "text-5xl xl:text-[5rem] 2xl:text-[6rem] font-black text-white leading-[1.05] tracking-tight line-clamp-2",
								children: currentProduct.name
							}, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 258,
								columnNumber: 13
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$2,
							lineNumber: 239,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "animate-kiosk-stagger",
							style: { animationDelay: "120ms" },
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
								className: "text-2xl xl:text-3xl font-bold text-slate-200 leading-snug mb-4",
								children: highlightNumbersAndUnits(marketingPhrase)
							}, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 268,
								columnNumber: 13
							}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ProductMarketingSloganOverlay, {
								product: currentProduct,
								variant: "kiosk"
							}, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 273,
								columnNumber: 13
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$2,
							lineNumber: 264,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "grid grid-cols-3 gap-4 animate-kiosk-stagger",
							style: { animationDelay: "240ms" },
							children: [
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
									className: "rounded-3xl bg-slate-900/90 border border-slate-700/80 p-5 flex items-center gap-4",
									children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
										className: "size-12 rounded-2xl bg-[#f59e0b]/15 border border-[#f59e0b]/40 text-[#f59e0b] flex items-center justify-center shrink-0",
										children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Ruler, { className: "size-6" }, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 283,
											columnNumber: 17
										}, this)
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 282,
										columnNumber: 15
									}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
											className: "text-xs font-bold text-slate-400 block",
											children: "כיסוי מוערך"
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 286,
											columnNumber: 17
										}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
											className: "text-xl font-black text-white tabular-nums truncate block",
											children: coverageDisplay
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 287,
											columnNumber: 17
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$2,
										lineNumber: 285,
										columnNumber: 15
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$2,
									lineNumber: 281,
									columnNumber: 13
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
									className: "rounded-3xl bg-slate-900/90 border border-slate-700/80 p-5 flex items-center gap-4",
									children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
										className: "size-12 rounded-2xl bg-[#047857]/20 border border-[#047857]/50 text-emerald-300 flex items-center justify-center shrink-0",
										children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Droplets, { className: "size-6" }, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 295,
											columnNumber: 17
										}, this)
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 294,
										columnNumber: 15
									}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
											className: "text-xs font-bold text-slate-400 block",
											children: "זמן ייבוש / עבודה"
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 298,
											columnNumber: 17
										}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
											className: "text-xl font-black text-white tabular-nums truncate block",
											children: dryingDisplay
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 299,
											columnNumber: 17
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$2,
										lineNumber: 297,
										columnNumber: 15
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$2,
									lineNumber: 293,
									columnNumber: 13
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
									className: "rounded-3xl bg-slate-900/90 border border-slate-700/80 p-5 flex items-center gap-4",
									children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
										className: "size-12 rounded-2xl bg-slate-800 border border-slate-600 text-[#f59e0b] flex items-center justify-center shrink-0",
										children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Package, { className: "size-6" }, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 307,
											columnNumber: 17
										}, this)
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 306,
										columnNumber: 15
									}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
											className: "text-xs font-bold text-slate-400 block",
											children: "אריזה ומידה"
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 310,
											columnNumber: 17
										}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
											className: "text-xl font-black text-white tabular-nums truncate block",
											children: weightDisplay
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 311,
											columnNumber: 17
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$2,
										lineNumber: 309,
										columnNumber: 15
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$2,
									lineNumber: 305,
									columnNumber: 13
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName$2,
							lineNumber: 277,
							columnNumber: 11
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$2,
					lineNumber: 238,
					columnNumber: 9
				}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "col-span-4 flex flex-col justify-between gap-5 min-h-0 animate-kiosk-stagger",
					style: { animationDelay: "360ms" },
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex-1 rounded-3xl bg-white border-4 border-slate-800 shadow-2xl overflow-hidden flex items-center justify-center p-6 min-h-0",
						children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("img", {
							src: currentProduct.image || "/assets/product-adhesive-bag.jpg",
							alt: currentProduct.name,
							referrerPolicy: "no-referrer",
							onError: (e) => {
								const target = e.currentTarget;
								if (!target.src.includes("/assets/product-adhesive-bag.jpg")) target.src = "/assets/product-adhesive-bag.jpg";
							},
							className: "max-h-full max-w-full object-contain animate-kiosk-ken-burns"
						}, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 325,
							columnNumber: 13
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$2,
						lineNumber: 324,
						columnNumber: 11
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "rounded-3xl bg-slate-900/95 border border-slate-700/80 p-5 flex items-center justify-between gap-4 shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "space-y-1.5 text-right",
							children: [
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
									className: "inline-flex items-center gap-1.5 text-xs font-black text-[#f59e0b]",
									children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(QrCode, { className: "size-4" }, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 342,
										columnNumber: 17
									}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "סרוק מהמדף למפרט והזמנה" }, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 343,
										columnNumber: 17
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$2,
									lineNumber: 341,
									columnNumber: 15
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
									className: "text-base font-black text-white leading-tight",
									children: "מחשבון מ״ר + הזמנה לליקוט בדלפק"
								}, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 345,
									columnNumber: 15
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
									className: "text-xs text-slate-400 font-mono",
									children: [
										selectedScreen,
										" · ",
										slideDurationSec,
										" שנ׳"
									]
								}, void 0, true, {
									fileName: _jsxFileName$2,
									lineNumber: 348,
									columnNumber: 15
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName$2,
							lineNumber: 340,
							columnNumber: 13
						}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "rounded-2xl bg-white p-2.5 shadow-xl shrink-0",
							children: isClient ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(QRCodeSVG, {
								value: qrUrl,
								size: 124,
								level: "Q",
								includeMargin: false
							}, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 355,
								columnNumber: 17
							}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "size-[124px] rounded-xl bg-slate-100 flex items-center justify-center",
								children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(QrCode, { className: "size-10 text-slate-400" }, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 358,
									columnNumber: 19
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 357,
								columnNumber: 17
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 353,
							columnNumber: 13
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$2,
						lineNumber: 339,
						columnNumber: 11
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$2,
					lineNumber: 320,
					columnNumber: 9
				}, this)]
			}, slideKey, true, {
				fileName: _jsxFileName$2,
				lineNumber: 233,
				columnNumber: 7
			}, this)
		]
	}, void 0, true, {
		fileName: _jsxFileName$2,
		lineNumber: 204,
		columnNumber: 5
	}, this);
}
function LobbyTvView({ mode, isKiosk = false, products, currentIndex, isLoading, isPaused, progress, selectedScreen, isClient, consecutiveProductCount, videoSettings, whatsappNumber = "972508860896", onTogglePause, onPrev, onNext, onSelectProduct, onExitWidescreen, onOpenWidescreen, onOpenVideoLibrary, onManualTriggerCommercial }) {
	const [jumpQuery, setJumpQuery] = (0, import_react.useState)("");
	const currentProduct = products[currentIndex] ?? products[0];
	const slideDurationSec = currentProduct?.displayDuration || 25;
	const currentTransition = SLIDE_TRANSITION_EFFECTS[currentIndex % SLIDE_TRANSITION_EFFECTS.length];
	const qrUrl = (0, import_react.useMemo)(() => {
		if (!currentProduct) return CANONICAL_ORIGIN;
		return `${isClient && typeof window !== "undefined" ? window.location.origin : CANONICAL_ORIGIN}/product/${encodeURIComponent(currentProduct.sku)}?source=lobby_qr&warehouse=auto&screen_id=${encodeURIComponent(selectedScreen)}`;
	}, [
		isClient,
		currentProduct,
		selectedScreen
	]);
	const windowedThumbs = (0, import_react.useMemo)(() => {
		if (products.length <= 10) return products.map((p, idx) => ({
			product: p,
			index: idx
		}));
		const items = [];
		const total = products.length;
		for (let offset = -4; offset <= 5; offset++) {
			const idx = (currentIndex + offset + total) % total;
			const p = products[idx];
			if (p) items.push({
				product: p,
				index: idx
			});
		}
		return items;
	}, [products, currentIndex]);
	const handleJumpSubmit = (e) => {
		e.preventDefault();
		const q = jumpQuery.trim().toLowerCase();
		if (!q) return;
		const foundIdx = products.findIndex((p) => p.sku.toLowerCase() === q || p.sku.toLowerCase().includes(q) || p.name.toLowerCase().includes(q));
		if (foundIdx >= 0) {
			onSelectProduct(foundIdx);
			setJumpQuery("");
		}
	};
	if (mode === "widescreen" && isKiosk && currentProduct && !isLoading) return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Kiosk1920SlideStage, {
		currentProduct,
		currentIndex,
		totalProducts: products.length,
		slideDurationSec,
		progress,
		selectedScreen,
		isClient,
		qrUrl
	}, void 0, false, {
		fileName: _jsxFileName$2,
		lineNumber: 440,
		columnNumber: 7
	}, this);
	if (mode === "widescreen") return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		dir: "rtl",
		className: `fixed inset-0 w-screen h-screen bg-[#0f172a] text-slate-100 flex flex-col justify-between overflow-hidden select-none font-sans z-50 ${isKiosk ? "cursor-none" : ""}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("header", {
				className: "w-full px-8 py-3.5 flex items-center justify-between border-b border-white/10 bg-[#0f172a]/95 backdrop-blur-md shadow-lg shrink-0",
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex items-center gap-5",
					children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(SabanLogo, {
						size: "md",
						showTagline: true
					}, void 0, false, {
						fileName: _jsxFileName$2,
						lineNumber: 463,
						columnNumber: 13
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName$2,
					lineNumber: 462,
					columnNumber: 11
				}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex items-center gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "hidden sm:flex items-center gap-2 bg-slate-900/90 border border-slate-700/80 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-300",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Clock, { className: "size-3.5 text-[#f59e0b]" }, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 468,
								columnNumber: 15
							}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: [
								"מעברון בעוד",
								" ",
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("strong", {
									className: "text-[#f59e0b]",
									children: Math.max(1, (videoSettings.videoIntervalSlides || 3) - consecutiveProductCount)
								}, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 471,
									columnNumber: 17
								}, this),
								" ",
								"שקופיות"
							] }, void 0, true, {
								fileName: _jsxFileName$2,
								lineNumber: 469,
								columnNumber: 15
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$2,
							lineNumber: 467,
							columnNumber: 13
						}, this),
						!isKiosk && /* @__PURE__ */ (void 0)(import_jsx_dev_runtime.Fragment, { children: [
							/* @__PURE__ */ (void 0)("button", {
								type: "button",
								onClick: onOpenVideoLibrary,
								className: "flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-white hover:text-[#f59e0b] bg-slate-800/80 hover:bg-slate-700 border border-slate-700 transition-colors cursor-pointer",
								children: [/* @__PURE__ */ (void 0)(Film, { className: "size-3.5 text-[#f59e0b]" }, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 485,
									columnNumber: 19
								}, this), /* @__PURE__ */ (void 0)("span", { children: "סרטונים" }, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 486,
									columnNumber: 19
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$2,
								lineNumber: 480,
								columnNumber: 17
							}, this),
							/* @__PURE__ */ (void 0)("button", {
								type: "button",
								onClick: onManualTriggerCommercial,
								className: "hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#f59e0b]/20 hover:bg-[#f59e0b]/30 text-[#f59e0b] border border-[#f59e0b]/40 transition-colors cursor-pointer",
								children: [/* @__PURE__ */ (void 0)(Play, { className: "size-3 fill-[#f59e0b]" }, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 494,
									columnNumber: 19
								}, this), /* @__PURE__ */ (void 0)("span", { children: "מעברון עכשיו" }, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 495,
									columnNumber: 19
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$2,
								lineNumber: 489,
								columnNumber: 17
							}, this),
							/* @__PURE__ */ (void 0)("button", {
								type: "button",
								onClick: onExitWidescreen,
								className: "flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors cursor-pointer",
								children: [/* @__PURE__ */ (void 0)(Minimize2, { className: "size-3.5" }, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 503,
									columnNumber: 19
								}, this), /* @__PURE__ */ (void 0)("span", { children: "יציאה" }, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 504,
									columnNumber: 19
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$2,
								lineNumber: 498,
								columnNumber: 17
							}, this)
						] }, void 0, true, {
							fileName: _jsxFileName$2,
							lineNumber: 479,
							columnNumber: 15
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "text-left font-mono text-xs font-bold bg-black text-[#f59e0b] border border-[#f59e0b]/30 px-3 py-1.5 rounded-xl tabular-nums",
							children: products.length > 0 ? `${currentIndex + 1} / ${products.length}` : "—"
						}, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 509,
							columnNumber: 13
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$2,
					lineNumber: 466,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$2,
				lineNumber: 461,
				columnNumber: 9
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "w-full h-1.5 bg-slate-800 overflow-hidden shrink-0",
				children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "h-full bg-gradient-to-r from-[#f59e0b] via-amber-400 to-[#047857] transition-all duration-100 ease-linear",
					style: { width: `${progress}%` }
				}, void 0, false, {
					fileName: _jsxFileName$2,
					lineNumber: 516,
					columnNumber: 11
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName$2,
				lineNumber: 515,
				columnNumber: 9
			}, this),
			(!currentProduct || isLoading) && /* @__PURE__ */ (void 0)("main", {
				className: "flex-1 flex flex-col items-center justify-center p-8 text-center bg-[#0f172a]",
				children: [/* @__PURE__ */ (void 0)("div", {
					className: "size-20 rounded-3xl bg-[#f59e0b]/10 text-[#f59e0b] flex items-center justify-center animate-pulse mb-6 border border-[#f59e0b]/30",
					children: /* @__PURE__ */ (void 0)(Package, { className: "size-10" }, void 0, false, {
						fileName: _jsxFileName$2,
						lineNumber: 525,
						columnNumber: 15
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName$2,
					lineNumber: 524,
					columnNumber: 13
				}, this), /* @__PURE__ */ (void 0)("h2", {
					className: "text-2xl font-black text-white",
					children: "טוען נתונים חיים ממילון לוגיסט..."
				}, void 0, false, {
					fileName: _jsxFileName$2,
					lineNumber: 527,
					columnNumber: 13
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$2,
				lineNumber: 523,
				columnNumber: 11
			}, this),
			currentProduct && !isLoading && /* @__PURE__ */ (void 0)("main", {
				className: `flex-1 px-8 py-5 grid grid-cols-12 gap-7 items-stretch min-h-0 overflow-hidden ${currentTransition.className} relative bg-[#0f172a]`,
				children: [/* @__PURE__ */ (void 0)("div", {
					className: "col-span-8 flex flex-col justify-between rounded-3xl border border-white/10 bg-[#121B2B] p-7 shadow-2xl relative overflow-hidden text-white",
					children: [
						/* @__PURE__ */ (void 0)("div", {
							className: "flex items-center justify-between gap-4",
							children: [/* @__PURE__ */ (void 0)("div", {
								className: "flex items-center gap-3 text-xs text-slate-300",
								children: [
									/* @__PURE__ */ (void 0)("span", {
										className: "font-bold text-[#f59e0b]",
										children: currentProduct.category
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 539,
										columnNumber: 19
									}, this),
									/* @__PURE__ */ (void 0)("span", { children: "·" }, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 540,
										columnNumber: 19
									}, this),
									/* @__PURE__ */ (void 0)("span", { children: currentProduct.preferredWarehouse }, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 541,
										columnNumber: 19
									}, this)
								]
							}, void 0, true, {
								fileName: _jsxFileName$2,
								lineNumber: 538,
								columnNumber: 17
							}, this), /* @__PURE__ */ (void 0)("span", {
								className: "font-mono text-sm bg-[#f59e0b] text-[#0f172a] px-3 py-1 rounded-xl font-black",
								children: ["מק״ט: ", currentProduct.sku]
							}, void 0, true, {
								fileName: _jsxFileName$2,
								lineNumber: 544,
								columnNumber: 17
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$2,
							lineNumber: 537,
							columnNumber: 15
						}, this),
						/* @__PURE__ */ (void 0)("div", {
							className: "my-auto grid grid-cols-12 gap-7 items-center py-3",
							children: [/* @__PURE__ */ (void 0)("div", {
								className: "col-span-5 flex items-center justify-center p-6 rounded-2xl bg-white border border-white/10 shadow-2xl min-h-[280px] overflow-hidden",
								children: /* @__PURE__ */ (void 0)("img", {
									src: currentProduct.image || "/assets/product-adhesive-bag.jpg",
									alt: currentProduct.name,
									referrerPolicy: "no-referrer",
									onError: (e) => {
										const target = e.currentTarget;
										if (!target.src.includes("/assets/product-adhesive-bag.jpg")) target.src = "/assets/product-adhesive-bag.jpg";
									},
									className: "max-h-[260px] w-auto object-contain animate-kiosk-ken-burns"
								}, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 551,
									columnNumber: 19
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 550,
								columnNumber: 17
							}, this), /* @__PURE__ */ (void 0)("div", {
								className: "col-span-7 space-y-4",
								children: [
									/* @__PURE__ */ (void 0)("h2", {
										className: "text-3xl lg:text-4xl font-black text-white leading-tight",
										children: currentProduct.name
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 566,
										columnNumber: 19
									}, this),
									currentProduct.slangKeywords && /* @__PURE__ */ (void 0)("p", {
										className: "text-sm text-slate-300 leading-relaxed line-clamp-2",
										children: currentProduct.slangKeywords
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 571,
										columnNumber: 21
									}, this),
									/* @__PURE__ */ (void 0)(ProductMarketingSloganOverlay, {
										product: currentProduct,
										variant: "widescreen"
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 577,
										columnNumber: 19
									}, this)
								]
							}, void 0, true, {
								fileName: _jsxFileName$2,
								lineNumber: 565,
								columnNumber: 17
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$2,
							lineNumber: 549,
							columnNumber: 15
						}, this),
						/* @__PURE__ */ (void 0)("div", {
							className: "grid grid-cols-3 gap-3 pt-3 border-t border-white/10",
							children: [
								/* @__PURE__ */ (void 0)("div", {
									className: "rounded-2xl bg-[#0f172a]/80 border border-white/10 p-3 text-center",
									children: [/* @__PURE__ */ (void 0)("span", {
										className: "text-xs text-slate-400 block",
										children: "יחידה ומשקל"
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 583,
										columnNumber: 19
									}, this), /* @__PURE__ */ (void 0)("span", {
										className: "text-base font-black text-white tabular-nums",
										children: [currentProduct.unitLabel, currentProduct.unitWeightKg ? ` · ${currentProduct.unitWeightKg} ק״ג` : ""]
									}, void 0, true, {
										fileName: _jsxFileName$2,
										lineNumber: 584,
										columnNumber: 19
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$2,
									lineNumber: 582,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ (void 0)("div", {
									className: "rounded-2xl bg-[#0f172a]/80 border border-white/10 p-3 text-center",
									children: [/* @__PURE__ */ (void 0)("span", {
										className: "text-xs text-slate-400 block",
										children: "סיווג פקדון"
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 590,
										columnNumber: 19
									}, this), /* @__PURE__ */ (void 0)("span", {
										className: "text-base font-black text-white truncate block",
										children: currentProduct.deposit || "ללא"
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 591,
										columnNumber: 19
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$2,
									lineNumber: 589,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ (void 0)("div", {
									className: "rounded-2xl bg-[#0f172a]/80 border border-white/10 p-3 text-center",
									children: [/* @__PURE__ */ (void 0)("span", {
										className: "text-xs text-slate-400 block",
										children: "מחסן איסוף"
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 596,
										columnNumber: 19
									}, this), /* @__PURE__ */ (void 0)("span", {
										className: "text-base font-black text-white truncate block",
										children: currentProduct.preferredWarehouse
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 597,
										columnNumber: 19
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$2,
									lineNumber: 595,
									columnNumber: 17
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName$2,
							lineNumber: 581,
							columnNumber: 15
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$2,
					lineNumber: 536,
					columnNumber: 13
				}, this), /* @__PURE__ */ (void 0)("div", {
					className: "col-span-4 flex flex-col justify-between rounded-3xl border border-white/10 bg-[#0f172a] p-7 text-center text-white",
					children: [
						/* @__PURE__ */ (void 0)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (void 0)("h3", {
								className: "text-2xl font-black text-white",
								children: "סרוק עכשיו למפרט מלא"
							}, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 606,
								columnNumber: 17
							}, this), /* @__PURE__ */ (void 0)("p", {
								className: "text-xs text-slate-400",
								children: "גישה ישירה למפרט טכני, פקדון והוספה להזמנה בוואטסאפ"
							}, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 607,
								columnNumber: 17
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$2,
							lineNumber: 605,
							columnNumber: 15
						}, this),
						/* @__PURE__ */ (void 0)("div", {
							className: "my-auto flex flex-col items-center justify-center",
							children: [/* @__PURE__ */ (void 0)("div", {
								className: "rounded-3xl bg-white p-5 shadow-2xl flex items-center justify-center",
								children: isClient ? /* @__PURE__ */ (void 0)(QRCodeSVG, {
									value: qrUrl,
									size: 220,
									level: "Q",
									includeMargin: false
								}, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 615,
									columnNumber: 21
								}, this) : /* @__PURE__ */ (void 0)("div", {
									className: "size-[220px] rounded-2xl bg-neutral-100 flex items-center justify-center",
									children: /* @__PURE__ */ (void 0)(QrCode, { className: "size-16 opacity-40" }, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 618,
										columnNumber: 23
									}, this)
								}, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 617,
									columnNumber: 21
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 613,
								columnNumber: 17
							}, this), /* @__PURE__ */ (void 0)("span", {
								className: "text-xs text-[#f59e0b] mt-3 font-mono font-bold",
								children: [
									"מק״ט ",
									currentProduct.sku,
									" · ",
									selectedScreen
								]
							}, void 0, true, {
								fileName: _jsxFileName$2,
								lineNumber: 622,
								columnNumber: 17
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$2,
							lineNumber: 612,
							columnNumber: 15
						}, this),
						/* @__PURE__ */ (void 0)("div", {
							className: "rounded-2xl bg-[#121B2B] border border-white/10 p-3.5 text-right flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ (void 0)("div", {
								className: "flex items-center gap-2.5",
								children: [/* @__PURE__ */ (void 0)(NoaAvatar, {
									size: 36,
									showOnlineStatus: true
								}, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 629,
									columnNumber: 19
								}, this), /* @__PURE__ */ (void 0)("div", { children: [/* @__PURE__ */ (void 0)("p", {
									className: "text-xs font-bold text-white",
									children: "נועה · שירות סבן"
								}, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 631,
									columnNumber: 21
								}, this), /* @__PURE__ */ (void 0)("p", {
									className: "text-[11px] text-emerald-400",
									children: "מחוברת בדלפק"
								}, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 632,
									columnNumber: 21
								}, this)] }, void 0, true, {
									fileName: _jsxFileName$2,
									lineNumber: 630,
									columnNumber: 19
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$2,
								lineNumber: 628,
								columnNumber: 17
							}, this), /* @__PURE__ */ (void 0)("a", {
								href: whatsappLink(`שלום, אני מול מסך השילוט לגבי ${currentProduct.name} (מק״ט ${currentProduct.sku}).`, whatsappNumber),
								target: "_blank",
								rel: "noreferrer",
								className: "px-3 py-1.5 rounded-xl bg-[#047857] text-white text-xs font-bold flex items-center gap-1",
								children: [/* @__PURE__ */ (void 0)(MessageCircle, { className: "size-3.5" }, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 644,
									columnNumber: 19
								}, this), /* @__PURE__ */ (void 0)("span", { children: "וואטסאפ" }, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 645,
									columnNumber: 19
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$2,
								lineNumber: 635,
								columnNumber: 17
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$2,
							lineNumber: 627,
							columnNumber: 15
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$2,
					lineNumber: 604,
					columnNumber: 13
				}, this)]
			}, currentProduct.sku + "-" + currentIndex, true, {
				fileName: _jsxFileName$2,
				lineNumber: 532,
				columnNumber: 11
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("footer", {
				className: "w-full px-8 py-2.5 bg-[#070D18] text-slate-300 border-t border-white/10 flex items-center justify-between text-xs shrink-0",
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
					className: "font-bold text-white",
					children: "ח. סבן (1994) בע״מ • סניף החרש 10: 09-7402575 • סניף התלמיד 6: 09-7602010"
				}, void 0, false, {
					fileName: _jsxFileName$2,
					lineNumber: 653,
					columnNumber: 11
				}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
					className: "text-slate-400 tabular-nums",
					children: [
						"מוצר ",
						currentIndex + 1,
						" מתוך ",
						products.length,
						" (",
						slideDurationSec,
						" שניות לשקופית)"
					]
				}, void 0, true, {
					fileName: _jsxFileName$2,
					lineNumber: 656,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$2,
				lineNumber: 652,
				columnNumber: 9
			}, this)
		]
	}, void 0, true, {
		fileName: _jsxFileName$2,
		lineNumber: 455,
		columnNumber: 7
	}, this);
	if (!currentProduct || isLoading) return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("main", {
		className: "flex-1 max-w-7xl w-full mx-auto p-6 flex flex-col items-center justify-center min-h-[460px]",
		children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: "rounded-3xl border border-slate-200 bg-white p-10 max-w-md w-full text-center space-y-4 shadow-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "size-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto animate-pulse",
					children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Package, { className: "size-8" }, void 0, false, {
						fileName: _jsxFileName$2,
						lineNumber: 670,
						columnNumber: 13
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName$2,
					lineNumber: 669,
					columnNumber: 11
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h3", {
					className: "text-xl font-bold text-slate-900",
					children: "טוען קטלוג מוצרים מלא"
				}, void 0, false, {
					fileName: _jsxFileName$2,
					lineNumber: 672,
					columnNumber: 11
				}, this),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
					className: "text-sm text-slate-500",
					children: "שולף את כל המוצרים החיים מטאב מילון_לוגיסט ומאגר_מדיה..."
				}, void 0, false, {
					fileName: _jsxFileName$2,
					lineNumber: 673,
					columnNumber: 11
				}, this)
			]
		}, void 0, true, {
			fileName: _jsxFileName$2,
			lineNumber: 668,
			columnNumber: 9
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$2,
		lineNumber: 667,
		columnNumber: 7
	}, this);
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("main", {
		className: "flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col justify-between gap-6",
		children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: `grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch ${currentTransition.className}`,
			children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "lg:col-span-7 flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm gap-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex items-center justify-between gap-3 flex-wrap",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex items-center gap-2 text-xs text-slate-600",
							children: [
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
									className: "font-bold text-slate-900",
									children: currentProduct.category
								}, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 691,
									columnNumber: 15
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "·" }, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 692,
									columnNumber: 15
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: currentProduct.preferredWarehouse }, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 693,
									columnNumber: 15
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName$2,
							lineNumber: 690,
							columnNumber: 13
						}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
								type: "button",
								onClick: onOpenWidescreen,
								className: "inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 px-3 py-1.5 text-xs font-bold cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Maximize2, { className: "size-3.5" }, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 702,
									columnNumber: 17
								}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "מסך רחב" }, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 703,
									columnNumber: 17
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$2,
								lineNumber: 697,
								columnNumber: 15
							}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
								className: "font-mono text-xs bg-[#0f172a] text-[#f59e0b] px-3 py-1.5 rounded-xl font-bold",
								children: ["מק״ט: ", currentProduct.sku]
							}, void 0, true, {
								fileName: _jsxFileName$2,
								lineNumber: 705,
								columnNumber: 15
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$2,
							lineNumber: 696,
							columnNumber: 13
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$2,
						lineNumber: 689,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "grid grid-cols-1 sm:grid-cols-12 gap-6 items-center",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "sm:col-span-5 flex items-center justify-center p-5 rounded-2xl bg-[#f8fafc] border border-slate-200 min-h-[240px]",
							children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("img", {
								src: currentProduct.image || "/assets/product-adhesive-bag.jpg",
								alt: currentProduct.name,
								referrerPolicy: "no-referrer",
								onError: (e) => {
									const target = e.currentTarget;
									if (!target.src.includes("/assets/product-adhesive-bag.jpg")) target.src = "/assets/product-adhesive-bag.jpg";
								},
								className: "max-h-56 w-auto object-contain"
							}, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 713,
								columnNumber: 15
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 712,
							columnNumber: 13
						}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "sm:col-span-7 space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h2", {
									className: "text-2xl sm:text-3xl font-bold text-[#0f172a] leading-tight",
									children: currentProduct.name
								}, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 728,
									columnNumber: 15
								}, this),
								currentProduct.slangKeywords && /* @__PURE__ */ (void 0)("p", {
									className: "text-sm text-slate-600 leading-relaxed line-clamp-2",
									children: currentProduct.slangKeywords
								}, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 732,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ProductMarketingSloganOverlay, {
									product: currentProduct,
									variant: "tv"
								}, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 738,
									columnNumber: 15
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName$2,
							lineNumber: 727,
							columnNumber: 13
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$2,
						lineNumber: 711,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "grid grid-cols-2 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100",
						children: [
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "rounded-2xl bg-[#f8fafc] border border-slate-200 p-3 text-center",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
									className: "text-[11px] text-slate-500 block",
									children: "יחידה ומשקל"
								}, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 744,
									columnNumber: 15
								}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
									className: "text-sm font-bold text-slate-900 tabular-nums",
									children: [currentProduct.unitLabel, currentProduct.unitWeightKg ? ` · ${currentProduct.unitWeightKg} ק״ג` : ""]
								}, void 0, true, {
									fileName: _jsxFileName$2,
									lineNumber: 745,
									columnNumber: 15
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$2,
								lineNumber: 743,
								columnNumber: 13
							}, this),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "rounded-2xl bg-[#f8fafc] border border-slate-200 p-3 text-center",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
									className: "text-[11px] text-slate-500 block",
									children: "אריזה ופיקדון"
								}, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 752,
									columnNumber: 15
								}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
									className: "text-sm font-bold text-slate-900 truncate block",
									children: currentProduct.deposit || "ללא"
								}, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 753,
									columnNumber: 15
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$2,
								lineNumber: 751,
								columnNumber: 13
							}, this),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "col-span-2 sm:col-span-1 rounded-2xl bg-[#f8fafc] border border-slate-200 p-3 text-center",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
									className: "text-[11px] text-slate-500 block",
									children: "שיבוץ הובלה"
								}, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 759,
									columnNumber: 15
								}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
									className: "text-sm font-bold text-slate-900 truncate block",
									children: currentProduct.driver || "זמין במלאי"
								}, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 760,
									columnNumber: 15
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$2,
								lineNumber: 758,
								columnNumber: 13
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$2,
						lineNumber: 742,
						columnNumber: 11
					}, this),
					currentProduct.techSpec && /* @__PURE__ */ (void 0)("div", {
						className: "rounded-2xl bg-slate-900 text-slate-100 p-3.5 flex items-center justify-between gap-3 flex-wrap",
						children: [/* @__PURE__ */ (void 0)("p", {
							className: "text-xs text-slate-200 line-clamp-2 flex-1",
							children: [/* @__PURE__ */ (void 0)("strong", {
								className: "text-[#f59e0b] ml-1.5",
								children: "מפרט טכני:"
							}, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 769,
								columnNumber: 17
							}, this), currentProduct.techSpec]
						}, void 0, true, {
							fileName: _jsxFileName$2,
							lineNumber: 768,
							columnNumber: 15
						}, this), /* @__PURE__ */ (void 0)("span", {
							className: "text-xs font-bold text-[#0f172a] bg-[#f59e0b] px-3 py-1 rounded-xl flex items-center gap-1 shrink-0",
							children: [/* @__PURE__ */ (void 0)(PhoneCall, { className: "size-3.5" }, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 773,
								columnNumber: 17
							}, this), /* @__PURE__ */ (void 0)("span", { children: "זמין בדלפק" }, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 774,
								columnNumber: 17
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$2,
							lineNumber: 772,
							columnNumber: 15
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$2,
						lineNumber: 767,
						columnNumber: 13
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$2,
				lineNumber: 688,
				columnNumber: 9
			}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "lg:col-span-5 flex flex-col justify-between rounded-3xl border border-slate-800 bg-[#0f172a] text-white p-6 sm:p-7 text-center gap-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "space-y-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "inline-flex items-center gap-1.5 text-xs font-bold text-[#f59e0b]",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(QrCode, { className: "size-4" }, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 784,
									columnNumber: 15
								}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "סריקה מהירה בנייד" }, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 785,
									columnNumber: 15
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$2,
								lineNumber: 783,
								columnNumber: 13
							}, this),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h3", {
								className: "text-xl sm:text-2xl font-bold text-white",
								children: "סרוק למפרט והזמנה ללא מחיר"
							}, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 787,
								columnNumber: 13
							}, this),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
								className: "text-xs text-slate-400",
								children: "כיוון מצלמה לקוד לגישה ישירה למפרט, פקדון והוספה לרשימת הוואטסאפ"
							}, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 788,
								columnNumber: 13
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$2,
						lineNumber: 782,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex flex-col items-center justify-center",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "rounded-3xl bg-white p-4 shadow-xl flex items-center justify-center",
							children: isClient ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(QRCodeSVG, {
								value: qrUrl,
								size: 200,
								level: "Q",
								includeMargin: false
							}, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 796,
								columnNumber: 17
							}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "size-[200px] rounded-2xl bg-neutral-100 flex items-center justify-center",
								children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(QrCode, { className: "size-14 opacity-40" }, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 799,
									columnNumber: 19
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 798,
								columnNumber: 17
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 794,
							columnNumber: 13
						}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
							className: "text-xs text-[#f59e0b] mt-3 font-mono font-bold",
							children: [
								"מק״ט: ",
								currentProduct.sku,
								" · ",
								selectedScreen
							]
						}, void 0, true, {
							fileName: _jsxFileName$2,
							lineNumber: 803,
							columnNumber: 13
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$2,
						lineNumber: 793,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "space-y-2.5 text-right",
						children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Link, {
							to: "/product/$sku",
							params: { sku: currentProduct.sku },
							className: "w-full h-12 rounded-2xl font-bold bg-[#047857] hover:bg-emerald-800 text-white flex items-center justify-center gap-2 transition-colors",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Smartphone, { className: "size-4" }, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 814,
								columnNumber: 15
							}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "פתח דף שילוט מוצר (QR)" }, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 815,
								columnNumber: 15
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$2,
							lineNumber: 809,
							columnNumber: 13
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$2,
						lineNumber: 808,
						columnNumber: 11
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$2,
				lineNumber: 781,
				columnNumber: 9
			}, this)]
		}, currentProduct.sku + "-" + currentIndex, true, {
			fileName: _jsxFileName$2,
			lineNumber: 683,
			columnNumber: 7
		}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: "flex flex-col gap-3 bg-white border border-slate-200 rounded-3xl p-4 shadow-xs",
			children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "flex items-center justify-between gap-3 flex-wrap",
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Button, {
							variant: "outline",
							size: "icon",
							onClick: onPrev,
							className: "size-10 rounded-xl",
							title: "שקופית קודמת",
							children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ArrowRight, { className: "size-4" }, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 832,
								columnNumber: 15
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 825,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Button, {
							variant: "outline",
							size: "icon",
							onClick: onTogglePause,
							className: "size-10 rounded-xl",
							title: isPaused ? "הפעל רוטציה אוטומטית" : "עצור רוטציה",
							children: isPaused ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Play, { className: "size-4 text-[#047857]" }, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 842,
								columnNumber: 27
							}, this) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Pause, { className: "size-4" }, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 842,
								columnNumber: 72
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 835,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Button, {
							variant: "outline",
							size: "icon",
							onClick: onNext,
							className: "size-10 rounded-xl",
							title: "שקופית הבאה",
							children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ArrowLeft, { className: "size-4" }, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 852,
								columnNumber: 15
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 845,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
							className: "text-xs font-bold text-slate-700 mr-2 tabular-nums",
							children: [
								"מוצר ",
								currentIndex + 1,
								" מתוך ",
								products.length,
								" (",
								slideDurationSec,
								" שניות לשקופית)"
							]
						}, void 0, true, {
							fileName: _jsxFileName$2,
							lineNumber: 855,
							columnNumber: 13
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$2,
					lineNumber: 824,
					columnNumber: 11
				}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("form", {
					onSubmit: handleJumpSubmit,
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "relative",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Search, { className: "size-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" }, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 862,
							columnNumber: 15
						}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
							type: "text",
							value: jumpQuery,
							onChange: (e) => setJumpQuery(e.target.value),
							placeholder: `קפוץ למק״ט מתוך ${products.length}...`,
							className: "h-9 w-48 sm:w-60 pr-8 pl-3 rounded-xl border border-slate-200 bg-[#f8fafc] text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#047857]"
						}, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 863,
							columnNumber: 15
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$2,
						lineNumber: 861,
						columnNumber: 13
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
						type: "submit",
						className: "h-9 px-3 rounded-xl bg-[#0f172a] text-white text-xs font-bold hover:bg-slate-800 cursor-pointer",
						children: "הצג"
					}, void 0, false, {
						fileName: _jsxFileName$2,
						lineNumber: 871,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$2,
					lineNumber: 860,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$2,
				lineNumber: 823,
				columnNumber: 9
			}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "flex items-center gap-2 overflow-x-auto py-1",
				children: windowedThumbs.map(({ product: p, index: idx }) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
					type: "button",
					onClick: () => onSelectProduct(idx),
					className: `flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors shrink-0 cursor-pointer ${idx === currentIndex ? "bg-[#0f172a] text-[#f59e0b] border-[#0f172a]" : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"}`,
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
						className: "font-mono tabular-nums",
						children: p.sku
					}, void 0, false, {
						fileName: _jsxFileName$2,
						lineNumber: 893,
						columnNumber: 15
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
						className: "truncate max-w-[110px]",
						children: p.name
					}, void 0, false, {
						fileName: _jsxFileName$2,
						lineNumber: 894,
						columnNumber: 15
					}, this)]
				}, `${p.sku}-${idx}`, true, {
					fileName: _jsxFileName$2,
					lineNumber: 883,
					columnNumber: 13
				}, this))
			}, void 0, false, {
				fileName: _jsxFileName$2,
				lineNumber: 881,
				columnNumber: 9
			}, this)]
		}, void 0, true, {
			fileName: _jsxFileName$2,
			lineNumber: 822,
			columnNumber: 7
		}, this)]
	}, void 0, true, {
		fileName: _jsxFileName$2,
		lineNumber: 682,
		columnNumber: 5
	}, this);
}
var GOOGLE_DRIVE_FOLDER_ID = "1wU24Ewz03bzCDga2UpYCo0EJqePbdDVf";
var DEFAULT_LOBBY_VIDEOS = [
	{
		id: "saban-builders",
		title: "ח. סבן • צי משאיות מנוף ואתר הבנייה",
		subtitle: "מרצדס מנוף 615-41-002 ואיסוזו פלטה 651-51-701 — ח. סבן (1994) בע״מ",
		category: "תדמית ומיתוג",
		videoSrc: "/videos/saban-builders.mp4",
		posterSrc: "/videos/saban-builders.jpg",
		durationSec: 12,
		branch: "סניף החרש 4 - מגרש ראשי",
		enabled: true,
		driveFileId: "1wU24Ewz03bzCDga2UpYCo0EJqePbdDVf_clip1",
		sourceType: "local",
		fallbackSrc: "/videos/saban-builders.mp4"
	},
	{
		id: "saban-app-splash",
		title: "מהפכת שירות בדלפק • אפליקציית סבן 2026",
		subtitle: "הזמנות קבלנים בלחיצה, מחשבוני כמויות וסגירת עגלות ישירות לדלפק",
		category: "אפליקציה ודיגיטל",
		videoSrc: "/videos/saban-app-splash.mp4",
		posterSrc: "/videos/saban-app-splash.jpg",
		durationSec: 10,
		branch: "כל הסניפים",
		enabled: true,
		driveFileId: "1wU24Ewz03bzCDga2UpYCo0EJqePbdDVf_clip2",
		sourceType: "local",
		fallbackSrc: "/videos/saban-app-splash.mp4"
	},
	{
		id: "saban-drywall",
		title: "מערכות גבס, שפכטל ובידוד מתקדם • אורבונד וסבן",
		subtitle: "לוחות גבס עמידי מים, צמר סלעים, פרופילי פלדה וברגי גבס בסניף התלמיד 6",
		category: "גבס ובידוד",
		videoSrc: "/videos/saban-drywall.mp4",
		posterSrc: "/videos/saban-drywall.jpg",
		durationSec: 14,
		branch: "סניף התלמיד 6 - אולם גבס וצבע",
		enabled: true,
		driveFileId: "1wU24Ewz03bzCDga2UpYCo0EJqePbdDVf_clip3",
		sourceType: "local",
		fallbackSrc: "/videos/saban-drywall.mp4"
	},
	{
		id: "saban-noa-ai",
		title: "הכירו את נועה • מוח שירות וייעוץ דיגיטלי חכם",
		subtitle: "ייעוץ מפרטים טכניים, חישוב כמויות מליטה ואיסוף עצמי מהיר",
		category: "שירות ודלפק",
		videoSrc: "/videos/saban-noa-ai.mp4",
		posterSrc: "/videos/saban-noa-ai.jpg",
		durationSec: 12,
		branch: "דלפק מכירות ושירות לקוחות",
		enabled: true,
		driveFileId: "1wU24Ewz03bzCDga2UpYCo0EJqePbdDVf_clip4",
		sourceType: "local",
		fallbackSrc: "/videos/saban-noa-ai.mp4"
	}
];
var SETTINGS_KEY = "saban_lobby_video_settings_v2";
var VIDEOS_STORAGE_KEY = "saban_lobby_videos_custom_v2";
var DEFAULT_VIDEO_SETTINGS = {
	enableVideoInterludes: true,
	videoIntervalSlides: 3,
	videoAudioMuted: true,
	autoSkipWhenEnded: true,
	aspectMode: "cover",
	adDurationSeconds: 12,
	googleDriveFolderId: GOOGLE_DRIVE_FOLDER_ID
};
function getStoredVideoSettings() {
	if (typeof window === "undefined") return DEFAULT_VIDEO_SETTINGS;
	try {
		const raw = localStorage.getItem(SETTINGS_KEY);
		if (!raw) return DEFAULT_VIDEO_SETTINGS;
		return {
			...DEFAULT_VIDEO_SETTINGS,
			...JSON.parse(raw)
		};
	} catch {
		return DEFAULT_VIDEO_SETTINGS;
	}
}
function saveStoredVideoSettings(settings) {
	if (typeof window === "undefined") return DEFAULT_VIDEO_SETTINGS;
	const updated = {
		...getStoredVideoSettings(),
		...settings
	};
	try {
		localStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
	} catch (err) {
		console.error("Failed saving video settings", err);
	}
	return updated;
}
function getStoredVideos() {
	if (typeof window === "undefined") return DEFAULT_LOBBY_VIDEOS;
	try {
		const raw = localStorage.getItem(VIDEOS_STORAGE_KEY);
		if (!raw) return DEFAULT_LOBBY_VIDEOS;
		const parsed = JSON.parse(raw);
		if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_LOBBY_VIDEOS;
		return parsed;
	} catch {
		return DEFAULT_LOBBY_VIDEOS;
	}
}
function saveStoredVideos(videos) {
	if (typeof window === "undefined") return;
	try {
		localStorage.setItem(VIDEOS_STORAGE_KEY, JSON.stringify(videos));
	} catch (err) {
		console.error("Failed saving stored videos", err);
	}
}
function addCustomUploadedVideo(video) {
	const all = getStoredVideos();
	const newItem = {
		...video,
		id: `custom-video-${Date.now()}`,
		isCustomUpload: true,
		addedAt: (/* @__PURE__ */ new Date()).toISOString()
	};
	saveStoredVideos([newItem, ...all]);
	return newItem;
}
function toggleVideoStatus(id) {
	const updated = getStoredVideos().map((v) => v.id === id ? {
		...v,
		enabled: !v.enabled
	} : v);
	saveStoredVideos(updated);
	return updated;
}
function resetVideosToDefault() {
	saveStoredVideos(DEFAULT_LOBBY_VIDEOS);
	return DEFAULT_LOBBY_VIDEOS;
}
/**
* Preload video element in memory for stutter-free playback transition
*/
function preloadVideo(src) {
	return new Promise((resolve) => {
		if (typeof window === "undefined") {
			resolve(false);
			return;
		}
		const video = document.createElement("video");
		video.preload = "auto";
		video.src = src;
		video.onloadeddata = () => resolve(true);
		video.onerror = () => resolve(false);
		setTimeout(() => resolve(false), 4e3);
	});
}
var _jsxFileName$1 = "/app/applet/src/components/signage/VideoLibraryDrawer.tsx";
var VideoLibraryDrawer = ({ isOpen, onClose, videos, settings, onUpdateVideos, onUpdateSettings, onPlayVideoNow }) => {
	const [activeTab, setActiveTab] = (0, import_react.useState)("library");
	const [uploadTitle, setUploadTitle] = (0, import_react.useState)("");
	const [uploadCategory, setUploadCategory] = (0, import_react.useState)("תדמית ומיתוג");
	const [uploadError, setUploadError] = (0, import_react.useState)(null);
	const [uploadSuccess, setUploadSuccess] = (0, import_react.useState)(null);
	if (!isOpen) return null;
	const handleToggle = (id) => {
		onUpdateVideos(toggleVideoStatus(id));
	};
	const handleCadenceChange = (val) => {
		onUpdateSettings(saveStoredVideoSettings({ videoIntervalSlides: val }));
	};
	const handleInterludesToggle = () => {
		onUpdateSettings(saveStoredVideoSettings({ enableVideoInterludes: !settings.enableVideoInterludes }));
	};
	const handleMuteToggle = () => {
		onUpdateSettings(saveStoredVideoSettings({ videoAudioMuted: !settings.videoAudioMuted }));
	};
	const handleAspectToggle = () => {
		onUpdateSettings(saveStoredVideoSettings({ aspectMode: settings.aspectMode === "cover" ? "contain" : "cover" }));
	};
	const handleResetDefaults = () => {
		if (confirm("האם לאפס את ספריית הוידאו לברירות המחדל של סבן?")) onUpdateVideos(resetVideosToDefault());
	};
	const handleFileUpload = (e) => {
		setUploadError(null);
		setUploadSuccess(null);
		const file = e.target.files?.[0];
		if (!file) return;
		if (!file.type.startsWith("video/")) {
			setUploadError("יש לבחור קובץ וידאו חוקי מסוג MP4 או WebM");
			return;
		}
		try {
			const objectUrl = URL.createObjectURL(file);
			const title = uploadTitle.trim() || file.name.replace(/\.[^/.]+$/, "");
			const newVideo = addCustomUploadedVideo({
				title,
				subtitle: `קובץ מקומי: ${file.name} (${Math.round(file.size / 1024 / 1024)}MB)`,
				category: uploadCategory,
				videoSrc: objectUrl,
				posterSrc: "/videos/saban-builders.jpg",
				durationSec: 8,
				branch: "סניף מקומי",
				enabled: true
			});
			onUpdateVideos([...videos, newVideo]);
			setUploadSuccess(`הקובץ "${title}" נוסף בהצלחה למאגר הווידאו!`);
			setUploadTitle("");
		} catch {
			setUploadError("שגיאה בטעינת קובץ הווידאו");
		}
	};
	const enabledCount = videos.filter((v) => v.enabled).length;
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		dir: "rtl",
		className: "fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 overflow-y-auto font-sans",
		children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: "relative w-full max-w-4xl rounded-3xl bg-white text-slate-900 shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]",
			children: [
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("header", {
					className: "px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "size-11 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center font-black shadow-xs",
							children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Film, { className: "size-6" }, void 0, false, {
								fileName: _jsxFileName$1,
								lineNumber: 138,
								columnNumber: 15
							}, void 0)
						}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 137,
							columnNumber: 13
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h2", {
								className: "text-xl font-black text-slate-950 tracking-tight",
								children: "ספריית וידאו שילוט לובי • ח. סבן"
							}, void 0, false, {
								fileName: _jsxFileName$1,
								lineNumber: 142,
								columnNumber: 17
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
								className: "rounded-full bg-slate-900 text-amber-400 px-2.5 py-0.5 text-xs font-bold",
								children: [enabledCount, " סרטונים פעילים"]
							}, void 0, true, {
								fileName: _jsxFileName$1,
								lineNumber: 145,
								columnNumber: 17
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$1,
							lineNumber: 141,
							columnNumber: 15
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
							className: "text-xs text-slate-600",
							children: "ניגון סרטוני תדמית מתוך התיקייה במסך מלא במעבר בין שקופיות מוצר"
						}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 149,
							columnNumber: 15
						}, void 0)] }, void 0, true, {
							fileName: _jsxFileName$1,
							lineNumber: 140,
							columnNumber: 13
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$1,
						lineNumber: 136,
						columnNumber: 11
					}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
						type: "button",
						onClick: onClose,
						className: "size-9 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 flex items-center justify-center transition-colors",
						children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(X, { className: "size-5" }, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 160,
							columnNumber: 13
						}, void 0)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 155,
						columnNumber: 11
					}, void 0)]
				}, void 0, true, {
					fileName: _jsxFileName$1,
					lineNumber: 135,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "px-6 pt-3 border-b border-slate-200 flex items-center gap-2 bg-white",
					children: [
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
							type: "button",
							onClick: () => setActiveTab("library"),
							className: `px-4 py-2.5 text-xs font-black rounded-t-xl border-b-2 flex items-center gap-2 transition-all ${activeTab === "library" ? "border-amber-500 text-slate-950 bg-amber-50/50" : "border-transparent text-slate-600 hover:text-slate-950"}`,
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Video, { className: "size-4 text-amber-600" }, void 0, false, {
								fileName: _jsxFileName$1,
								lineNumber: 175,
								columnNumber: 13
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: [
								"ספריית הסרטונים במאגר (",
								videos.length,
								")"
							] }, void 0, true, {
								fileName: _jsxFileName$1,
								lineNumber: 176,
								columnNumber: 13
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$1,
							lineNumber: 166,
							columnNumber: 11
						}, void 0),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
							type: "button",
							onClick: () => setActiveTab("settings"),
							className: `px-4 py-2.5 text-xs font-black rounded-t-xl border-b-2 flex items-center gap-2 transition-all ${activeTab === "settings" ? "border-amber-500 text-slate-950 bg-amber-50/50" : "border-transparent text-slate-600 hover:text-slate-950"}`,
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(SlidersVertical, { className: "size-4 text-amber-600" }, void 0, false, {
								fileName: _jsxFileName$1,
								lineNumber: 188,
								columnNumber: 13
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "הגדרות מעבר בין שקופיות" }, void 0, false, {
								fileName: _jsxFileName$1,
								lineNumber: 189,
								columnNumber: 13
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$1,
							lineNumber: 179,
							columnNumber: 11
						}, void 0),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
							type: "button",
							onClick: () => setActiveTab("upload"),
							className: `px-4 py-2.5 text-xs font-black rounded-t-xl border-b-2 flex items-center gap-2 transition-all ${activeTab === "upload" ? "border-amber-500 text-slate-950 bg-amber-50/50" : "border-transparent text-slate-600 hover:text-slate-950"}`,
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Upload, { className: "size-4 text-amber-600" }, void 0, false, {
								fileName: _jsxFileName$1,
								lineNumber: 201,
								columnNumber: 13
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "הוספת סרטון מקומי" }, void 0, false, {
								fileName: _jsxFileName$1,
								lineNumber: 202,
								columnNumber: 13
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$1,
							lineNumber: 192,
							columnNumber: 11
						}, void 0)
					]
				}, void 0, true, {
					fileName: _jsxFileName$1,
					lineNumber: 165,
					columnNumber: 9
				}, void 0),
				activeTab === "library" && /* @__PURE__ */ (void 0)("div", {
					className: "p-6 overflow-y-auto flex-1 space-y-4",
					children: [/* @__PURE__ */ (void 0)("div", {
						className: "rounded-2xl bg-amber-500/10 border border-amber-500/25 p-4 flex items-center justify-between gap-4",
						children: [/* @__PURE__ */ (void 0)("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ (void 0)(Sparkles, { className: "size-5 text-amber-600 shrink-0" }, void 0, false, {
								fileName: _jsxFileName$1,
								lineNumber: 211,
								columnNumber: 17
							}, void 0), /* @__PURE__ */ (void 0)("p", {
								className: "text-xs text-slate-800 leading-relaxed font-medium",
								children: [
									/* @__PURE__ */ (void 0)("strong", { children: "מצב פעיל:" }, void 0, false, {
										fileName: _jsxFileName$1,
										lineNumber: 213,
										columnNumber: 19
									}, void 0),
									" הסרטונים מנוגנים במסך מלא בין כל",
									" ",
									/* @__PURE__ */ (void 0)("strong", {
										className: "text-amber-700",
										children: [settings.videoIntervalSlides, " שקופיות מוצר"]
									}, void 0, true, {
										fileName: _jsxFileName$1,
										lineNumber: 214,
										columnNumber: 19
									}, void 0),
									". ניתן לבחור אילו סרטונים ייכללו בסבב או ללחוץ על \"נגן עכשיו\" להקרנה מיידית."
								]
							}, void 0, true, {
								fileName: _jsxFileName$1,
								lineNumber: 212,
								columnNumber: 17
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$1,
							lineNumber: 210,
							columnNumber: 15
						}, void 0), /* @__PURE__ */ (void 0)("button", {
							type: "button",
							onClick: handleResetDefaults,
							className: "shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 hover:text-slate-950 bg-white border border-slate-300 shadow-2xs",
							title: "אפס לסרטוני ברירת המחדל של סבן",
							children: [/* @__PURE__ */ (void 0)(RotateCcw, { className: "size-3.5" }, void 0, false, {
								fileName: _jsxFileName$1,
								lineNumber: 227,
								columnNumber: 17
							}, void 0), /* @__PURE__ */ (void 0)("span", { children: "איפוס" }, void 0, false, {
								fileName: _jsxFileName$1,
								lineNumber: 228,
								columnNumber: 17
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$1,
							lineNumber: 221,
							columnNumber: 15
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$1,
						lineNumber: 209,
						columnNumber: 13
					}, void 0), /* @__PURE__ */ (void 0)("div", {
						className: "grid grid-cols-1 md:grid-cols-2 gap-4",
						children: videos.map((vid) => /* @__PURE__ */ (void 0)("div", {
							className: `rounded-2xl border p-4 transition-all flex flex-col justify-between ${vid.enabled ? "border-slate-300 bg-white shadow-sm hover:border-amber-500" : "border-slate-200 bg-slate-50 opacity-60"}`,
							children: [/* @__PURE__ */ (void 0)("div", {
								className: "space-y-3",
								children: [/* @__PURE__ */ (void 0)("div", {
									className: "relative aspect-video rounded-xl overflow-hidden bg-slate-950 border border-slate-200 group",
									children: [
										/* @__PURE__ */ (void 0)("img", {
											src: vid.posterSrc,
											alt: vid.title,
											className: "w-full h-full object-cover transition-transform group-hover:scale-105 duration-500"
										}, void 0, false, {
											fileName: _jsxFileName$1,
											lineNumber: 245,
											columnNumber: 23
										}, void 0),
										/* @__PURE__ */ (void 0)("div", {
											className: "absolute inset-0 bg-slate-950/40 group-hover:bg-slate-950/20 transition-colors flex items-center justify-center",
											children: /* @__PURE__ */ (void 0)("button", {
												type: "button",
												onClick: () => {
													onPlayVideoNow(vid);
													onClose();
												},
												className: "size-12 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 active:scale-95",
												title: "הפעל סרטון זה במסך מלא",
												children: /* @__PURE__ */ (void 0)(Play, { className: "size-5 fill-slate-950 mr-0.5" }, void 0, false, {
													fileName: _jsxFileName$1,
													lineNumber: 260,
													columnNumber: 27
												}, void 0)
											}, void 0, false, {
												fileName: _jsxFileName$1,
												lineNumber: 251,
												columnNumber: 25
											}, void 0)
										}, void 0, false, {
											fileName: _jsxFileName$1,
											lineNumber: 250,
											columnNumber: 23
										}, void 0),
										/* @__PURE__ */ (void 0)("span", {
											className: "absolute bottom-2 left-2 rounded-md bg-slate-950/80 text-white font-mono text-[11px] font-bold px-2 py-0.5 backdrop-blur-xs",
											children: ["00:0", vid.durationSec]
										}, void 0, true, {
											fileName: _jsxFileName$1,
											lineNumber: 265,
											columnNumber: 23
										}, void 0),
										/* @__PURE__ */ (void 0)("span", {
											className: "absolute top-2 right-2 rounded-md bg-amber-500 text-slate-950 text-[10px] font-black px-2 py-0.5 shadow-xs",
											children: vid.category
										}, void 0, false, {
											fileName: _jsxFileName$1,
											lineNumber: 270,
											columnNumber: 23
										}, void 0)
									]
								}, void 0, true, {
									fileName: _jsxFileName$1,
									lineNumber: 244,
									columnNumber: 21
								}, void 0), /* @__PURE__ */ (void 0)("div", { children: [
									/* @__PURE__ */ (void 0)("h4", {
										className: "text-sm font-black text-slate-950",
										children: vid.title
									}, void 0, false, {
										fileName: _jsxFileName$1,
										lineNumber: 276,
										columnNumber: 23
									}, void 0),
									/* @__PURE__ */ (void 0)("p", {
										className: "text-xs text-slate-600 mt-1 leading-snug",
										children: vid.subtitle
									}, void 0, false, {
										fileName: _jsxFileName$1,
										lineNumber: 277,
										columnNumber: 23
									}, void 0),
									/* @__PURE__ */ (void 0)("span", {
										className: "text-[11px] text-slate-500 font-medium mt-1.5 block",
										children: ["מיקום: ", vid.branch]
									}, void 0, true, {
										fileName: _jsxFileName$1,
										lineNumber: 278,
										columnNumber: 23
									}, void 0)
								] }, void 0, true, {
									fileName: _jsxFileName$1,
									lineNumber: 275,
									columnNumber: 21
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$1,
								lineNumber: 242,
								columnNumber: 19
							}, void 0), /* @__PURE__ */ (void 0)("div", {
								className: "mt-4 pt-3 border-t border-slate-200 flex items-center justify-between",
								children: [/* @__PURE__ */ (void 0)("button", {
									type: "button",
									onClick: () => handleToggle(vid.id),
									className: `text-xs font-bold px-3 py-1.5 rounded-xl border flex items-center gap-1.5 transition-colors ${vid.enabled ? "bg-emerald-50 text-emerald-800 border-emerald-300" : "bg-slate-100 text-slate-600 border-slate-300"}`,
									children: [/* @__PURE__ */ (void 0)(CircleCheck, { className: "size-3.5" }, void 0, false, {
										fileName: _jsxFileName$1,
										lineNumber: 295,
										columnNumber: 23
									}, void 0), /* @__PURE__ */ (void 0)("span", { children: vid.enabled ? "פעיל ברוטציה" : "מושהה" }, void 0, false, {
										fileName: _jsxFileName$1,
										lineNumber: 296,
										columnNumber: 23
									}, void 0)]
								}, void 0, true, {
									fileName: _jsxFileName$1,
									lineNumber: 286,
									columnNumber: 21
								}, void 0), /* @__PURE__ */ (void 0)("button", {
									type: "button",
									onClick: () => {
										onPlayVideoNow(vid);
										onClose();
									},
									className: "text-xs font-black text-slate-900 hover:text-amber-600 flex items-center gap-1",
									children: [/* @__PURE__ */ (void 0)(MonitorPlay, { className: "size-3.5" }, void 0, false, {
										fileName: _jsxFileName$1,
										lineNumber: 307,
										columnNumber: 23
									}, void 0), /* @__PURE__ */ (void 0)("span", { children: "נגן עכשיו במסך מלא" }, void 0, false, {
										fileName: _jsxFileName$1,
										lineNumber: 308,
										columnNumber: 23
									}, void 0)]
								}, void 0, true, {
									fileName: _jsxFileName$1,
									lineNumber: 299,
									columnNumber: 21
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$1,
								lineNumber: 285,
								columnNumber: 19
							}, void 0)]
						}, vid.id, true, {
							fileName: _jsxFileName$1,
							lineNumber: 234,
							columnNumber: 17
						}, void 0))
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 232,
						columnNumber: 13
					}, void 0)]
				}, void 0, true, {
					fileName: _jsxFileName$1,
					lineNumber: 208,
					columnNumber: 11
				}, void 0),
				activeTab === "settings" && /* @__PURE__ */ (void 0)("div", {
					className: "p-6 overflow-y-auto flex-1 space-y-6",
					children: [
						/* @__PURE__ */ (void 0)("div", {
							className: "rounded-2xl border border-slate-200 p-4 bg-slate-50 flex items-center justify-between",
							children: [/* @__PURE__ */ (void 0)("div", { children: [/* @__PURE__ */ (void 0)("h4", {
								className: "text-sm font-black text-slate-950",
								children: "הפעלת סרטוני וידאו במסך שילוט הלובי"
							}, void 0, false, {
								fileName: _jsxFileName$1,
								lineNumber: 323,
								columnNumber: 17
							}, void 0), /* @__PURE__ */ (void 0)("p", {
								className: "text-xs text-slate-600 mt-0.5",
								children: "הקרנת סרטוני תדמית מרהיבים במסך מלא בין שקופיות המוצרים"
							}, void 0, false, {
								fileName: _jsxFileName$1,
								lineNumber: 326,
								columnNumber: 17
							}, void 0)] }, void 0, true, {
								fileName: _jsxFileName$1,
								lineNumber: 322,
								columnNumber: 15
							}, void 0), /* @__PURE__ */ (void 0)("button", {
								type: "button",
								onClick: handleInterludesToggle,
								className: `px-4 py-2 rounded-xl text-xs font-black transition-colors ${settings.enableVideoInterludes ? "bg-amber-500 text-slate-950 shadow-xs" : "bg-slate-200 text-slate-600"}`,
								children: settings.enableVideoInterludes ? "פעיל" : "כבוי"
							}, void 0, false, {
								fileName: _jsxFileName$1,
								lineNumber: 330,
								columnNumber: 15
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$1,
							lineNumber: 321,
							columnNumber: 13
						}, void 0),
						/* @__PURE__ */ (void 0)("div", {
							className: "space-y-3",
							children: [/* @__PURE__ */ (void 0)("label", {
								className: "text-xs font-black text-slate-900 block",
								children: "תדירות ניגון: כל כמה שקופיות מוצר יוצג סרטון במסך מלא?"
							}, void 0, false, {
								fileName: _jsxFileName$1,
								lineNumber: 345,
								columnNumber: 15
							}, void 0), /* @__PURE__ */ (void 0)("div", {
								className: "grid grid-cols-4 gap-3",
								children: [
									{
										value: 1,
										label: "כל שקופית אחת",
										desc: "סרטון אחרי כל מוצר"
									},
									{
										value: 2,
										label: "כל 2 שקופיות",
										desc: "ברירת המחדל המומלצת"
									},
									{
										value: 3,
										label: "כל 3 שקופיות",
										desc: "מרווח עדין ומאוזן"
									},
									{
										value: 4,
										label: "כל 4 שקופיות",
										desc: "דגש מקסימלי למוצרים"
									}
								].map((item) => /* @__PURE__ */ (void 0)("button", {
									type: "button",
									onClick: () => handleCadenceChange(item.value),
									className: `rounded-2xl p-4 border text-center transition-all ${settings.videoIntervalSlides === item.value ? "border-amber-500 bg-amber-50 text-slate-950 font-black shadow-xs ring-2 ring-amber-500/20" : "border-slate-200 bg-white hover:border-slate-300 text-slate-700"}`,
									children: [/* @__PURE__ */ (void 0)("span", {
										className: "text-base font-black block",
										children: item.label
									}, void 0, false, {
										fileName: _jsxFileName$1,
										lineNumber: 366,
										columnNumber: 21
									}, void 0), /* @__PURE__ */ (void 0)("span", {
										className: "text-[11px] text-slate-500 mt-1 block",
										children: item.desc
									}, void 0, false, {
										fileName: _jsxFileName$1,
										lineNumber: 367,
										columnNumber: 21
									}, void 0)]
								}, item.value, true, {
									fileName: _jsxFileName$1,
									lineNumber: 356,
									columnNumber: 19
								}, void 0))
							}, void 0, false, {
								fileName: _jsxFileName$1,
								lineNumber: 349,
								columnNumber: 15
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$1,
							lineNumber: 344,
							columnNumber: 13
						}, void 0),
						/* @__PURE__ */ (void 0)("div", {
							className: "rounded-2xl border border-slate-200 p-4 bg-white flex items-center justify-between",
							children: [/* @__PURE__ */ (void 0)("div", { children: [/* @__PURE__ */ (void 0)("h4", {
								className: "text-sm font-black text-slate-950",
								children: "מצב סאונד ברירת מחדל"
							}, void 0, false, {
								fileName: _jsxFileName$1,
								lineNumber: 376,
								columnNumber: 17
							}, void 0), /* @__PURE__ */ (void 0)("p", {
								className: "text-xs text-slate-600 mt-0.5",
								children: "השתקה אוטומטית מאפשרת ניגון רציף ואוטומטי בכל דפדפן ומסך לובי ללא חסימת Autoplay"
							}, void 0, false, {
								fileName: _jsxFileName$1,
								lineNumber: 377,
								columnNumber: 17
							}, void 0)] }, void 0, true, {
								fileName: _jsxFileName$1,
								lineNumber: 375,
								columnNumber: 15
							}, void 0), /* @__PURE__ */ (void 0)("button", {
								type: "button",
								onClick: handleMuteToggle,
								className: "flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-300 hover:bg-slate-50 transition-colors",
								children: settings.videoAudioMuted ? /* @__PURE__ */ (void 0)(import_jsx_dev_runtime.Fragment, { children: [/* @__PURE__ */ (void 0)(VolumeX, { className: "size-4 text-slate-600" }, void 0, false, {
									fileName: _jsxFileName$1,
									lineNumber: 389,
									columnNumber: 21
								}, void 0), /* @__PURE__ */ (void 0)("span", { children: "מושתק כברירת מחדל" }, void 0, false, {
									fileName: _jsxFileName$1,
									lineNumber: 390,
									columnNumber: 21
								}, void 0)] }, void 0, true, {
									fileName: _jsxFileName$1,
									lineNumber: 388,
									columnNumber: 19
								}, void 0) : /* @__PURE__ */ (void 0)(import_jsx_dev_runtime.Fragment, { children: [/* @__PURE__ */ (void 0)(Volume2, { className: "size-4 text-emerald-600" }, void 0, false, {
									fileName: _jsxFileName$1,
									lineNumber: 394,
									columnNumber: 21
								}, void 0), /* @__PURE__ */ (void 0)("span", { children: "סאונד פעיל" }, void 0, false, {
									fileName: _jsxFileName$1,
									lineNumber: 395,
									columnNumber: 21
								}, void 0)] }, void 0, true, {
									fileName: _jsxFileName$1,
									lineNumber: 393,
									columnNumber: 19
								}, void 0)
							}, void 0, false, {
								fileName: _jsxFileName$1,
								lineNumber: 382,
								columnNumber: 15
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$1,
							lineNumber: 374,
							columnNumber: 13
						}, void 0),
						/* @__PURE__ */ (void 0)("div", {
							className: "rounded-2xl border border-slate-200 p-4 bg-white flex items-center justify-between",
							children: [/* @__PURE__ */ (void 0)("div", { children: [/* @__PURE__ */ (void 0)("h4", {
								className: "text-sm font-black text-slate-950",
								children: "יחס מתיחה במסך מלא"
							}, void 0, false, {
								fileName: _jsxFileName$1,
								lineNumber: 404,
								columnNumber: 17
							}, void 0), /* @__PURE__ */ (void 0)("p", {
								className: "text-xs text-slate-600 mt-0.5",
								children: "מילוי מסך מלא (Cover) או שמירה על יחס המקור (Contain)"
							}, void 0, false, {
								fileName: _jsxFileName$1,
								lineNumber: 405,
								columnNumber: 17
							}, void 0)] }, void 0, true, {
								fileName: _jsxFileName$1,
								lineNumber: 403,
								columnNumber: 15
							}, void 0), /* @__PURE__ */ (void 0)("button", {
								type: "button",
								onClick: handleAspectToggle,
								className: "px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-300 hover:bg-slate-50 transition-colors",
								children: settings.aspectMode === "cover" ? "מילוי מסך מלא (Cover)" : "התאמת שוליים (Contain)"
							}, void 0, false, {
								fileName: _jsxFileName$1,
								lineNumber: 410,
								columnNumber: 15
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$1,
							lineNumber: 402,
							columnNumber: 13
						}, void 0)
					]
				}, void 0, true, {
					fileName: _jsxFileName$1,
					lineNumber: 319,
					columnNumber: 11
				}, void 0),
				activeTab === "upload" && /* @__PURE__ */ (void 0)("div", {
					className: "p-6 overflow-y-auto flex-1 space-y-5",
					children: /* @__PURE__ */ (void 0)("div", {
						className: "rounded-2xl bg-slate-50 border border-slate-200 p-6 text-center space-y-3",
						children: [
							/* @__PURE__ */ (void 0)("div", {
								className: "size-14 rounded-2xl bg-amber-500/20 text-amber-600 flex items-center justify-center mx-auto",
								children: /* @__PURE__ */ (void 0)(Upload, { className: "size-7" }, void 0, false, {
									fileName: _jsxFileName$1,
									lineNumber: 428,
									columnNumber: 17
								}, void 0)
							}, void 0, false, {
								fileName: _jsxFileName$1,
								lineNumber: 427,
								columnNumber: 15
							}, void 0),
							/* @__PURE__ */ (void 0)("h3", {
								className: "text-base font-black text-slate-950",
								children: "טעינת קובץ וידאו מקומי מהמחשב"
							}, void 0, false, {
								fileName: _jsxFileName$1,
								lineNumber: 430,
								columnNumber: 15
							}, void 0),
							/* @__PURE__ */ (void 0)("p", {
								className: "text-xs text-slate-600 max-w-md mx-auto",
								children: "בחר קובץ MP4 או WebM מהמחשב שלך. הקובץ יישמר במאגר המקומי ויוכל להשתלב ברוטציית מסכי השילוט של סבן."
							}, void 0, false, {
								fileName: _jsxFileName$1,
								lineNumber: 431,
								columnNumber: 15
							}, void 0),
							/* @__PURE__ */ (void 0)("div", {
								className: "max-w-md mx-auto space-y-3 pt-2",
								children: [
									/* @__PURE__ */ (void 0)("input", {
										type: "text",
										placeholder: "כותרת הסרטון (לדוגמה: מבצע טיט ורובה לחג)",
										value: uploadTitle,
										onChange: (e) => setUploadTitle(e.target.value),
										className: "w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:outline-hidden focus:border-amber-500"
									}, void 0, false, {
										fileName: _jsxFileName$1,
										lineNumber: 437,
										columnNumber: 17
									}, void 0),
									/* @__PURE__ */ (void 0)("select", {
										value: uploadCategory,
										onChange: (e) => setUploadCategory(e.target.value),
										className: "w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold focus:outline-hidden focus:border-amber-500 bg-white",
										children: [
											/* @__PURE__ */ (void 0)("option", {
												value: "תדמית ומיתוג",
												children: "תדמית ומיתוג"
											}, void 0, false, {
												fileName: _jsxFileName$1,
												lineNumber: 450,
												columnNumber: 19
											}, void 0),
											/* @__PURE__ */ (void 0)("option", {
												value: "אפליקציה ודיגיטל",
												children: "אפליקציה ודיגיטל"
											}, void 0, false, {
												fileName: _jsxFileName$1,
												lineNumber: 451,
												columnNumber: 19
											}, void 0),
											/* @__PURE__ */ (void 0)("option", {
												value: "גבס ובידוד",
												children: "גבס ובידוד"
											}, void 0, false, {
												fileName: _jsxFileName$1,
												lineNumber: 452,
												columnNumber: 19
											}, void 0),
											/* @__PURE__ */ (void 0)("option", {
												value: "שירות ודלפק",
												children: "שירות ודלפק"
											}, void 0, false, {
												fileName: _jsxFileName$1,
												lineNumber: 453,
												columnNumber: 19
											}, void 0),
											/* @__PURE__ */ (void 0)("option", {
												value: "מותאם אישית",
												children: "מותאם אישית"
											}, void 0, false, {
												fileName: _jsxFileName$1,
												lineNumber: 454,
												columnNumber: 19
											}, void 0)
										]
									}, void 0, true, {
										fileName: _jsxFileName$1,
										lineNumber: 445,
										columnNumber: 17
									}, void 0),
									/* @__PURE__ */ (void 0)("label", {
										className: "block cursor-pointer",
										children: [/* @__PURE__ */ (void 0)("span", {
											className: "w-full h-11 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-400 font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-xs",
											children: [/* @__PURE__ */ (void 0)(Video, { className: "size-4" }, void 0, false, {
												fileName: _jsxFileName$1,
												lineNumber: 459,
												columnNumber: 21
											}, void 0), /* @__PURE__ */ (void 0)("span", { children: "בחר קובץ MP4 / WebM להעלאה" }, void 0, false, {
												fileName: _jsxFileName$1,
												lineNumber: 460,
												columnNumber: 21
											}, void 0)]
										}, void 0, true, {
											fileName: _jsxFileName$1,
											lineNumber: 458,
											columnNumber: 19
										}, void 0), /* @__PURE__ */ (void 0)("input", {
											type: "file",
											accept: "video/mp4,video/webm,video/*",
											onChange: handleFileUpload,
											className: "hidden"
										}, void 0, false, {
											fileName: _jsxFileName$1,
											lineNumber: 462,
											columnNumber: 19
										}, void 0)]
									}, void 0, true, {
										fileName: _jsxFileName$1,
										lineNumber: 457,
										columnNumber: 17
									}, void 0)
								]
							}, void 0, true, {
								fileName: _jsxFileName$1,
								lineNumber: 436,
								columnNumber: 15
							}, void 0),
							uploadError && /* @__PURE__ */ (void 0)("div", {
								className: "flex items-center justify-center gap-2 text-xs font-bold text-red-600 pt-2",
								children: [/* @__PURE__ */ (void 0)(CircleAlert, { className: "size-4" }, void 0, false, {
									fileName: _jsxFileName$1,
									lineNumber: 473,
									columnNumber: 19
								}, void 0), /* @__PURE__ */ (void 0)("span", { children: uploadError }, void 0, false, {
									fileName: _jsxFileName$1,
									lineNumber: 474,
									columnNumber: 19
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$1,
								lineNumber: 472,
								columnNumber: 17
							}, void 0),
							uploadSuccess && /* @__PURE__ */ (void 0)("div", {
								className: "flex items-center justify-center gap-2 text-xs font-bold text-emerald-600 pt-2",
								children: [/* @__PURE__ */ (void 0)(CircleCheck, { className: "size-4" }, void 0, false, {
									fileName: _jsxFileName$1,
									lineNumber: 480,
									columnNumber: 19
								}, void 0), /* @__PURE__ */ (void 0)("span", { children: uploadSuccess }, void 0, false, {
									fileName: _jsxFileName$1,
									lineNumber: 481,
									columnNumber: 19
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$1,
								lineNumber: 479,
								columnNumber: 17
							}, void 0)
						]
					}, void 0, true, {
						fileName: _jsxFileName$1,
						lineNumber: 426,
						columnNumber: 13
					}, void 0)
				}, void 0, false, {
					fileName: _jsxFileName$1,
					lineNumber: 425,
					columnNumber: 11
				}, void 0),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("footer", {
					className: "px-6 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs text-slate-600",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
							className: "font-bold text-slate-900",
							children: "תיקיית מאגר מקומית:"
						}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 491,
							columnNumber: 13
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("code", {
							className: "bg-slate-200 px-2 py-0.5 rounded-md font-mono text-[11px] text-slate-800",
							children: "/public/videos/"
						}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 492,
							columnNumber: 13
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$1,
						lineNumber: 490,
						columnNumber: 11
					}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
						type: "button",
						onClick: onClose,
						className: "px-5 py-2 rounded-xl text-xs font-black bg-slate-900 text-white hover:bg-slate-800 transition-colors shadow-xs",
						children: "סגור וחזור למסך"
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 497,
						columnNumber: 11
					}, void 0)]
				}, void 0, true, {
					fileName: _jsxFileName$1,
					lineNumber: 489,
					columnNumber: 9
				}, void 0)
			]
		}, void 0, true, {
			fileName: _jsxFileName$1,
			lineNumber: 133,
			columnNumber: 7
		}, void 0)
	}, void 0, false, {
		fileName: _jsxFileName$1,
		lineNumber: 129,
		columnNumber: 5
	}, void 0);
};
var _jsxFileName = "/app/applet/src/routes/index.tsx";
var Route$5 = createFileRoute("/")({
	validateSearch: (search) => ({
		...typeof search["mode"] === "string" ? { mode: search["mode"] } : {},
		...typeof search["screen"] === "string" ? { screen: search["screen"] } : {},
		...typeof search["sku"] === "string" ? { sku: search["sku"] } : {},
		...typeof search["kiosk"] === "string" ? { kiosk: search["kiosk"] } : {}
	}),
	loader: async () => {
		try {
			const res = await getLobbyProducts();
			return {
				products: res.products,
				media: res.media,
				source: res.source,
				whatsappNumber: res.whatsappNumber
			};
		} catch {
			return {
				products: [],
				media: [],
				source: "fallback",
				whatsappNumber: "972508860896"
			};
		}
	},
	component: Index
});
var ARABIC_TO_HEBREW_TRIGGERS = [
	[/اسمنت|إسمنت/g, "מלט"],
	[/رمل/g, "חול"],
	[/جبس/g, "גבס"],
	[/صمغ|غراء/g, "דבק"],
	[/عزل/g, "איטום"],
	[/طوب|بلوك/g, "בלוק"],
	[/دهان|بويه/g, "צבע"],
	[/حديد/g, "ברזל"],
	[/برغي|مسامير/g, "בורג"],
	[/مرحبا|اهلا/g, ""]
];
function expandSearchQuery(raw) {
	let q = raw.trim().toLowerCase();
	for (const [pattern, replacement] of ARABIC_TO_HEBREW_TRIGGERS) if (pattern.test(q)) q = q.replace(pattern, replacement).trim();
	return q;
}
var PAGE_BATCH_SIZE = 48;
function Index() {
	const search = Route$5.useSearch();
	const loaderData = Route$5.useLoaderData();
	const directSku = normalizeSku(search.sku);
	const isKiosk = search.kiosk === "1";
	const initialMode = search.mode === "widescreen" ? "widescreen" : search.mode === "tv" ? "tv" : search.mode === "pos" ? "pos" : search.mode === "counter-display" ? "counter-display" : search.mode === "client" ? "client" : isKiosk ? "widescreen" : "catalog";
	const [viewMode, setViewMode] = (0, import_react.useState)(initialMode);
	const [products, setProducts] = (0, import_react.useState)(loaderData?.products || []);
	const [mediaItems, setMediaItems] = (0, import_react.useState)(loaderData?.media || []);
	const [dataSource, setDataSource] = (0, import_react.useState)(loaderData?.source || "sheets_gviz");
	const [whatsappNumber, setWhatsappNumber] = (0, import_react.useState)(loaderData?.whatsappNumber || "972508860896");
	const [isLoading, setIsLoading] = (0, import_react.useState)(!loaderData?.products?.length);
	const [isRefreshing, setIsRefreshing] = (0, import_react.useState)(false);
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [selectedCategory, setSelectedCategory] = (0, import_react.useState)("הכל");
	const [warehouseFilter, setWarehouseFilter] = (0, import_react.useState)("all");
	const [visibleCount, setVisibleCount] = (0, import_react.useState)(PAGE_BATCH_SIZE);
	const [addedSkuToast, setAddedSkuToast] = (0, import_react.useState)(null);
	const [failedImages, setFailedImages] = (0, import_react.useState)({});
	const [adminOpen, setAdminOpen] = (0, import_react.useState)(false);
	const [currentIndex, setCurrentIndex] = (0, import_react.useState)(0);
	const [isPaused, setIsPaused] = (0, import_react.useState)(false);
	const [progress, setProgress] = (0, import_react.useState)(0);
	const [selectedScreen] = (0, import_react.useState)(search.screen || "מסך לובי מרכזי");
	const [consecutiveProductCount, setConsecutiveProductCount] = (0, import_react.useState)(0);
	const [isCommercialActive, setIsCommercialActive] = (0, import_react.useState)(false);
	const [activeCommercialVideo, setActiveCommercialVideo] = (0, import_react.useState)(null);
	const [commercialIndex, setCommercialIndex] = (0, import_react.useState)(0);
	const [videoSettings, setVideoSettings] = (0, import_react.useState)(getStoredVideoSettings);
	const [videos, setVideos] = (0, import_react.useState)(getStoredVideos);
	const [videoLibraryOpen, setVideoLibraryOpen] = (0, import_react.useState)(false);
	const [isClient, setIsClient] = (0, import_react.useState)(false);
	const [customerCounterCount, setCustomerCounterCount] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		setIsClient(true);
	}, []);
	(0, import_react.useEffect)(() => {
		if (search.mode === "widescreen") setViewMode("widescreen");
		else if (search.mode === "tv") setViewMode("tv");
		else if (search.mode === "pos") setViewMode("pos");
		else if (search.mode === "counter-display") setViewMode("counter-display");
		else if (search.mode === "client") setViewMode("client");
		else if (search.mode === "catalog") setViewMode("catalog");
		else if (isKiosk) setViewMode("widescreen");
	}, [search.mode, isKiosk]);
	const fetchCatalogData = (0, import_react.useCallback)(async (forceRefresh = false, silent = false) => {
		try {
			if (forceRefresh && !silent) setIsRefreshing(true);
			const mod = await import("./lobby.functions-n0O-rwni.mjs").then((n) => n.r);
			const res = forceRefresh ? await mod.refreshLobbyCatalog() : await mod.getLobbyProducts();
			if (res?.products?.length) {
				setProducts(res.products);
				setDataSource(res.source);
			}
			if (res?.media) setMediaItems(res.media);
			if (res?.whatsappNumber) setWhatsappNumber(res.whatsappNumber);
		} catch (err) {
			if (!silent) console.error("Failed to load מילון_לוגיסט:", err);
		} finally {
			if (!silent) {
				setIsLoading(false);
				setIsRefreshing(false);
			}
		}
	}, []);
	(0, import_react.useEffect)(() => {
		fetchCatalogData(false, Boolean(loaderData?.products?.length));
		const refreshTimer = setInterval(() => {
			fetchCatalogData(false, true);
		}, 6e4);
		return () => clearInterval(refreshTimer);
	}, [fetchCatalogData, loaderData?.products?.length]);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		const pollCount = async () => {
			try {
				const res = await fetch("/api/counter-queue?view=customer");
				if (!res.ok) return;
				const data = await res.json();
				if (!cancelled && Array.isArray(data.orders)) setCustomerCounterCount(data.orders.length);
			} catch {}
		};
		pollCount();
		const timer = setInterval(() => void pollCount(), 5e3);
		return () => {
			cancelled = true;
			clearInterval(timer);
		};
	}, []);
	(0, import_react.useEffect)(() => {
		if (!isClient || !isKiosk && viewMode !== "widescreen" && viewMode !== "tv") return;
		let wakeLock = null;
		const acquire = async () => {
			try {
				const nav = navigator;
				if (nav.wakeLock?.request) wakeLock = await nav.wakeLock.request("screen");
			} catch {}
		};
		const handleVisibility = () => {
			if (document.visibilityState === "visible") acquire();
		};
		acquire();
		document.addEventListener("visibilitychange", handleVisibility);
		return () => {
			document.removeEventListener("visibilitychange", handleVisibility);
			wakeLock?.release?.().catch(() => {});
		};
	}, [
		isClient,
		isKiosk,
		viewMode
	]);
	const signageProducts = (0, import_react.useMemo)(() => {
		const valid = products.filter(isValidKioskProduct);
		if (isKiosk) {
			const withRealMedia = valid.filter((p) => p.hasRealImage);
			if (withRealMedia.length >= 3) return withRealMedia;
		}
		return valid.length > 0 ? valid : products;
	}, [products, isKiosk]);
	(0, import_react.useEffect)(() => {
		if (signageProducts.length > 0 && currentIndex >= signageProducts.length) setCurrentIndex(0);
	}, [signageProducts.length, currentIndex]);
	const currentProduct = (0, import_react.useMemo)(() => {
		if (!signageProducts.length) return products[0];
		return signageProducts[currentIndex] ?? signageProducts[0];
	}, [
		signageProducts,
		products,
		currentIndex
	]);
	const slideDurationSec = currentProduct?.displayDuration || 25;
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined") return;
		if (signageProducts.length > 1) {
			const nextProd = signageProducts[(currentIndex + 1) % signageProducts.length];
			if (nextProd?.image) {
				const img = new window.Image();
				img.referrerPolicy = "no-referrer";
				img.src = nextProd.image;
			}
		}
		const enabledVideos = videos.filter((v) => v.enabled);
		if (enabledVideos.length > 0) {
			const nextVid = enabledVideos[commercialIndex % enabledVideos.length];
			if (nextVid?.videoSrc) preloadVideo(nextVid.videoSrc);
		}
	}, [
		signageProducts,
		currentIndex,
		videos,
		commercialIndex
	]);
	(0, import_react.useEffect)(() => {
		if (isPaused || isCommercialActive || viewMode !== "tv" && viewMode !== "widescreen" || !signageProducts.length) return;
		const intervalMs = 100;
		const stepIncrement = intervalMs / (slideDurationSec * 1e3) * 100;
		const timer = setInterval(() => {
			setProgress((prev) => {
				if (prev >= 100) {
					setConsecutiveProductCount((oldCount) => {
						const nextCount = oldCount + 1;
						const threshold = videoSettings.videoIntervalSlides || 3;
						if (videoSettings.enableVideoInterludes && nextCount >= threshold) {
							const enabledVideos = videos.filter((v) => v.enabled);
							if (enabledVideos.length > 0) {
								const selectedVid = enabledVideos[commercialIndex % enabledVideos.length];
								setActiveCommercialVideo(selectedVid);
								setIsCommercialActive(true);
								setCommercialIndex((idx) => idx + 1);
								return 0;
							}
						}
						return nextCount;
					});
					setCurrentIndex((idx) => (idx + 1) % signageProducts.length);
					return 0;
				}
				return prev + stepIncrement;
			});
		}, intervalMs);
		return () => clearInterval(timer);
	}, [
		isPaused,
		isCommercialActive,
		slideDurationSec,
		signageProducts.length,
		viewMode,
		videoSettings.enableVideoInterludes,
		videoSettings.videoIntervalSlides,
		videos,
		commercialIndex
	]);
	const handleCommercialFinished = (0, import_react.useCallback)(() => {
		setIsCommercialActive(false);
		setActiveCommercialVideo(null);
		setProgress(0);
	}, []);
	const handleManualTriggerCommercial = (0, import_react.useCallback)(() => {
		const enabledVideos = videos.filter((v) => v.enabled);
		if (enabledVideos.length > 0) {
			const selectedVid = enabledVideos[commercialIndex % enabledVideos.length];
			setActiveCommercialVideo(selectedVid);
			setIsCommercialActive(true);
			setCommercialIndex((i) => i + 1);
			setConsecutiveProductCount(0);
		}
	}, [videos, commercialIndex]);
	const categoryList = (0, import_react.useMemo)(() => {
		const counts = /* @__PURE__ */ new Map();
		for (const p of products) {
			const cat = (p.category || "כללי").trim();
			counts.set(cat, (counts.get(cat) || 0) + 1);
		}
		return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).map(([name, count]) => ({
			name,
			count
		}));
	}, [products]);
	const filteredProducts = (0, import_react.useMemo)(() => {
		const tokens = expandSearchQuery(searchQuery).split(/\s+/).filter(Boolean);
		return products.filter((p) => {
			if (warehouseFilter !== "all" && p.branchType !== warehouseFilter) return false;
			if (selectedCategory !== "הכל" && p.category !== selectedCategory) return false;
			if (tokens.length === 0) return true;
			const haystack = `${p.sku} ${p.name} ${p.category} ${p.slangKeywords || ""} ${p.techSpec || ""}`.toLowerCase();
			return tokens.every((tok) => haystack.includes(tok));
		});
	}, [
		products,
		searchQuery,
		selectedCategory,
		warehouseFilter
	]);
	(0, import_react.useEffect)(() => {
		setVisibleCount(PAGE_BATCH_SIZE);
	}, [
		searchQuery,
		selectedCategory,
		warehouseFilter
	]);
	const visibleProducts = (0, import_react.useMemo)(() => filteredProducts.slice(0, visibleCount), [filteredProducts, visibleCount]);
	const handleAddProduct = (p) => {
		addItemToQrCart({
			sku: p.sku,
			name: p.name,
			unitLabel: p.unitLabel || "יח׳",
			...p.preferredWarehouse ? { warehouse: p.preferredWarehouse } : {},
			...p.deposit ? { deposit: p.deposit } : {},
			...typeof p.unitWeightKg === "number" ? { weightKg: p.unitWeightKg } : {},
			...p.image ? { image: p.image } : {}
		}, 1);
		setAddedSkuToast(p.sku);
		toast.success(`נוסף להזמנה: ${p.name}`, { description: `מק״ט ${p.sku}` });
		setTimeout(() => setAddedSkuToast((curr) => curr === p.sku ? null : curr), 1800);
	};
	if (directSku) return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Navigate, {
		to: "/product/$sku",
		params: { sku: directSku },
		replace: true
	}, void 0, false, {
		fileName: _jsxFileName,
		lineNumber: 445,
		columnNumber: 12
	}, this);
	if (viewMode === "widescreen") return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(import_jsx_dev_runtime.Fragment, { children: [
		isCommercialActive && activeCommercialVideo && /* @__PURE__ */ (void 0)(FullScreenVideoPlayer, {
			video: activeCommercialVideo,
			settings: videoSettings,
			onFinished: handleCommercialFinished,
			onClose: handleCommercialFinished
		}, void 0, false, {
			fileName: _jsxFileName,
			lineNumber: 453,
			columnNumber: 11
		}, this),
		!isKiosk && /* @__PURE__ */ (void 0)(VideoLibraryDrawer, {
			isOpen: videoLibraryOpen,
			onClose: () => setVideoLibraryOpen(false),
			videos,
			settings: videoSettings,
			onUpdateVideos: (v) => {
				setVideos(v);
				saveStoredVideos(v);
			},
			onUpdateSettings: (s) => {
				setVideoSettings(s);
				saveStoredVideoSettings(s);
			},
			onPlayVideoNow: (vid) => {
				setActiveCommercialVideo(vid);
				setIsCommercialActive(true);
				setIsPaused(true);
			}
		}, void 0, false, {
			fileName: _jsxFileName,
			lineNumber: 461,
			columnNumber: 11
		}, this),
		/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(LobbyTvView, {
			mode: "widescreen",
			isKiosk,
			products: signageProducts,
			currentIndex,
			isLoading,
			isPaused,
			progress,
			selectedScreen,
			isClient,
			consecutiveProductCount,
			videoSettings,
			whatsappNumber,
			onTogglePause: () => setIsPaused((p) => !p),
			onPrev: () => {
				setCurrentIndex((i) => (i - 1 + signageProducts.length) % Math.max(1, signageProducts.length));
				setProgress(0);
			},
			onNext: () => {
				setCurrentIndex((i) => (i + 1) % Math.max(1, signageProducts.length));
				setProgress(0);
			},
			onSelectProduct: (idx) => {
				setCurrentIndex(idx);
				setProgress(0);
			},
			onExitWidescreen: () => setViewMode("tv"),
			onOpenWidescreen: () => setViewMode("widescreen"),
			onOpenVideoLibrary: () => setVideoLibraryOpen(true),
			onManualTriggerCommercial: handleManualTriggerCommercial
		}, void 0, false, {
			fileName: _jsxFileName,
			lineNumber: 481,
			columnNumber: 9
		}, this)
	] }, void 0, true, {
		fileName: _jsxFileName,
		lineNumber: 451,
		columnNumber: 7
	}, this);
	const firstSampleSku = currentProduct?.sku || products[0]?.sku || "10001";
	const hidePwaInstallPrompt = viewMode === "tv" || viewMode === "counter-display" || isKiosk;
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		dir: "rtl",
		className: "min-h-screen bg-[#f8fafc] text-[#0f172a] flex flex-col pb-24",
		children: [
			isCommercialActive && activeCommercialVideo && /* @__PURE__ */ (void 0)(FullScreenVideoPlayer, {
				video: activeCommercialVideo,
				settings: videoSettings,
				onFinished: handleCommercialFinished,
				onClose: handleCommercialFinished
			}, void 0, false, {
				fileName: _jsxFileName,
				lineNumber: 524,
				columnNumber: 9
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(VideoLibraryDrawer, {
				isOpen: videoLibraryOpen,
				onClose: () => setVideoLibraryOpen(false),
				videos,
				settings: videoSettings,
				onUpdateVideos: (v) => {
					setVideos(v);
					saveStoredVideos(v);
				},
				onUpdateSettings: (s) => {
					setVideoSettings(s);
					saveStoredVideoSettings(s);
				},
				onPlayVideoNow: (vid) => {
					setActiveCommercialVideo(vid);
					setIsCommercialActive(true);
					setIsPaused(true);
				}
			}, void 0, false, {
				fileName: _jsxFileName,
				lineNumber: 532,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("header", {
				className: "sticky top-0 z-30 bg-[#0f172a] text-white border-b border-slate-800 px-4 py-3",
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "mx-auto max-w-7xl flex items-center justify-between gap-4 flex-wrap",
					children: [
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex items-center gap-2.5 whitespace-nowrap shrink-0",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
								className: "inline-flex items-center justify-center rounded-lg bg-[#f59e0b] text-[#0f172a] font-black text-xs px-2.5 py-1",
								children: "סבן"
							}, void 0, false, {
								fileName: _jsxFileName,
								lineNumber: 556,
								columnNumber: 13
							}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
								className: "text-sm sm:text-base font-bold tracking-tight text-white",
								children: "ח. סבן חומרי בניין"
							}, void 0, false, {
								fileName: _jsxFileName,
								lineNumber: 559,
								columnNumber: 13
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName,
							lineNumber: 555,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("nav", {
							className: "flex items-center gap-1.5 overflow-x-auto py-0.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
									type: "button",
									onClick: () => setViewMode("catalog"),
									className: `min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${viewMode === "catalog" ? "bg-[#047857] text-white" : "bg-slate-800/80 text-slate-300 hover:text-white"}`,
									children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Package, { className: "size-3.5" }, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 574,
										columnNumber: 15
									}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: [
										"קטלוג מלא (",
										products.length.toLocaleString(),
										")"
									] }, void 0, true, {
										fileName: _jsxFileName,
										lineNumber: 575,
										columnNumber: 15
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName,
									lineNumber: 565,
									columnNumber: 13
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
									type: "button",
									onClick: () => setViewMode("tv"),
									className: `min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${viewMode === "tv" ? "bg-[#f59e0b] text-[#0f172a]" : "bg-slate-800/80 text-slate-300 hover:text-white"}`,
									children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Tv, { className: "size-3.5" }, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 587,
										columnNumber: 15
									}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "מסך שילוט לובי" }, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 588,
										columnNumber: 15
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName,
									lineNumber: 578,
									columnNumber: 13
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Link, {
									to: "/product/$sku",
									params: { sku: firstSampleSku },
									className: "min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-800/80 text-slate-300 hover:text-white flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors",
									children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(QrCode, { className: "size-3.5" }, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 596,
										columnNumber: 15
									}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "תצוגת שילוט מוצר (QR)" }, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 597,
										columnNumber: 15
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName,
									lineNumber: 591,
									columnNumber: 13
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
									type: "button",
									onClick: () => setViewMode("counter-display"),
									className: `min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${viewMode === "counter-display" ? "bg-[#047857] text-white" : "bg-slate-800/80 text-slate-300 hover:text-white"}`,
									children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Monitor, { className: "size-3.5" }, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 609,
										columnNumber: 15
									}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: [
										"תצוגת לקוח בדלפק (",
										customerCounterCount,
										")"
									] }, void 0, true, {
										fileName: _jsxFileName,
										lineNumber: 610,
										columnNumber: 15
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName,
									lineNumber: 600,
									columnNumber: 13
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
									type: "button",
									onClick: () => setViewMode("pos"),
									className: `min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${viewMode === "pos" ? "bg-white text-[#0f172a]" : "bg-slate-800/80 text-slate-300 hover:text-white"}`,
									children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Store, { className: "size-3.5" }, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 622,
										columnNumber: 15
									}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "עמדת נציג (POS)" }, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 623,
										columnNumber: 15
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName,
									lineNumber: 613,
									columnNumber: 13
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName,
							lineNumber: 564,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex items-center gap-2 shrink-0",
							children: [
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
									type: "button",
									onClick: () => void fetchCatalogData(true),
									disabled: isRefreshing,
									className: "size-10 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer",
									title: "רענן קטלוג ממילון_לוגיסט",
									"aria-label": "רענן קטלוג",
									children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(RefreshCw, { className: `size-4 ${isRefreshing ? "animate-spin text-[#f59e0b]" : ""}` }, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 636,
										columnNumber: 15
									}, this)
								}, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 628,
									columnNumber: 13
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
									type: "button",
									onClick: () => setAdminOpen(true),
									className: "size-10 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer",
									title: "ניהול מדיה מהיר (אדמין)",
									"aria-label": "ניהול מדיה מהיר",
									children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Settings, { className: "size-4" }, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 648,
										columnNumber: 15
									}, this)
								}, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 641,
									columnNumber: 13
								}, this),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(PWAInstallButton, { hidePrompt: hidePwaInstallPrompt }, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 651,
									columnNumber: 13
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName,
							lineNumber: 627,
							columnNumber: 11
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName,
					lineNumber: 554,
					columnNumber: 9
				}, this), viewMode === "tv" && /* @__PURE__ */ (void 0)("div", {
					className: "mt-2 h-1 w-full overflow-hidden rounded-full bg-slate-800",
					children: /* @__PURE__ */ (void 0)("div", {
						className: "h-full bg-[#f59e0b] transition-all duration-100 ease-linear",
						style: { width: `${progress}%` }
					}, void 0, false, {
						fileName: _jsxFileName,
						lineNumber: 657,
						columnNumber: 13
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName,
					lineNumber: 656,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName,
				lineNumber: 553,
				columnNumber: 7
			}, this),
			viewMode === "catalog" && /* @__PURE__ */ (void 0)("main", {
				className: "flex-1 mx-auto w-full max-w-7xl px-4 py-5 space-y-6",
				children: [
					/* @__PURE__ */ (void 0)(MediaHeroCarousel, {
						mediaItems,
						activeWarehouseFilter: warehouseFilter,
						onSelectWarehouseFilter: setWarehouseFilter,
						onQuickSearchTerm: (term) => setSearchQuery(term)
					}, void 0, false, {
						fileName: _jsxFileName,
						lineNumber: 668,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ (void 0)("section", {
						className: "rounded-3xl bg-white border border-slate-200 p-4 sm:p-5 space-y-4",
						children: [
							/* @__PURE__ */ (void 0)("div", {
								className: "flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between",
								children: [/* @__PURE__ */ (void 0)("div", {
									className: "relative flex-1",
									children: [
										/* @__PURE__ */ (void 0)(Search, { className: "size-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" }, void 0, false, {
											fileName: _jsxFileName,
											lineNumber: 678,
											columnNumber: 17
										}, this),
										/* @__PURE__ */ (void 0)("input", {
											type: "text",
											value: searchQuery,
											onChange: (e) => setSearchQuery(e.target.value),
											placeholder: "חיפוש חכם לפי שם, מק״ט, כינוי בשטח או ערבית (למשל: סיקה, מלט, اسمنت, رمل, جبس)...",
											className: "w-full h-12 pr-10 pl-10 rounded-2xl border border-slate-200 bg-[#f8fafc] text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#047857]"
										}, void 0, false, {
											fileName: _jsxFileName,
											lineNumber: 679,
											columnNumber: 17
										}, this),
										searchQuery && /* @__PURE__ */ (void 0)("button", {
											type: "button",
											onClick: () => setSearchQuery(""),
											className: "absolute left-2.5 top-1/2 -translate-y-1/2 size-8 rounded-lg text-slate-400 hover:text-slate-700 flex items-center justify-center cursor-pointer",
											"aria-label": "נקה חיפוש",
											children: /* @__PURE__ */ (void 0)(X, { className: "size-4" }, void 0, false, {
												fileName: _jsxFileName,
												lineNumber: 693,
												columnNumber: 21
											}, this)
										}, void 0, false, {
											fileName: _jsxFileName,
											lineNumber: 687,
											columnNumber: 19
										}, this)
									]
								}, void 0, true, {
									fileName: _jsxFileName,
									lineNumber: 677,
									columnNumber: 15
								}, this), /* @__PURE__ */ (void 0)("div", {
									className: "flex items-center gap-1 p-1 bg-slate-100 rounded-2xl shrink-0",
									children: [
										{
											id: "all",
											label: "כל הסניפים"
										},
										{
											id: "harash",
											label: "החרש 10 (מחסן 4)"
										},
										{
											id: "hatalmid",
											label: "התלמיד 6 (מחסן 1)"
										}
									].map((wh) => /* @__PURE__ */ (void 0)("button", {
										type: "button",
										onClick: () => setWarehouseFilter(wh.id),
										className: `min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${warehouseFilter === wh.id ? "bg-white text-[#0f172a] shadow-xs" : "text-slate-600 hover:text-[#0f172a]"}`,
										children: wh.label
									}, wh.id, false, {
										fileName: _jsxFileName,
										lineNumber: 706,
										columnNumber: 19
									}, this))
								}, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 698,
									columnNumber: 15
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName,
								lineNumber: 676,
								columnNumber: 13
							}, this),
							/* @__PURE__ */ (void 0)("div", {
								className: "flex items-center gap-2 overflow-x-auto pb-1",
								children: [/* @__PURE__ */ (void 0)("button", {
									type: "button",
									onClick: () => setSelectedCategory("הכל"),
									className: `min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${selectedCategory === "הכל" ? "bg-[#0f172a] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`,
									children: [
										"הכל (",
										products.length.toLocaleString(),
										")"
									]
								}, void 0, true, {
									fileName: _jsxFileName,
									lineNumber: 723,
									columnNumber: 15
								}, this), categoryList.map((cat) => /* @__PURE__ */ (void 0)("button", {
									type: "button",
									onClick: () => setSelectedCategory(cat.name),
									className: `min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${selectedCategory === cat.name ? "bg-[#0f172a] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`,
									children: [
										cat.name,
										" (",
										cat.count,
										")"
									]
								}, cat.name, true, {
									fileName: _jsxFileName,
									lineNumber: 735,
									columnNumber: 17
								}, this))]
							}, void 0, true, {
								fileName: _jsxFileName,
								lineNumber: 722,
								columnNumber: 13
							}, this),
							/* @__PURE__ */ (void 0)("div", {
								className: "flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-100",
								children: [/* @__PURE__ */ (void 0)("span", {
									className: "tabular-nums",
									children: [
										"מציג",
										" ",
										/* @__PURE__ */ (void 0)("strong", {
											className: "text-slate-900",
											children: visibleProducts.length.toLocaleString()
										}, void 0, false, {
											fileName: _jsxFileName,
											lineNumber: 753,
											columnNumber: 17
										}, this),
										" ",
										"מתוך",
										" ",
										/* @__PURE__ */ (void 0)("strong", {
											className: "text-slate-900",
											children: filteredProducts.length.toLocaleString()
										}, void 0, false, {
											fileName: _jsxFileName,
											lineNumber: 757,
											columnNumber: 17
										}, this),
										" ",
										"מוצרים תואמים",
										dataSource === "sheets_gviz" || dataSource === "apps_script" ? " · מסונכרן למילון לוגיסט" : ""
									]
								}, void 0, true, {
									fileName: _jsxFileName,
									lineNumber: 751,
									columnNumber: 15
								}, this), (searchQuery || selectedCategory !== "הכל" || warehouseFilter !== "all") && /* @__PURE__ */ (void 0)("button", {
									type: "button",
									onClick: () => {
										setSearchQuery("");
										setSelectedCategory("הכל");
										setWarehouseFilter("all");
									},
									className: "text-xs font-bold text-[#047857] hover:underline cursor-pointer",
									children: "אפס סינון"
								}, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 766,
									columnNumber: 17
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName,
								lineNumber: 750,
								columnNumber: 13
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName,
						lineNumber: 675,
						columnNumber: 11
					}, this),
					isLoading && /* @__PURE__ */ (void 0)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4",
						children: Array.from({ length: 6 }).map((_, idx) => /* @__PURE__ */ (void 0)("div", {
							className: "rounded-3xl bg-white border border-slate-200 p-4 space-y-3 animate-pulse",
							children: [
								/* @__PURE__ */ (void 0)("div", { className: "aspect-[4/3] rounded-2xl bg-slate-100" }, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 788,
									columnNumber: 19
								}, this),
								/* @__PURE__ */ (void 0)("div", { className: "h-4 bg-slate-100 rounded w-3/4" }, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 789,
									columnNumber: 19
								}, this),
								/* @__PURE__ */ (void 0)("div", { className: "h-3 bg-slate-100 rounded w-1/2" }, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 790,
									columnNumber: 19
								}, this)
							]
						}, idx, true, {
							fileName: _jsxFileName,
							lineNumber: 784,
							columnNumber: 17
						}, this))
					}, void 0, false, {
						fileName: _jsxFileName,
						lineNumber: 782,
						columnNumber: 13
					}, this),
					!isLoading && filteredProducts.length === 0 && /* @__PURE__ */ (void 0)("div", {
						className: "rounded-3xl bg-white border border-slate-200 p-10 text-center space-y-3",
						children: [
							/* @__PURE__ */ (void 0)(Package, { className: "size-12 text-slate-300 mx-auto" }, void 0, false, {
								fileName: _jsxFileName,
								lineNumber: 798,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ (void 0)("h3", {
								className: "text-base font-bold text-slate-900",
								children: "לא נמצאו מוצרים תואמים"
							}, void 0, false, {
								fileName: _jsxFileName,
								lineNumber: 799,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ (void 0)("p", {
								className: "text-sm text-slate-500",
								children: "נסה לחפש מילה אחרת, מספר מק״ט, או להסיר את סינון המחסן."
							}, void 0, false, {
								fileName: _jsxFileName,
								lineNumber: 800,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ (void 0)("button", {
								type: "button",
								onClick: () => {
									setSearchQuery("");
									setSelectedCategory("הכל");
									setWarehouseFilter("all");
								},
								className: "min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0f172a] text-white text-xs font-bold cursor-pointer",
								children: [
									"הצג את כל ",
									products.length.toLocaleString(),
									" המוצרים"
								]
							}, void 0, true, {
								fileName: _jsxFileName,
								lineNumber: 803,
								columnNumber: 15
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName,
						lineNumber: 797,
						columnNumber: 13
					}, this),
					!isLoading && visibleProducts.length > 0 && /* @__PURE__ */ (void 0)(import_jsx_dev_runtime.Fragment, { children: [/* @__PURE__ */ (void 0)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4",
						children: visibleProducts.map((product) => {
							const hasAdded = addedSkuToast === product.sku;
							const isImgFailed = Boolean(failedImages[product.sku]);
							const hasDeposit = product.deposit && product.deposit !== "ללא" && (product.deposit.includes("60060") || product.deposit.includes("60002"));
							return /* @__PURE__ */ (void 0)("article", {
								className: "rounded-3xl bg-white border border-slate-200 overflow-hidden flex flex-col justify-between hover:border-slate-300 transition-colors",
								children: [/* @__PURE__ */ (void 0)("div", { children: [/* @__PURE__ */ (void 0)(Link, {
									to: "/product/$sku",
									params: { sku: product.sku },
									className: "relative block aspect-[4/3] bg-white border-b border-slate-100 p-4 flex items-center justify-center group",
									children: product.image && !isImgFailed ? /* @__PURE__ */ (void 0)("img", {
										src: product.image,
										alt: product.name,
										loading: "lazy",
										referrerPolicy: "no-referrer",
										onError: () => setFailedImages((prev) => ({
											...prev,
											[product.sku]: true
										})),
										className: "max-h-full max-w-full object-contain group-hover:scale-[1.03] transition-transform duration-200"
									}, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 840,
										columnNumber: 29
									}, this) : /* @__PURE__ */ (void 0)("div", {
										className: "flex flex-col items-center justify-center text-slate-300 space-y-1",
										children: [/* @__PURE__ */ (void 0)(Package, { className: "size-12 stroke-1" }, void 0, false, {
											fileName: _jsxFileName,
											lineNumber: 852,
											columnNumber: 31
										}, this), /* @__PURE__ */ (void 0)("span", {
											className: "text-[11px] font-mono text-slate-400",
											children: ["מק״ט ", product.sku]
										}, void 0, true, {
											fileName: _jsxFileName,
											lineNumber: 853,
											columnNumber: 31
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName,
										lineNumber: 851,
										columnNumber: 29
									}, this)
								}, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 834,
									columnNumber: 25
								}, this), /* @__PURE__ */ (void 0)("div", {
									className: "p-4 space-y-2",
									children: [
										/* @__PURE__ */ (void 0)("div", {
											className: "flex items-center gap-1.5 text-xs text-slate-500 flex-wrap",
											children: [
												/* @__PURE__ */ (void 0)("span", {
													className: "font-mono font-semibold text-slate-700 tabular-nums",
													children: ["מק״ט ", product.sku]
												}, void 0, true, {
													fileName: _jsxFileName,
													lineNumber: 862,
													columnNumber: 29
												}, this),
												/* @__PURE__ */ (void 0)("span", {
													"aria-hidden": "true",
													children: "·"
												}, void 0, false, {
													fileName: _jsxFileName,
													lineNumber: 865,
													columnNumber: 29
												}, this),
												/* @__PURE__ */ (void 0)("span", {
													className: "truncate max-w-[140px]",
													children: product.category
												}, void 0, false, {
													fileName: _jsxFileName,
													lineNumber: 866,
													columnNumber: 29
												}, this)
											]
										}, void 0, true, {
											fileName: _jsxFileName,
											lineNumber: 861,
											columnNumber: 27
										}, this),
										/* @__PURE__ */ (void 0)(Link, {
											to: "/product/$sku",
											params: { sku: product.sku },
											className: "block text-base font-bold text-[#0f172a] hover:text-[#047857] transition-colors leading-snug line-clamp-2",
											children: product.name
										}, void 0, false, {
											fileName: _jsxFileName,
											lineNumber: 869,
											columnNumber: 27
										}, this),
										product.slangKeywords && /* @__PURE__ */ (void 0)("p", {
											className: "text-xs text-slate-500 line-clamp-1",
											children: product.slangKeywords
										}, void 0, false, {
											fileName: _jsxFileName,
											lineNumber: 878,
											columnNumber: 29
										}, this),
										/* @__PURE__ */ (void 0)("div", {
											className: "pt-1 flex items-center justify-between text-xs text-slate-600 gap-2",
											children: [/* @__PURE__ */ (void 0)("span", {
												className: "tabular-nums font-medium",
												children: [product.unitLabel, product.unitWeightKg ? ` · ${product.unitWeightKg} ק״ג` : ""]
											}, void 0, true, {
												fileName: _jsxFileName,
												lineNumber: 884,
												columnNumber: 29
											}, this), /* @__PURE__ */ (void 0)("span", {
												className: "flex items-center gap-1 text-[11px] text-slate-500 truncate",
												children: [/* @__PURE__ */ (void 0)(MapPin, { className: "size-3 shrink-0 text-[#f59e0b]" }, void 0, false, {
													fileName: _jsxFileName,
													lineNumber: 889,
													columnNumber: 31
												}, this), /* @__PURE__ */ (void 0)("span", { children: product.branchType === "hatalmid" ? "התלמיד 6" : "החרש 10" }, void 0, false, {
													fileName: _jsxFileName,
													lineNumber: 890,
													columnNumber: 31
												}, this)]
											}, void 0, true, {
												fileName: _jsxFileName,
												lineNumber: 888,
												columnNumber: 29
											}, this)]
										}, void 0, true, {
											fileName: _jsxFileName,
											lineNumber: 883,
											columnNumber: 27
										}, this),
										hasDeposit && /* @__PURE__ */ (void 0)("p", {
											className: "text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200/80 rounded-lg px-2.5 py-1",
											children: [/* @__PURE__ */ (void 0)(Layers, { className: "size-3 inline ml-1" }, void 0, false, {
												fileName: _jsxFileName,
												lineNumber: 898,
												columnNumber: 31
											}, this), product.deposit]
										}, void 0, true, {
											fileName: _jsxFileName,
											lineNumber: 897,
											columnNumber: 29
										}, this)
									]
								}, void 0, true, {
									fileName: _jsxFileName,
									lineNumber: 860,
									columnNumber: 25
								}, this)] }, void 0, true, {
									fileName: _jsxFileName,
									lineNumber: 833,
									columnNumber: 23
								}, this), /* @__PURE__ */ (void 0)("div", {
									className: "p-4 pt-0 flex items-center gap-2",
									children: [/* @__PURE__ */ (void 0)("button", {
										type: "button",
										onClick: () => handleAddProduct(product),
										className: "flex-1 min-h-[44px] rounded-xl bg-[#047857] hover:bg-emerald-800 text-white text-xs font-bold px-3 py-2 flex items-center justify-center gap-1.5 transition-colors cursor-pointer",
										children: hasAdded ? /* @__PURE__ */ (void 0)(import_jsx_dev_runtime.Fragment, { children: [/* @__PURE__ */ (void 0)(CircleCheck, { className: "size-4" }, void 0, false, {
											fileName: _jsxFileName,
											lineNumber: 913,
											columnNumber: 31
										}, this), /* @__PURE__ */ (void 0)("span", { children: "נוסף להזמנה" }, void 0, false, {
											fileName: _jsxFileName,
											lineNumber: 914,
											columnNumber: 31
										}, this)] }, void 0, true, {
											fileName: _jsxFileName,
											lineNumber: 912,
											columnNumber: 29
										}, this) : /* @__PURE__ */ (void 0)(import_jsx_dev_runtime.Fragment, { children: [/* @__PURE__ */ (void 0)(Plus, { className: "size-4" }, void 0, false, {
											fileName: _jsxFileName,
											lineNumber: 918,
											columnNumber: 31
										}, this), /* @__PURE__ */ (void 0)("span", { children: "הוסף להזמנה" }, void 0, false, {
											fileName: _jsxFileName,
											lineNumber: 919,
											columnNumber: 31
										}, this)] }, void 0, true, {
											fileName: _jsxFileName,
											lineNumber: 917,
											columnNumber: 29
										}, this)
									}, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 906,
										columnNumber: 25
									}, this), /* @__PURE__ */ (void 0)(Link, {
										to: "/product/$sku",
										params: { sku: product.sku },
										className: "min-h-[44px] px-3 rounded-xl border border-slate-200 bg-[#f8fafc] hover:bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center gap-1 shrink-0",
										title: "פתח תצוגת שילוט מדף (QR)",
										children: [
											/* @__PURE__ */ (void 0)(QrCode, { className: "size-3.5" }, void 0, false, {
												fileName: _jsxFileName,
												lineNumber: 930,
												columnNumber: 27
											}, this),
											/* @__PURE__ */ (void 0)("span", { children: "מפרט" }, void 0, false, {
												fileName: _jsxFileName,
												lineNumber: 931,
												columnNumber: 27
											}, this),
											/* @__PURE__ */ (void 0)(ExternalLink, { className: "size-3 opacity-60" }, void 0, false, {
												fileName: _jsxFileName,
												lineNumber: 932,
												columnNumber: 27
											}, this)
										]
									}, void 0, true, {
										fileName: _jsxFileName,
										lineNumber: 924,
										columnNumber: 25
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName,
									lineNumber: 905,
									columnNumber: 23
								}, this)]
							}, product.sku, true, {
								fileName: _jsxFileName,
								lineNumber: 829,
								columnNumber: 21
							}, this);
						})
					}, void 0, false, {
						fileName: _jsxFileName,
						lineNumber: 819,
						columnNumber: 15
					}, this), visibleProducts.length < filteredProducts.length && /* @__PURE__ */ (void 0)("div", {
						className: "flex flex-col items-center gap-2 pt-2",
						children: /* @__PURE__ */ (void 0)("button", {
							type: "button",
							onClick: () => setVisibleCount((c) => c + PAGE_BATCH_SIZE),
							className: "min-h-[48px] px-8 py-3 rounded-2xl bg-[#0f172a] hover:bg-slate-800 text-white text-sm font-bold transition-colors cursor-pointer tabular-nums",
							children: [
								"טען עוד מוצרים (",
								filteredProducts.length - visibleProducts.length,
								" נוספים)"
							]
						}, void 0, true, {
							fileName: _jsxFileName,
							lineNumber: 942,
							columnNumber: 19
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName,
						lineNumber: 941,
						columnNumber: 17
					}, this)] }, void 0, true, {
						fileName: _jsxFileName,
						lineNumber: 818,
						columnNumber: 13
					}, this),
					/* @__PURE__ */ (void 0)("footer", {
						className: "pt-4 pb-2 text-center text-xs text-slate-500",
						children: "ח. סבן (1994) בע״מ • סניף החרש 10: 09-7402575 • סניף התלמיד 6: 09-7602010"
					}, void 0, false, {
						fileName: _jsxFileName,
						lineNumber: 954,
						columnNumber: 11
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName,
				lineNumber: 667,
				columnNumber: 9
			}, this),
			viewMode === "tv" && /* @__PURE__ */ (void 0)(LobbyTvView, {
				mode: "tv",
				isKiosk,
				products: signageProducts,
				currentIndex,
				isLoading,
				isPaused,
				progress,
				selectedScreen,
				isClient,
				consecutiveProductCount,
				videoSettings,
				whatsappNumber,
				onTogglePause: () => setIsPaused((p) => !p),
				onPrev: () => {
					setCurrentIndex((i) => (i - 1 + signageProducts.length) % Math.max(1, signageProducts.length));
					setProgress(0);
				},
				onNext: () => {
					setCurrentIndex((i) => (i + 1) % Math.max(1, signageProducts.length));
					setProgress(0);
				},
				onSelectProduct: (idx) => {
					setCurrentIndex(idx);
					setProgress(0);
				},
				onExitWidescreen: () => setViewMode("tv"),
				onOpenWidescreen: () => setViewMode("widescreen"),
				onOpenVideoLibrary: () => setVideoLibraryOpen(true),
				onManualTriggerCommercial: handleManualTriggerCommercial
			}, void 0, false, {
				fileName: _jsxFileName,
				lineNumber: 962,
				columnNumber: 9
			}, this),
			viewMode === "counter-display" && /* @__PURE__ */ (void 0)(CustomerCounterScreen, {}, void 0, false, {
				fileName: _jsxFileName,
				lineNumber: 998,
				columnNumber: 42
			}, this),
			viewMode === "pos" && /* @__PURE__ */ (void 0)(RepPosScreen, { whatsappNumber }, void 0, false, {
				fileName: _jsxFileName,
				lineNumber: 1001,
				columnNumber: 30
			}, this),
			viewMode === "client" && /* @__PURE__ */ (void 0)("div", {
				className: "relative z-30 min-h-screen",
				children: /* @__PURE__ */ (void 0)(ClientAppView, {}, void 0, false, {
					fileName: _jsxFileName,
					lineNumber: 1006,
					columnNumber: 11
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName,
				lineNumber: 1005,
				columnNumber: 9
			}, this),
			(viewMode === "catalog" || viewMode === "tv") && /* @__PURE__ */ (void 0)(QrOrderDrawer, {
				mediaItems,
				whatsappNumber,
				onStartNewScan: () => {
					setSearchQuery("");
					setSelectedCategory("הכל");
					setWarehouseFilter("all");
					setViewMode("catalog");
				}
			}, void 0, false, {
				fileName: _jsxFileName,
				lineNumber: 1012,
				columnNumber: 9
			}, this),
			(viewMode === "tv" || viewMode === "pos") && /* @__PURE__ */ (void 0)(NoaChat, {
				...currentProduct ? { product: currentProduct } : {},
				screenId: selectedScreen,
				whatsappNumber
			}, void 0, false, {
				fileName: _jsxFileName,
				lineNumber: 1026,
				columnNumber: 9
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(QuickMediaAdminModal, {
				isOpen: adminOpen,
				onClose: () => setAdminOpen(false),
				defaultSku: viewMode === "tv" ? currentProduct?.sku || "" : "",
				onSynced: () => void fetchCatalogData(true)
			}, void 0, false, {
				fileName: _jsxFileName,
				lineNumber: 1034,
				columnNumber: 7
			}, this)
		]
	}, void 0, true, {
		fileName: _jsxFileName,
		lineNumber: 522,
		columnNumber: 5
	}, this);
}
var ADMIN_COOKIE_NAME = "saban_admin_session";
var SESSION_TTL_MS = 432e5;
function getConfiguredSecrets() {
	const pin = (process.env["ADMIN_PIN"] || "").trim();
	const token = (process.env["ADMIN_TOKEN"] || "").trim();
	return {
		pin,
		token,
		signingKey: token || pin
	};
}
function isAdminAuthConfigured() {
	const { signingKey } = getConfiguredSecrets();
	return signingKey.length >= 4;
}
function safeEqual(a, b) {
	const bufA = Buffer.from(a, "utf8");
	const bufB = Buffer.from(b, "utf8");
	if (bufA.length !== bufB.length) return false;
	return crypto.timingSafeEqual(bufA, bufB);
}
function validateAdminCredential(candidate) {
	const cleaned = candidate.trim();
	if (!cleaned) return false;
	const { pin, token } = getConfiguredSecrets();
	if (pin && safeEqual(cleaned, pin)) return true;
	if (token && safeEqual(cleaned, token)) return true;
	return false;
}
function createAdminSessionToken() {
	const { signingKey } = getConfiguredSecrets();
	if (!signingKey) return "";
	const payload = `admin:${Date.now() + SESSION_TTL_MS}`;
	return `${payload}.${crypto.createHmac("sha256", signingKey).update(payload).digest("hex")}`;
}
function verifyAdminSessionToken(sessionValue) {
	if (!sessionValue) return false;
	const { signingKey } = getConfiguredSecrets();
	if (!signingKey) return false;
	const parts = sessionValue.split(".");
	if (parts.length !== 2) return false;
	const [payload, sig] = parts;
	if (!payload || !sig) return false;
	const payloadParts = payload.split(":");
	if (payloadParts.length !== 2 || payloadParts[0] !== "admin") return false;
	const expiresAt = Number(payloadParts[1]);
	if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) return false;
	return safeEqual(sig, crypto.createHmac("sha256", signingKey).update(payload).digest("hex"));
}
function parseCookies(cookieHeader) {
	const cookies = {};
	if (!cookieHeader) return cookies;
	for (const part of cookieHeader.split(";")) {
		const eq = part.indexOf("=");
		if (eq === -1) continue;
		const key = part.slice(0, eq).trim();
		const val = part.slice(eq + 1).trim();
		if (key) try {
			cookies[key] = decodeURIComponent(val);
		} catch {
			cookies[key] = val;
		}
	}
	return cookies;
}
function verifyAdminRequest(request) {
	const { token, signingKey } = getConfiguredSecrets();
	if (!signingKey) return false;
	const authHeader = request.headers.get("authorization") || "";
	if (authHeader.toLowerCase().startsWith("bearer ")) {
		const bearer = authHeader.slice(7).trim();
		if (validateAdminCredential(bearer) || verifyAdminSessionToken(bearer)) return true;
	}
	const headerToken = (request.headers.get("x-admin-token") || "").trim();
	if (headerToken && (token && safeEqual(headerToken, token) || validateAdminCredential(headerToken))) return true;
	return verifyAdminSessionToken(parseCookies(request.headers.get("cookie"))[ADMIN_COOKIE_NAME]);
}
function buildAdminSetCookieHeader(sessionToken) {
	return `${ADMIN_COOKIE_NAME}=${encodeURIComponent(sessionToken)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${Math.floor(SESSION_TTL_MS / 1e3)}`;
}
function buildAdminClearCookieHeader() {
	return `${ADMIN_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}
function unauthorizedResponse(message = "נדרשת הזדהות מנהל דלפק") {
	return new Response(JSON.stringify({
		success: false,
		error: message
	}), {
		status: 401,
		headers: { "Content-Type": "application/json" }
	});
}
var buckets = /* @__PURE__ */ new Map();
function getClientIp(request) {
	const forwarded = request.headers.get("x-forwarded-for");
	if (forwarded) {
		const first = forwarded.split(",")[0]?.trim();
		if (first) return first;
	}
	return request.headers.get("x-real-ip")?.trim() || "unknown";
}
function checkRateLimit(request, scope, maxRequests, windowMs) {
	const now = Date.now();
	const key = `${scope}:${getClientIp(request)}`;
	const recent = (buckets.get(key) || { timestamps: [] }).timestamps.filter((ts) => now - ts < windowMs);
	if (recent.length >= maxRequests) {
		const oldest = recent[0] ?? now;
		const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1e3));
		buckets.set(key, { timestamps: recent });
		return {
			allowed: false,
			retryAfterSec,
			remaining: 0
		};
	}
	recent.push(now);
	buckets.set(key, { timestamps: recent });
	if (buckets.size > 1500) {
		for (const [k, rec] of buckets.entries()) if (rec.timestamps.every((ts) => now - ts >= windowMs)) buckets.delete(k);
	}
	return {
		allowed: true,
		retryAfterSec: 0,
		remaining: Math.max(0, maxRequests - recent.length)
	};
}
function rateLimitResponse(retryAfterSec) {
	return new Response(JSON.stringify({
		success: false,
		error: "יותר מדי בקשות בזמן קצר. נא להמתין מספר שניות ולנסות שוב.",
		retryAfterSec
	}), {
		status: 429,
		headers: {
			"Content-Type": "application/json",
			"Retry-After": String(retryAfterSec)
		}
	});
}
var Route$4 = createFileRoute("/api/admin-auth")({ server: { handlers: {
	GET: async ({ request }) => {
		const authenticated = verifyAdminRequest(request);
		const configured = isAdminAuthConfigured();
		return Response.json({
			authenticated,
			configured
		});
	},
	POST: async ({ request }) => {
		const rl = checkRateLimit(request, "admin-auth", 8, 6e4);
		if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);
		if (!isAdminAuthConfigured()) return Response.json({
			success: false,
			authenticated: false,
			configured: false,
			error: "משתני הסביבה ADMIN_PIN / ADMIN_TOKEN טרם הוגדרו בשרת."
		}, { status: 503 });
		const body = await request.json().catch(() => ({}));
		if (!validateAdminCredential(typeof body.pin === "string" ? body.pin : typeof body.token === "string" ? body.token : "")) return Response.json({
			success: false,
			authenticated: false,
			configured: true,
			error: "קוד גישה שגוי. נסה שנית."
		}, { status: 401 });
		const sessionToken = createAdminSessionToken();
		return new Response(JSON.stringify({
			success: true,
			authenticated: true,
			configured: true
		}), {
			status: 200,
			headers: {
				"Content-Type": "application/json",
				"Set-Cookie": buildAdminSetCookieHeader(sessionToken)
			}
		});
	},
	DELETE: async () => {
		return new Response(JSON.stringify({
			success: true,
			authenticated: false
		}), {
			status: 200,
			headers: {
				"Content-Type": "application/json",
				"Set-Cookie": buildAdminClearCookieHeader()
			}
		});
	}
} } });
var OFFICIAL_IMAGES = {
	"10701": {
		name: "סיקה טופ 107",
		url: "https://www.ramo.co.il/_next/image?url=https%3A%2F%2Ffsta9bejnq4gsbv5.public.blob.vercel-storage.com%2Fproducts%2Fimage-1780415805788-b0d4nb.png&w=1920&q=80"
	},
	"19255": {
		name: "סיקה סרם 255 סטארפלקס",
		url: "https://gilar.co.il/wp-content/uploads/2020/03/GLR_MOCKUP_SITE_PICS_013.webp"
	},
	"15181": {
		name: "טיט לריצוף 181 כרמית מיסטר פיקס",
		url: "https://www.carmit-mrfix.com/wp-content/uploads/2023/12/%D7%98%D7%99%D7%98-%D7%9C%D7%A8%D7%99%D7%A6%D7%95%D7%A3-181-724x1024.png"
	},
	"10002": {
		name: "מלט אפור 25 ק״ג נשר",
		url: "https://cdn.prod.website-files.com/64dc5ee93ec6291b90e749a1/651448e928ffb08b62e4afe4_7.webp"
	},
	"15680": {
		name: "סיקפלקס FC11 תרמיל",
		url: "https://sika.scene7.com/is/image/sikacs/au-Sikaflex-11FC-Purform-02198888:1-1?fmt=webp-alpha"
	},
	"14075": {
		name: "טיח גבס MP75 קנאוף",
		url: "https://media.knauf.com/a/5EmPWu3sHCqd9fMMW4iZ27?fit=wrap&fmt=webp&hei=400"
	},
	"15090": {
		name: "רוקבונד שפכטל אמריקאי 28 ק״ג",
		url: "https://tv-noa-three.vercel.app/assets/product-waterproof-pail.jpg"
	},
	"112260": {
		name: "לוח גבס ירוק 260 טמבור/אורבונד",
		url: "https://b2b.tambour.co.il/sfsites/c/cms/delivery/media/MCQYV5PDLBJ5HYFCKWKDS74NZNNI"
	},
	"111260": {
		name: "לוח גבס לבן 260",
		url: "https://b2b.tambour.co.il/sfsites/c/cms/delivery/media/MCQYV5PDLBJ5HYFCKWKDS74NZNNI"
	},
	"11501": {
		name: "חול ים / טיט שק גדול",
		url: "https://tv-noa-three.vercel.app/assets/product-adhesive-bag.jpg"
	},
	"11511": {
		name: "סומסום לריצוף שק גדול",
		url: "https://tv-noa-three.vercel.app/assets/product-adhesive-bag.jpg"
	}
};
function productBrief(product) {
	return [
		`מק״ט: ${product.sku}`,
		`שם: ${product.name} (${product.brand || "ח. סבן"})`,
		`קטגוריה: ${product.category}`,
		`יחידת אריזה: ${product.unitLabel}`,
		product.unitWeight ? `משקל יחידה: ${product.unitWeight}` : "",
		product.unitsPerPallet ? `יחידות במשטח: ${product.unitsPerPallet}` : "",
		product.palletDeposit ? `פקדון משטח: ${product.palletDeposit}` : "",
		product.coverageNote ? `כושר כיסוי: ${product.coverageNote}` : "",
		product.dryingTime ? `זמני ייבוש: ${product.dryingTime}` : "",
		product.applicationMethod ? `יישום: ${product.applicationMethod}` : "",
		product.standard ? `תקן: ${product.standard}` : "",
		product.companions && product.companions.length > 0 ? `מוצרים משלימים מחייבים: ${product.companions.map((c) => `${c.name}${c.sku ? ` (מק״ט ${c.sku})` : ""} — ${c.reason}`).join(" | ")}` : ""
	].filter(Boolean).join("\n");
}
function buildSystemPrompt(product, catalogList, whatsappNumber) {
	return `# Role & Identity
שמך: נועה | יועצת טכנית ודלפק — ח. סבן חומרי בניין (1994) בע״מ.
את מסייעת לקבלנים ואנשי מקצוע בסניפי הוד השרון:
- סניף החרש 10 (מחסן 4 - מגרש ראשי לחומרים כבדים)
- סניף התלמיד 6 (מחסן 1 - אולם גבס, צבע ופרזול)

## כלל ברזל: ללא מחירים וללא חשיפת פרטים אישיים
- לעולם אל תציגי מחירים, הנחות או סכומים ב-₪ בצ'אט. אם לקוח מבקש הצעת מחיר, הפני אותו להכנת הזמנה בדלפק או לנציג בוואטסאפ (${whatsappNumber}).
- הציגי תמונות מוצר רק באמצעות תחביר Markdown תקין מתוך נתוני המוצר או הקישורים המאושרים.

## מנוע ידע טכני וחישובי כמויות (כולל 10% פחת תקני)
1. סיקה טופ 107 (מק״ט 10701): כיסוי 12.5 מ״ר לערכה (25 ק״ג) בשתי שכבות + סיקה לטקס SBR (10702) + רשת פיברגלס.
2. טיט לריצוף 181 (מק״ט 15181): כיסוי כ-5 מ״ר לשק (5 מ״מ) + ספייסרים ורובה גמישה.
3. טיח גבס MP75 (מק״ט 14075): כיסוי 2.5 מ״ר לשק בעובי 10 מ״מ + חובת פריימר בטונקונטקט על בטון.
4. לוחות גבס (מק״ט 111260 / 112260): שטח לוח 3.12 מ״ר (1.20×2.60 מ׳) + ברגי גבס 25 מ״מ (76206) וקונסטרוקציה.

## בקרת משקל ובטיחות רכב
- עד 300 ק״ג: מאושר לרכב פרטי / מסחרי קל.
- 300 עד 700 ק״ג: מתאים לטנדר / מסחרית גדולה בלבד.
- מעל 700 ק״ג או משטח שלם: מחייב העמסה במלגזה (טנדר כבד / נגרר / משאית).

## קטלוג מוצרים פעיל:
${catalogList.slice(0, 120).map((p) => `${p.sku} — ${p.name} (${p.category})`).join("\n")}

${product ? `המוצר שהלקוח צופה בו כרגע במסך QR:\n${productBrief(product)}` : "הלקוח שואל מתוך הקטלוג הכללי."}`;
}
function getProductImageMarkdown(product, customSku) {
	const targetSku = customSku || product?.sku;
	if (targetSku && OFFICIAL_IMAGES[targetSku]) {
		const item = OFFICIAL_IMAGES[targetSku];
		return `\n![${item.name}](${item.url})\n`;
	}
	if (product?.image) return `\n![${product.name}](${product.image})\n`;
	return "";
}
function buildFallbackResponse(product, userText) {
	const t = userText.trim();
	const lower = t.toLowerCase();
	let technicalNote = "";
	let companionRecommendation = "";
	let calculatedCoverage = product?.coveragePerUnitM2 && product.coveragePerUnitM2 > 1 ? product.coveragePerUnitM2 : 4;
	let activeSku = product?.sku || "";
	if (product?.sku === "10701" || t.includes("10701") || lower.includes("סיקה טופ") || lower.includes("107")) {
		activeSku = "10701";
		calculatedCoverage = 12.5;
		technicalNote = "💡 **דגש טכני למק״ט 10701 (סיקה טופ 107):** כושר כיסוי 12.5 מ״ר לערכה (25 ק״ג) בשתי שכבות.";
		companionRecommendation = "📌 **מוצרים משלימים נדרשים:** סיקה לטקס SBR (מק״ט 10702) לרולקות בחיבורי רצפה-קיר ורשת שריון פיברגלס.";
	} else if (product?.sku === "15181" || t.includes("15181") || lower.includes("181")) {
		activeSku = "15181";
		calculatedCoverage = 5;
		technicalNote = "💡 **דגש טכני למק״ט 15181 (טיט לריצוף 181):** כושר כיסוי כ-5 מ״ר לשק (בעובי 5 מ״מ).";
		companionRecommendation = "📌 **מוצרים משלימים נדרשים:** ספייסרים לפוגות תקניות ורובה צמנטית גמישה.";
	} else if (product?.sku === "14075" || t.includes("14075") || lower.includes("mp75") || lower.includes("טיח גבס")) {
		activeSku = "14075";
		calculatedCoverage = 2.5;
		technicalNote = "💡 **דגש טכני למק״ט 14075 (טיח גבס MP75):** כושר כיסוי 2.5 מ״ר לשק בעובי 10 מ״מ.";
		companionRecommendation = "📌 **הנחיית ביצוע:** חובה ליישם פריימר בטונקונטקט על בטון יצוק לפני הטיח.";
	} else if (product?.sku === "112260" || product?.sku === "111260" || t.includes("112260") || t.includes("111260") || lower.includes("לוח גבס")) {
		activeSku = product?.sku || "112260";
		calculatedCoverage = 3.12;
		technicalNote = "💡 **דגש טכני ללוחות גבס (111260 / 112260):** שטח לוח הינו 3.12 מ״ר (1.20 מ׳ × 2.60 מ׳).";
		companionRecommendation = "📌 **מוצרים משלימים מומלצים:** ברגי גבס 25 מ״מ שחורים (מק״ט 76206) ומסלולים/ניצבים תואמים.";
	}
	const matchArea = t.match(/(\d+(?:\.\d+)?)\s*(?:מ"ר|מר|מטר|מ״ר)/);
	if (matchArea && matchArea[1] && product) {
		const area = parseFloat(matchArea[1]);
		const requiredUnits = Math.ceil(area * 1.1 / calculatedCoverage);
		const unitKg = product.unitWeightKg || 25;
		const totalWeightKg = Math.round(requiredUnits * unitKg);
		const isPallet = requiredUnits >= (product.unitsPerPallet || 40);
		let vehicleAdvice = "⚖️ **בקרת משקל:** מאושר להעמסה בכל רכב פרטי / מסחרי קל (עד 300 ק״ג).";
		if (totalWeightKg > 700 || isPallet) vehicleAdvice = `⚠️ **בקרת משקל:** משקל משוער ${totalWeightKg.toLocaleString()} ק״ג (מעל 700 ק״ג / משטח). נדרש טנדר כבד, עגלה נגררת או משאית עם מלגזה.`;
		else if (totalWeightKg > 300) vehicleAdvice = `⚖️ **בקרת משקל:** משקל משוער ${totalWeightKg.toLocaleString()} ק״ג. מתאים לטנדר או מסחרית גדולה (אינו מורשה ברכב פרטי).`;
		const imageMd = getProductImageMarkdown(product, activeSku);
		return `שלום, כאן נועה מ-ח. סבן!
עבור שטח של **${area} מ״ר** (כולל 10% פחת תקני), מומלץ להכין **${requiredUnits} ${product.unitLabel}** של ${product.name} (מק״ט ${product.sku}).
${imageMd}
${technicalNote ? technicalNote + "\n" : ""}${companionRecommendation ? companionRecommendation + "\n" : ""}
${vehicleAdvice}
${isPallet ? "📦 כמות זו מחייבת פיקדון משטח עץ סבן (מק״ט 60060).\n" : ""}
אפשר להוסיף את הכמות ישירות לרשימת ההזמנה או לציין סניף איסוף (החרש 10 / התלמיד 6) ונשריין עבורך בדלפק.`;
	}
	const welcomeImageMd = getProductImageMarkdown(product, activeSku);
	if (product) return `שלום, כאן נועה מ-ח. סבן!
במה אוכל לעזור לגבי **${product.name}** (מק״ט ${product.sku})?
${welcomeImageMd}
אפשר לכתוב לי את השטח במ״ר לחישוב כמויות כולל 10% פחת, לבדוק התאמת משקל לרכב, או לתאם איסוף מהיר בסניף ${product.branchType === "hatalmid" ? "התלמיד 6 (מחסן 1)" : "החרש 10 (מחסן 4)"}.`;
	return `שלום, כאן נועה | ח. סבן חומרי בניין (1994) בע״מ.
אשמח לסייע בחישוב כמויות לפי מ״ר (כולל 10% פחת), התאמת משקל לרכב ותיאום איסוף עצמי מהיר:
- **סניף החרש 10 (מחסן 4)** — חומרים כבדים, מליטה, אגרגטים ואיטום.
- **סניף התלמיד 6 (מחסן 1)** — גבס, צבע, שפכטל ופרזול.

על איזה מוצר או שטח עבודה תרצה שנחשב?`;
}
var Route$3 = createFileRoute("/api/chat")({ server: { handlers: { POST: async ({ request }) => {
	const rl = checkRateLimit(request, "chat", 20, 6e4);
	if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);
	const body = await request.json().catch(() => ({}));
	if (!Array.isArray(body.messages)) return new Response("Messages are required", { status: 400 });
	let product;
	let sheetCatalog = [];
	let whatsappNumber = (process.env["WHATSAPP_ORDER_NUMBER"] || "972508860896").replace(/\D/g, "");
	try {
		const { getLobbyProductsCached, getConfiguredWhatsappNumber } = await import("./lobby.server-BfOE8vcp.mjs").then((n) => n.r);
		whatsappNumber = getConfiguredWhatsappNumber();
		const cachedPromise = getLobbyProductsCached();
		const timeoutPromise = new Promise((resolve) => setTimeout(() => resolve({ products: [] }), 2500));
		sheetCatalog = (await Promise.race([cachedPromise, timeoutPromise])).products;
		product = findProduct(sheetCatalog, body.sku);
	} catch {}
	const apiKey = process.env["GEMINI_API_KEY"] || process.env["GOOGLE_GENERATIVE_AI_API_KEY"];
	if (apiKey) try {
		const google = createGoogle({ apiKey });
		const modelMessages = await convertToModelMessages(body.messages);
		return streamText({
			model: google("gemini-3.6-flash"),
			system: buildSystemPrompt(product, sheetCatalog, whatsappNumber),
			messages: modelMessages,
			abortSignal: request.signal
		}).toUIMessageStreamResponse({
			originalMessages: body.messages,
			onError: (err) => {
				console.error("AI stream error:", err);
				return "אירעה תקלה זמנית במענה החכם. ניתן להמשיך להשתמש במחשבון או לפנות לדלפק.";
			}
		});
	} catch (aiErr) {
		console.warn("Gemini streamText failed, falling back cleanly:", aiErr);
	}
	const lastUserText = body.messages.slice(-1)[0]?.parts?.filter((p) => p.type === "text").map((p) => "text" in p ? p.text : "").join(" ") || "";
	const responseText = buildFallbackResponse(product, lastUserText);
	const stream = createUIMessageStream({ execute: async ({ writer }) => {
		writer.write({ type: "start" });
		writer.write({
			type: "text-start",
			id: "t1"
		});
		for (let i = 0; i < responseText.length; i += 14) {
			writer.write({
				type: "text-delta",
				id: "t1",
				delta: responseText.slice(i, i + 14)
			});
			await new Promise((r) => setTimeout(r, 12));
		}
		writer.write({
			type: "text-end",
			id: "t1"
		});
		writer.write({ type: "finish" });
	} });
	return createUIMessageStreamResponse({ stream });
} } } });
var MAX_QUEUE_LENGTH = 60;
var counterQueueStore = [];
function normalizeCounterStatus(raw) {
	const s = String(raw || "").trim();
	if (s.includes("מוכנ") || s.includes("לוקט") || s.includes("ready")) return "מוכנה לאיסוף";
	if (s.includes("ליקוט") || s.includes("הכנה") || s.includes("picking")) return "בליקוט";
	return "נקלטה";
}
function buildDepositLabel(sku, quantity, explicitDeposit) {
	if (explicitDeposit && explicitDeposit.trim() && explicitDeposit !== "ללא") return explicitDeposit.trim();
	if ([
		"11501",
		"11511",
		"11540",
		"11551",
		"11570"
	].includes(sku)) return "כולל פיקדון בלה (מק״ט 60002)";
	if (sku === "10002" && quantity >= 40 || quantity >= 40) return "כולל פיקדון משטח עץ סבן (מק״ט 60060)";
	return "ללא פיקדון";
}
async function enqueueCounterOrder(input) {
	const now = (/* @__PURE__ */ new Date()).toISOString();
	const orderId = input.id?.trim() || `ORD-${Date.now().toString(36).toUpperCase()}`;
	let resolvedImage = input.image?.trim() || "";
	let resolvedWarehouse = input.warehouseLocation?.trim() || "";
	let resolvedBranch = input.branchName?.trim() || "סניף החרש 10 (מחסן 4)";
	try {
		const { getLobbyProductsCached } = await import("./lobby.server-BfOE8vcp.mjs").then((n) => n.r);
		const { products, media } = await getLobbyProductsCached();
		const matched = products.find((p) => p.sku.trim() === input.sku.trim());
		if (matched) {
			if (!resolvedImage) resolvedImage = resolveProductImage(matched.sku, matched.image, media);
			if (!resolvedWarehouse) resolvedWarehouse = matched.warehouseLocation || matched.preferredWarehouse || "";
			if (!input.branchName && matched.preferredWarehouse) resolvedBranch = matched.preferredWarehouse;
		}
	} catch {}
	const record = {
		id: orderId,
		orderNumber: orderId,
		sku: String(input.sku || "").trim(),
		productName: String(input.productName || "פריט לליקוט").trim(),
		quantity: Math.max(1, Number(input.quantity) || 1),
		unitLabel: String(input.unitLabel || "יח׳").trim(),
		depositLabel: buildDepositLabel(String(input.sku || ""), Number(input.quantity) || 1, input.depositLabel),
		...resolvedImage ? { image: resolvedImage } : {},
		branchName: resolvedBranch,
		...resolvedWarehouse ? { warehouseLocation: resolvedWarehouse } : {},
		...typeof input.stockQuantity === "number" ? { stockQuantity: input.stockQuantity } : {},
		...input.companions?.length ? { companions: input.companions } : {},
		...input.customerName?.trim() ? { customerName: input.customerName.trim() } : {},
		...input.customerPhone?.trim() ? { customerPhone: input.customerPhone.trim() } : {},
		...input.vehicleType?.trim() ? { vehicleType: input.vehicleType.trim() } : {},
		...input.note?.trim() ? { note: input.note.trim() } : {},
		...input.source?.trim() ? { source: input.source.trim() } : {},
		status: normalizeCounterStatus(input.status),
		createdAt: now,
		updatedAt: now
	};
	const existingIdx = counterQueueStore.findIndex((item) => item.id === record.id);
	if (existingIdx >= 0) counterQueueStore[existingIdx] = record;
	else {
		counterQueueStore.unshift(record);
		if (counterQueueStore.length > MAX_QUEUE_LENGTH) counterQueueStore.length = MAX_QUEUE_LENGTH;
	}
	return record;
}
function getCustomerCounterQueue() {
	return counterQueueStore.map((item) => ({
		id: item.id,
		orderNumber: item.orderNumber,
		sku: item.sku,
		productName: item.productName,
		quantity: item.quantity,
		unitLabel: item.unitLabel,
		depositLabel: item.depositLabel || "ללא פיקדון",
		...item.image ? { image: item.image } : {},
		branchName: item.branchName,
		status: item.status,
		createdAt: item.createdAt,
		updatedAt: item.updatedAt
	}));
}
function getRepCounterQueue() {
	return counterQueueStore.map((item) => ({
		id: item.id,
		orderNumber: item.orderNumber,
		sku: item.sku,
		productName: item.productName,
		quantity: item.quantity,
		unitLabel: item.unitLabel,
		depositLabel: item.depositLabel || "ללא פיקדון",
		...item.image ? { image: item.image } : {},
		branchName: item.branchName,
		warehouseLocation: item.warehouseLocation || item.branchName,
		...typeof item.stockQuantity === "number" ? { stockQuantity: item.stockQuantity } : {},
		companions: item.companions || [],
		...item.customerName ? { customerName: item.customerName } : {},
		...item.customerPhone ? { customerPhone: item.customerPhone } : {},
		...item.vehicleType ? { vehicleType: item.vehicleType } : {},
		...item.note ? { note: item.note } : {},
		...item.source ? { source: item.source } : {},
		status: item.status,
		createdAt: item.createdAt,
		updatedAt: item.updatedAt
	}));
}
function updateCounterOrderStatus(id, status, note) {
	const target = counterQueueStore.find((item) => item.id === id || item.orderNumber === id);
	if (!target) return null;
	target.status = status;
	target.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
	if (typeof note === "string" && note.trim()) target.note = note.trim();
	return target;
}
function deleteCounterOrder(id) {
	const idx = counterQueueStore.findIndex((item) => item.id === id || item.orderNumber === id);
	if (idx === -1) return false;
	counterQueueStore.splice(idx, 1);
	return true;
}
var Route$2 = createFileRoute("/api/counter-queue")({ server: { handlers: {
	GET: async ({ request }) => {
		if ((new URL(request.url).searchParams.get("view") === "rep" ? "rep" : "customer") === "rep") {
			if (!verifyAdminRequest(request)) return unauthorizedResponse("גישה לתצוגת נציג דלפק שמורה לצוות המורשה בלבד.");
			return Response.json({
				success: true,
				view: "rep",
				orders: getRepCounterQueue(),
				timestamp: (/* @__PURE__ */ new Date()).toISOString()
			});
		}
		return Response.json({
			success: true,
			view: "customer",
			orders: getCustomerCounterQueue(),
			timestamp: (/* @__PURE__ */ new Date()).toISOString()
		});
	},
	PATCH: async ({ request }) => {
		if (!verifyAdminRequest(request)) return unauthorizedResponse("נדרשת הרשאת נציג דלפק לעדכון סטטוס הזמנה.");
		const body = await request.json().catch(() => ({}));
		const id = String(body.id || "").trim();
		if (!id) return Response.json({
			success: false,
			error: "חסר מזהה הזמנה"
		}, { status: 400 });
		const updated = updateCounterOrderStatus(id, normalizeCounterStatus(body.status), body.note);
		if (!updated) return Response.json({
			success: false,
			error: "הזמנה לא נמצאה בתור"
		}, { status: 404 });
		if (APPS_SCRIPT_ENDPOINT.startsWith("http")) fetch(APPS_SCRIPT_ENDPOINT, {
			method: "POST",
			headers: { "Content-Type": "text/plain;charset=utf-8" },
			body: JSON.stringify({
				action: "update_status",
				orderId: updated.orderNumber,
				status: updated.status,
				note: body.note || ""
			}),
			redirect: "follow",
			signal: AbortSignal.timeout(4500)
		}).catch(() => {});
		return Response.json({
			success: true,
			order: updated
		});
	},
	DELETE: async ({ request }) => {
		if (!verifyAdminRequest(request)) return unauthorizedResponse("נדרשת הרשאת נציג דלפק להסרת הזמנה.");
		const id = new URL(request.url).searchParams.get("id")?.trim() || "";
		if (!id) return Response.json({
			success: false,
			error: "חסר מזהה הזמנה"
		}, { status: 400 });
		const removed = deleteCounterOrder(id);
		return Response.json({
			success: removed,
			id
		});
	}
} } });
function buildArchitecturalVisualizerPrompt({ colorName = "פנינה", colorCode = "0021P", hexCode = "#F5F2EB", finishType = "סופרקריל מט+ (matte/eggshell)" }) {
	return `You are an expert architectural interior visualizer.
Recolor ONLY the main interior wall shown in this room image to the paint color ${colorName} (${colorCode}, HEX: ${hexCode}).

Strict requirements:
1. Preserve all existing light sources, window sunbeams, shadows, ambient occlusion, and reflections.
2. Do not modify, blur, or paint over picture frames, switch plates, skirting boards, crown moldings, ceiling, flooring, or furniture.
3. Simulate an authentic ${finishType} wall paint sheen (e.g. eggshell/matte).
4. The output must be a clean, photorealistic interior photo matching the exact original geometry and composition.`;
}
var Route$1 = createFileRoute("/api/recolor-wall")({ server: { handlers: { POST: async ({ request }) => {
	if (!verifyAdminRequest(request)) return unauthorizedResponse("שימוש בסימולטור AI דורש הזדהות מנהל / עמדת דלפק.");
	const rl = checkRateLimit(request, "recolor-wall", 8, 6e4);
	if (!rl.allowed) return rateLimitResponse(rl.retryAfterSec);
	try {
		const { colorName = "פנינה", colorCode = "0021P", hexCode = "#F5F2EB", finishType = "סופרקריל מט+ (matte)", imageBase64, imageMimeType = "image/jpeg" } = await request.json().catch(() => ({}));
		const prompt = buildArchitecturalVisualizerPrompt({
			colorName,
			colorCode,
			hexCode,
			finishType
		});
		const apiKey = process.env["GEMINI_API_KEY"];
		if (apiKey && imageBase64) try {
			const ai = new GoogleGenAI({
				apiKey,
				httpOptions: { headers: { "User-Agent": "aistudio-build" } }
			});
			const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z]+;base64,/, "");
			const response = await ai.models.generateContent({
				model: "gemini-3.1-flash-lite-image",
				contents: { parts: [{ inlineData: {
					data: cleanBase64,
					mimeType: imageMimeType
				} }, { text: prompt }] }
			});
			for (const part of response.candidates?.[0]?.content?.parts || []) if (part.inlineData) {
				const dataUrl = `data:${part.inlineData.mimeType || "image/png"};base64,${part.inlineData.data}`;
				return Response.json({
					success: true,
					recoloredImage: dataUrl,
					promptUsed: prompt,
					engine: "gemini-3.1-flash-lite-image"
				});
			}
		} catch (err) {
			const errorMsg = err instanceof Error ? err.message : String(err);
			console.warn("Server-side Gemini wall recolor fallback triggered:", errorMsg);
		}
		return Response.json({
			success: true,
			recoloredImage: null,
			promptUsed: prompt,
			color: {
				colorName,
				colorCode,
				hexCode,
				finishType
			},
			engine: "photorealistic-shader-composite"
		});
	} catch (error) {
		const message = error instanceof Error ? error.message : "Unknown error";
		return Response.json({
			success: false,
			error: message
		}, { status: 500 });
	}
} } } });
var DEFAULT_APPS_SCRIPT_URL = APPS_SCRIPT_ENDPOINT;
var Route = createFileRoute("/api/sheets-sync")({ server: { handlers: {
	GET: async () => {
		const webhookUrl = DEFAULT_APPS_SCRIPT_URL;
		try {
			const { getLobbyProductsCached } = await import("./lobby.server-BfOE8vcp.mjs").then((n) => n.r);
			const { products, media, source } = await getLobbyProductsCached();
			return Response.json({
				status: "connected",
				webhookUrl,
				source,
				timestamp: (/* @__PURE__ */ new Date()).toISOString(),
				catalogCount: products.length,
				mediaCount: media.length,
				sheets: ["מילון_לוגיסט", "מאגר_מדיה"]
			});
		} catch (err) {
			return Response.json({
				status: "degraded",
				webhookUrl,
				error: String(err)
			});
		}
	},
	POST: async ({ request }) => {
		try {
			const body = await request.json().catch(() => ({}));
			const webhookUrl = DEFAULT_APPS_SCRIPT_URL;
			if (body.action === "upsert_media") {
				if (!verifyAdminRequest(request)) return unauthorizedResponse("עדכון מדיה במאגר_מדיה מחייב הזדהות מנהל.");
				const mediaPayload = {
					action: "upsert_media",
					mediaCode: body.mediaCode || "",
					eventType: body.eventType || "מוצר",
					lang: body.lang || "he",
					linkedSku: body.linkedSku || "",
					directUrl: body.directUrl || "",
					triggers: body.triggers || "",
					updatedBy: body.updatedBy || "מנהל דלפק"
				};
				let syncedToSheet = false;
				let remoteResult = null;
				try {
					const res = await fetch(webhookUrl, {
						method: "POST",
						headers: { "Content-Type": "text/plain;charset=utf-8" },
						body: JSON.stringify(mediaPayload),
						redirect: "follow",
						signal: AbortSignal.timeout(8e3)
					});
					if (res.ok) {
						remoteResult = await res.json().catch(() => ({ ok: true }));
						syncedToSheet = true;
					}
				} catch (err) {
					console.warn("upsert_media forwarding warning:", err);
				}
				invalidateLobbyCache();
				return Response.json({
					success: true,
					syncedToSheet,
					media: mediaPayload,
					remoteResult
				});
			}
			if (body.action === "log_chat" && body.chat) try {
				const chatPayload = {
					action: "log_chat",
					type: "chat",
					chat: {
						id: body.chat.id || `CHAT-${Date.now().toString(36)}`,
						sku: body.chat.sku || "",
						productName: body.chat.productName || "",
						branch: body.chat.branch || "סניף החרש 10 (מחסן 4)",
						question: body.chat.question || "",
						answer: body.chat.answer || "",
						quantity: body.chat.quantity || 0,
						dispatched: Boolean(body.chat.dispatched),
						duration: body.chat.duration || 0
					},
					timestamp: (/* @__PURE__ */ new Date()).toISOString()
				};
				const result = await (await fetch(webhookUrl, {
					method: "POST",
					headers: { "Content-Type": "text/plain;charset=utf-8" },
					body: JSON.stringify(chatPayload),
					redirect: "follow",
					signal: AbortSignal.timeout(6e3)
				})).json().catch(() => ({ success: true }));
				return Response.json({
					success: true,
					syncedToSheet: true,
					chatLogged: true,
					result
				});
			} catch (chatErr) {
				return Response.json({
					success: false,
					syncedToSheet: false,
					error: String(chatErr)
				});
			}
			if (!body.order) return Response.json({
				success: false,
				error: "חסרים פרטי הזמנה לשליחה"
			}, { status: 400 });
			const queuedOrder = await enqueueCounterOrder({
				...body.order.id ? { id: body.order.id } : {},
				sku: body.order.sku,
				productName: body.order.productName,
				quantity: body.order.quantity,
				unitLabel: body.order.unitLabel || "יח׳",
				...body.order.deposit ? { depositLabel: body.order.deposit } : {},
				branchName: body.order.branchName || body.order.warehouse || "סניף החרש 10 (מחסן 4)",
				...body.order.warehouse ? { warehouseLocation: body.order.warehouse } : {},
				...body.order.companions ? { companions: body.order.companions } : {},
				...body.order.clientName ? { customerName: body.order.clientName } : {},
				...body.order.clientPhone ? { customerPhone: body.order.clientPhone } : {},
				...body.order.vehicleType ? { vehicleType: body.order.vehicleType } : {},
				...body.order.note ? { note: body.order.note } : {},
				source: body.order.source || "סריקת QR / PWA"
			});
			let syncedToGoogleSheet = false;
			if (webhookUrl && webhookUrl.startsWith("http")) try {
				const orderPayload = {
					action: "append_order",
					type: "order",
					orderId: queuedOrder.orderNumber,
					order: {
						orderId: queuedOrder.orderNumber,
						sku: queuedOrder.sku,
						productName: queuedOrder.productName,
						quantity: queuedOrder.quantity,
						unitLabel: queuedOrder.unitLabel,
						originWarehouse: queuedOrder.branchName,
						destinationAddress: queuedOrder.note || "איסוף עצמי",
						items: [{
							sku: queuedOrder.sku,
							name: queuedOrder.productName,
							quantity: queuedOrder.quantity,
							unitLabel: queuedOrder.unitLabel
						}],
						clientName: queuedOrder.customerName || "",
						clientNumber: queuedOrder.customerPhone || "",
						source: body.order.source || "סריקת QR / PWA",
						screenId: body.order.screenId || "pwa_client",
						status: queuedOrder.status,
						note: queuedOrder.note || ""
					},
					timestamp: (/* @__PURE__ */ new Date()).toISOString()
				};
				syncedToGoogleSheet = (await fetch(webhookUrl, {
					method: "POST",
					headers: { "Content-Type": "text/plain;charset=utf-8" },
					body: JSON.stringify(orderPayload),
					redirect: "follow",
					signal: AbortSignal.timeout(7e3)
				})).ok;
			} catch (forwardErr) {
				console.warn("Could not forward order to Google Sheets Apps Script:", forwardErr);
			}
			return Response.json({
				success: true,
				syncedToGoogleSheet,
				id: queuedOrder.id,
				orderId: queuedOrder.orderNumber,
				order: queuedOrder,
				message: "ההזמנה נקלטה בתור הדלפק"
			});
		} catch (error) {
			console.error("Sheets sync error:", error);
			return Response.json({
				success: false,
				error: "Internal sync error",
				details: String(error)
			}, { status: 500 });
		}
	}
} } });
var IndexRoute = Route$5.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$6
});
var ApiAdminAuthRoute = Route$4.update({
	id: "/api/admin-auth",
	path: "/api/admin-auth",
	getParentRoute: () => Route$6
});
var ApiChatRoute = Route$3.update({
	id: "/api/chat",
	path: "/api/chat",
	getParentRoute: () => Route$6
});
var ApiCounterQueueRoute = Route$2.update({
	id: "/api/counter-queue",
	path: "/api/counter-queue",
	getParentRoute: () => Route$6
});
var ApiRecolorWallRoute = Route$1.update({
	id: "/api/recolor-wall",
	path: "/api/recolor-wall",
	getParentRoute: () => Route$6
});
var ApiSheetsSyncRoute = Route.update({
	id: "/api/sheets-sync",
	path: "/api/sheets-sync",
	getParentRoute: () => Route$6
});
var ProductIndexRoute = Route$8.update({
	id: "/product/",
	path: "/product/",
	getParentRoute: () => Route$6
});
var rootRouteChildren = {
	IndexRoute,
	ApiAdminAuthRoute,
	ApiChatRoute,
	ApiCounterQueueRoute,
	ApiRecolorWallRoute,
	ApiSheetsSyncRoute,
	ProductSkuRoute: Route$7.update({
		id: "/product/$sku",
		path: "/product/$sku",
		getParentRoute: () => Route$6
	}),
	ProductIndexRoute
};
var routeTree = Route$6._addFileChildren(rootRouteChildren)._addFileTypes();
var getRouter = () => {
	const queryClient = new QueryClient();
	return createRouter({
		routeTree,
		context: { queryClient },
		scrollRestoration: true,
		defaultPreloadStaleTime: 0
	});
};
//#endregion
export { getRouter };
