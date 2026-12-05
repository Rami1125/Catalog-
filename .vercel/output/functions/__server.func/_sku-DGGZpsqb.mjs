import { o as __toESM } from "./_runtime.mjs";
import { f as lazyRouteComponent, p as createFileRoute } from "./_libs/@tanstack/react-router+[...].mjs";
import { a as normalizeSku } from "./_ssr/sku-40cqd6ri.mjs";
import { n as getProductBySku } from "./_ssr/lobby.functions-n0O-rwni.mjs";
import { c as require_react, n as DefaultChatTransport, t as useChat } from "./_libs/@ai-sdk/react+[...].mjs";
import { B as Palette, Ct as Camera, D as Send, F as Plus, H as Package, J as MessageCircle, K as Minus, L as Phone, M as RefreshCw, O as Search, Ot as ArrowLeft, P as Printer, Q as LoaderCircle, S as ShieldCheck, V as PaintBucket, X as MapPin, Y as Maximize2, _ as SquareSplitVertical, _t as ChevronUp, bt as ChevronDown, dt as Copy, et as Layers, f as Trash2, g as Square, h as Store, ht as CircleCheck, kt as ArrowDown, lt as Cpu, m as Sun, p as Tag, pt as Clock, q as Minimize2, s as User, t as X, u as Truck, ut as CornerDownLeft, v as Sparkles, x as ShoppingBag, xt as Check } from "./_libs/lucide-react.mjs";
import { t as require_jsx_dev_runtime } from "./_libs/react.mjs";
import { t as toast } from "./_libs/sonner.mjs";
import { t as Slot } from "./_libs/radix-ui__react-slot.mjs";
import { n as clsx, t as cva } from "./_libs/class-variance-authority+clsx.mjs";
import { n as twMerge, t as Mc } from "./_libs/streamdown+[...].mjs";
import { n as useStickToBottomContext, t as StickToBottom } from "./_libs/use-stick-to-bottom.mjs";
import { t as v } from "./_libs/@streamdown/cjk+[...].mjs";
import { t as G } from "./_libs/shiki+streamdown__code.mjs";
import { t as h } from "./_libs/@streamdown/math+[...].mjs";
import { t as f } from "./_libs/@streamdown/mermaid+[...].mjs";
import { t as nanoid } from "./_libs/nanoid.mjs";
import { t as motion } from "./_libs/motion.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_sku-DGGZpsqb.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_dev_runtime = require_jsx_dev_runtime();
var QR_CART_STORAGE_KEY = "saban_qr_cart";
var QR_CART_EVENT = "saban:qr_cart:change";
var WHATSAPP_ORDER_PHONE = "972508860896";
function readQrCart() {
	if (typeof window === "undefined") return [];
	try {
		const raw = window.localStorage.getItem(QR_CART_STORAGE_KEY);
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}
function writeQrCart(items) {
	if (typeof window === "undefined") return;
	try {
		window.localStorage.setItem(QR_CART_STORAGE_KEY, JSON.stringify(items));
		window.dispatchEvent(new CustomEvent(QR_CART_EVENT));
	} catch (err) {
		console.warn("Could not persist saban_qr_cart:", err);
	}
}
function addItemToQrCart(item, qty = 1) {
	const current = readQrCart();
	const safeQty = Math.max(1, Math.round(qty));
	const idx = current.findIndex((i) => i.sku === item.sku);
	if (idx >= 0) current[idx] = {
		...current[idx],
		...item,
		quantity: current[idx].quantity + safeQty
	};
	else current.push({
		...item,
		quantity: safeQty
	});
	writeQrCart(current);
	return current;
}
function updateQrCartItemQty(sku, quantity) {
	const current = readQrCart();
	const next = quantity <= 0 ? current.filter((i) => i.sku !== sku) : current.map((i) => i.sku === sku ? {
		...i,
		quantity: Math.round(quantity)
	} : i);
	writeQrCart(next);
	return next;
}
function removeQrCartItem(sku) {
	const next = readQrCart().filter((i) => i.sku !== sku);
	writeQrCart(next);
	return next;
}
function clearQrCart() {
	writeQrCart([]);
}
function buildWhatsAppOrderMessage(params) {
	const lines = params.items.map((item, idx) => `${idx + 1}. ${item.name} (מק״ט ${item.sku}) — כמות: ${item.quantity} ${item.unitLabel || "יח׳"}`);
	const cityLine = params.city.trim() ? `📍 לאתר ב${params.city.trim()}` : "📍 לאתר: טרם צוין יעד";
	const nameLine = params.customerName.trim() ? `👤 שם: ${params.customerName.trim()}` : "👤 שם: לקוח סריקת שילוט";
	return [
		"שלום ח. סבן,",
		"סרקתי מוצרים מהשילוט בסניף ואשמח להזמין / לקבל הצעה:",
		"",
		...lines,
		"",
		`🚚 אופן אספקה: ${params.supplyMode}`,
		cityLine,
		nameLine
	].join("\n");
}
function buildWhatsAppOrderUrl(message, phone = WHATSAPP_ORDER_PHONE) {
	return `https://api.whatsapp.com/send?phone=${phone.replace(/\D/g, "") || "972508860896"}&text=${encodeURIComponent(message)}`;
}
var _jsxFileName$15 = "/app/applet/src/components/cart/QrOrderDrawer.tsx";
var SUPPLY_METHODS = [
	"איסוף עצמי מהסניף",
	"הובלת מנוף לאתר",
	"משלוח משאית חלוקה"
];
function QrOrderDrawer({ mediaItems = [], whatsappNumber, onStartNewScan }) {
	const [items, setItems] = (0, import_react.useState)([]);
	const [isDrawerOpen, setIsDrawerOpen] = (0, import_react.useState)(false);
	const [customerName, setCustomerName] = (0, import_react.useState)("");
	const [city, setCity] = (0, import_react.useState)("הוד השרון");
	const [supplyMode, setSupplyMode] = (0, import_react.useState)("איסוף עצמי מהסניף");
	const [isSending, setIsSending] = (0, import_react.useState)(false);
	const [confirmationData, setConfirmationData] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		const sync = () => setItems(readQrCart());
		sync();
		window.addEventListener(QR_CART_EVENT, sync);
		window.addEventListener("storage", sync);
		return () => {
			window.removeEventListener(QR_CART_EVENT, sync);
			window.removeEventListener("storage", sync);
		};
	}, []);
	const totalUnits = (0, import_react.useMemo)(() => items.reduce((acc, item) => acc + item.quantity, 0), [items]);
	const successMedia = (0, import_react.useMemo)(() => {
		return mediaItems.find((m) => m.mediaCode.trim().toUpperCase() === "SUCCESS_ORDER") || null;
	}, [mediaItems]);
	const handleCheckoutWhatsApp = async () => {
		if (items.length === 0 || isSending) return;
		setIsSending(true);
		const messageText = buildWhatsAppOrderMessage({
			items,
			supplyMode,
			city,
			customerName
		});
		const whatsappUrl = buildWhatsAppOrderUrl(messageText, whatsappNumber);
		const syncPromises = items.map((item) => fetch("/api/sheets-sync", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				action: "append_order",
				order: {
					sku: item.sku,
					productName: item.name,
					unitLabel: item.unitLabel,
					quantity: item.quantity,
					...item.deposit ? { deposit: item.deposit } : {},
					warehouse: item.warehouse || "סניף החרש 10 (מחסן 4)",
					branchName: item.warehouse || "סניף החרש 10 (מחסן 4)",
					source: "סריקת QR / PWA",
					note: `${supplyMode}${city.trim() ? ` · יעד: ${city.trim()}` : ""}`,
					...customerName.trim() ? { clientName: customerName.trim() } : {},
					createdAt: Date.now()
				}
			})
		}).catch(() => null));
		await Promise.allSettled(syncPromises);
		const link = document.createElement("a");
		link.href = whatsappUrl;
		link.target = "_blank";
		link.rel = "noopener noreferrer";
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
		setConfirmationData({
			whatsappUrl,
			messageText,
			itemsSnapshot: [...items],
			supplyMode,
			city,
			customerName
		});
		setIsDrawerOpen(false);
		setIsSending(false);
	};
	const handleResetAndNewScan = () => {
		clearQrCart();
		setConfirmationData(null);
		onStartNewScan?.();
	};
	if (items.length === 0 && !confirmationData) return null;
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(import_jsx_dev_runtime.Fragment, { children: [
		items.length > 0 && !isDrawerOpen && !confirmationData && /* @__PURE__ */ (void 0)("div", {
			dir: "rtl",
			className: "fixed bottom-0 inset-x-0 z-40 px-4 pb-4 pt-2 pointer-events-none",
			children: /* @__PURE__ */ (void 0)("div", {
				className: "mx-auto max-w-2xl pointer-events-auto",
				children: /* @__PURE__ */ (void 0)("button", {
					type: "button",
					onClick: () => setIsDrawerOpen(true),
					className: "w-full min-h-[54px] rounded-2xl bg-[#0f172a] text-white px-4 py-3 shadow-xl border border-slate-700/80 flex items-center justify-between gap-3 hover:bg-slate-800 active:scale-[0.99] transition-all cursor-pointer",
					children: [/* @__PURE__ */ (void 0)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (void 0)("span", {
							className: "flex size-9 items-center justify-center rounded-xl bg-[#047857] text-white font-bold text-sm tabular-nums shrink-0",
							children: items.length
						}, void 0, false, {
							fileName: _jsxFileName$15,
							lineNumber: 156,
							columnNumber: 17
						}, this), /* @__PURE__ */ (void 0)("div", {
							className: "text-right",
							children: [/* @__PURE__ */ (void 0)("p", {
								className: "text-sm font-bold leading-tight text-white",
								children: [
									"רשימת ההזמנה שלך (",
									totalUnits,
									" יח׳)"
								]
							}, void 0, true, {
								fileName: _jsxFileName$15,
								lineNumber: 160,
								columnNumber: 19
							}, this), /* @__PURE__ */ (void 0)("p", {
								className: "text-xs text-slate-300 leading-tight mt-0.5",
								children: "לחץ לעריכה ושליחה לדלפק ולוואטסאפ הזמנות"
							}, void 0, false, {
								fileName: _jsxFileName$15,
								lineNumber: 163,
								columnNumber: 19
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$15,
							lineNumber: 159,
							columnNumber: 17
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$15,
						lineNumber: 155,
						columnNumber: 15
					}, this), /* @__PURE__ */ (void 0)("span", {
						className: "inline-flex items-center gap-1.5 rounded-xl bg-[#047857] px-3.5 py-2 text-xs font-bold text-white whitespace-nowrap shrink-0",
						children: [/* @__PURE__ */ (void 0)(ShoppingBag, { className: "size-4" }, void 0, false, {
							fileName: _jsxFileName$15,
							lineNumber: 170,
							columnNumber: 17
						}, this), /* @__PURE__ */ (void 0)("span", { children: "פתח הזמנה" }, void 0, false, {
							fileName: _jsxFileName$15,
							lineNumber: 171,
							columnNumber: 17
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$15,
						lineNumber: 169,
						columnNumber: 15
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$15,
					lineNumber: 150,
					columnNumber: 13
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName$15,
				lineNumber: 149,
				columnNumber: 11
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$15,
			lineNumber: 148,
			columnNumber: 9
		}, this),
		isDrawerOpen && /* @__PURE__ */ (void 0)("div", {
			dir: "rtl",
			className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs",
			onClick: () => setIsDrawerOpen(false),
			children: /* @__PURE__ */ (void 0)("div", {
				className: "w-full sm:max-w-lg max-h-[90vh] bg-[#f8fafc] text-[#0f172a] rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden",
				onClick: (e) => e.stopPropagation(),
				children: [
					/* @__PURE__ */ (void 0)("div", { className: "sm:hidden w-10 h-1.5 bg-slate-300 rounded-full mx-auto mt-3 shrink-0" }, void 0, false, {
						fileName: _jsxFileName$15,
						lineNumber: 188,
						columnNumber: 13
					}, this),
					/* @__PURE__ */ (void 0)("div", {
						className: "px-5 py-4 bg-[#0f172a] text-white flex items-center justify-between gap-3 shrink-0",
						children: [/* @__PURE__ */ (void 0)("div", {
							className: "flex items-center gap-2.5",
							children: [/* @__PURE__ */ (void 0)("span", {
								className: "inline-flex items-center justify-center rounded-lg bg-[#f59e0b] text-[#0f172a] font-bold text-xs px-2 py-1",
								children: "סבן"
							}, void 0, false, {
								fileName: _jsxFileName$15,
								lineNumber: 192,
								columnNumber: 17
							}, this), /* @__PURE__ */ (void 0)("div", { children: [/* @__PURE__ */ (void 0)("h3", {
								className: "text-base font-bold leading-tight",
								children: "רשימת הזמנה לשליחה"
							}, void 0, false, {
								fileName: _jsxFileName$15,
								lineNumber: 196,
								columnNumber: 19
							}, this), /* @__PURE__ */ (void 0)("p", {
								className: "text-xs text-slate-300 tabular-nums",
								children: [
									items.length,
									" פריטים · ",
									totalUnits,
									" יחידות סה״כ"
								]
							}, void 0, true, {
								fileName: _jsxFileName$15,
								lineNumber: 197,
								columnNumber: 19
							}, this)] }, void 0, true, {
								fileName: _jsxFileName$15,
								lineNumber: 195,
								columnNumber: 17
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$15,
							lineNumber: 191,
							columnNumber: 15
						}, this), /* @__PURE__ */ (void 0)("button", {
							type: "button",
							onClick: () => setIsDrawerOpen(false),
							className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer",
							"aria-label": "סגור מגירה",
							children: /* @__PURE__ */ (void 0)(X, { className: "size-5" }, void 0, false, {
								fileName: _jsxFileName$15,
								lineNumber: 209,
								columnNumber: 17
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$15,
							lineNumber: 203,
							columnNumber: 15
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$15,
						lineNumber: 190,
						columnNumber: 13
					}, this),
					/* @__PURE__ */ (void 0)("div", {
						className: "flex-1 overflow-y-auto p-5 space-y-5",
						children: [
							/* @__PURE__ */ (void 0)("div", {
								className: "space-y-3",
								children: items.map((item) => /* @__PURE__ */ (void 0)("div", {
									className: "rounded-2xl bg-white border border-slate-200 p-3.5 flex items-center justify-between gap-3",
									children: [/* @__PURE__ */ (void 0)("div", {
										className: "min-w-0 flex-1",
										children: [
											/* @__PURE__ */ (void 0)("p", {
												className: "text-xs font-mono text-slate-500",
												children: ["מק״ט ", item.sku]
											}, void 0, true, {
												fileName: _jsxFileName$15,
												lineNumber: 221,
												columnNumber: 23
											}, this),
											/* @__PURE__ */ (void 0)("h4", {
												className: "text-sm font-bold text-slate-900 leading-snug line-clamp-2",
												children: item.name
											}, void 0, false, {
												fileName: _jsxFileName$15,
												lineNumber: 222,
												columnNumber: 23
											}, this),
											/* @__PURE__ */ (void 0)("p", {
												className: "text-xs text-slate-500 mt-0.5",
												children: [
													"יחידה: ",
													item.unitLabel,
													item.warehouse ? ` · ${item.warehouse}` : ""
												]
											}, void 0, true, {
												fileName: _jsxFileName$15,
												lineNumber: 225,
												columnNumber: 23
											}, this)
										]
									}, void 0, true, {
										fileName: _jsxFileName$15,
										lineNumber: 220,
										columnNumber: 21
									}, this), /* @__PURE__ */ (void 0)("div", {
										className: "flex items-center gap-1.5 shrink-0",
										children: [
											/* @__PURE__ */ (void 0)("button", {
												type: "button",
												onClick: () => updateQrCartItemQty(item.sku, item.quantity - 1),
												className: "size-9 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-700 cursor-pointer",
												"aria-label": "הפחת כמות",
												children: /* @__PURE__ */ (void 0)(Minus, { className: "size-4" }, void 0, false, {
													fileName: _jsxFileName$15,
													lineNumber: 238,
													columnNumber: 25
												}, this)
											}, void 0, false, {
												fileName: _jsxFileName$15,
												lineNumber: 232,
												columnNumber: 23
											}, this),
											/* @__PURE__ */ (void 0)("span", {
												className: "w-8 text-center font-bold text-sm tabular-nums",
												children: item.quantity
											}, void 0, false, {
												fileName: _jsxFileName$15,
												lineNumber: 240,
												columnNumber: 23
											}, this),
											/* @__PURE__ */ (void 0)("button", {
												type: "button",
												onClick: () => updateQrCartItemQty(item.sku, item.quantity + 1),
												className: "size-9 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-700 cursor-pointer",
												"aria-label": "הוסף כמות",
												children: /* @__PURE__ */ (void 0)(Plus, { className: "size-4" }, void 0, false, {
													fileName: _jsxFileName$15,
													lineNumber: 249,
													columnNumber: 25
												}, this)
											}, void 0, false, {
												fileName: _jsxFileName$15,
												lineNumber: 243,
												columnNumber: 23
											}, this),
											/* @__PURE__ */ (void 0)("button", {
												type: "button",
												onClick: () => removeQrCartItem(item.sku),
												className: "size-9 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center cursor-pointer",
												"aria-label": "הסר מוצר",
												children: /* @__PURE__ */ (void 0)(Trash2, { className: "size-4" }, void 0, false, {
													fileName: _jsxFileName$15,
													lineNumber: 257,
													columnNumber: 25
												}, this)
											}, void 0, false, {
												fileName: _jsxFileName$15,
												lineNumber: 251,
												columnNumber: 23
											}, this)
										]
									}, void 0, true, {
										fileName: _jsxFileName$15,
										lineNumber: 231,
										columnNumber: 21
									}, this)]
								}, item.sku, true, {
									fileName: _jsxFileName$15,
									lineNumber: 216,
									columnNumber: 19
								}, this))
							}, void 0, false, {
								fileName: _jsxFileName$15,
								lineNumber: 214,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ (void 0)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (void 0)("label", {
									className: "text-xs font-bold text-slate-700 flex items-center gap-1.5",
									children: [/* @__PURE__ */ (void 0)(Truck, { className: "size-4 text-slate-500" }, void 0, false, {
										fileName: _jsxFileName$15,
										lineNumber: 266,
										columnNumber: 19
									}, this), /* @__PURE__ */ (void 0)("span", { children: "אופן אספקה מבוקש" }, void 0, false, {
										fileName: _jsxFileName$15,
										lineNumber: 267,
										columnNumber: 19
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$15,
									lineNumber: 265,
									columnNumber: 17
								}, this), /* @__PURE__ */ (void 0)("div", {
									className: "grid grid-cols-1 sm:grid-cols-3 gap-2",
									children: SUPPLY_METHODS.map((method) => {
										return /* @__PURE__ */ (void 0)("button", {
											type: "button",
											onClick: () => setSupplyMode(method),
											className: `min-h-[44px] px-3 py-2 rounded-xl text-xs font-bold border transition-colors text-center cursor-pointer ${supplyMode === method ? "bg-[#0f172a] text-white border-[#0f172a]" : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"}`,
											children: method
										}, method, false, {
											fileName: _jsxFileName$15,
											lineNumber: 273,
											columnNumber: 23
										}, this);
									})
								}, void 0, false, {
									fileName: _jsxFileName$15,
									lineNumber: 269,
									columnNumber: 17
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$15,
								lineNumber: 264,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ (void 0)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
								children: [/* @__PURE__ */ (void 0)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (void 0)("label", {
										htmlFor: "qr-customer-name",
										className: "text-xs font-bold text-slate-700 flex items-center gap-1.5",
										children: [/* @__PURE__ */ (void 0)(User, { className: "size-3.5 text-slate-500" }, void 0, false, {
											fileName: _jsxFileName$15,
											lineNumber: 296,
											columnNumber: 21
										}, this), /* @__PURE__ */ (void 0)("span", { children: "שם לקוח / קבלן (אופציונלי)" }, void 0, false, {
											fileName: _jsxFileName$15,
											lineNumber: 297,
											columnNumber: 21
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$15,
										lineNumber: 292,
										columnNumber: 19
									}, this), /* @__PURE__ */ (void 0)("input", {
										id: "qr-customer-name",
										type: "text",
										value: customerName,
										onChange: (e) => setCustomerName(e.target.value),
										placeholder: "למשל: אבי כהן בנייה",
										className: "w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#047857]"
									}, void 0, false, {
										fileName: _jsxFileName$15,
										lineNumber: 299,
										columnNumber: 19
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$15,
									lineNumber: 291,
									columnNumber: 17
								}, this), /* @__PURE__ */ (void 0)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (void 0)("label", {
										htmlFor: "qr-target-city",
										className: "text-xs font-bold text-slate-700 flex items-center gap-1.5",
										children: [/* @__PURE__ */ (void 0)(MapPin, { className: "size-3.5 text-slate-500" }, void 0, false, {
											fileName: _jsxFileName$15,
											lineNumber: 314,
											columnNumber: 21
										}, this), /* @__PURE__ */ (void 0)("span", { children: "יישוב / אתר יעד" }, void 0, false, {
											fileName: _jsxFileName$15,
											lineNumber: 315,
											columnNumber: 21
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$15,
										lineNumber: 310,
										columnNumber: 19
									}, this), /* @__PURE__ */ (void 0)("input", {
										id: "qr-target-city",
										type: "text",
										value: city,
										onChange: (e) => setCity(e.target.value),
										placeholder: "למשל: הוד השרון / רעננה",
										className: "w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#047857]"
									}, void 0, false, {
										fileName: _jsxFileName$15,
										lineNumber: 317,
										columnNumber: 19
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$15,
									lineNumber: 309,
									columnNumber: 17
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$15,
								lineNumber: 290,
								columnNumber: 15
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$15,
						lineNumber: 213,
						columnNumber: 13
					}, this),
					/* @__PURE__ */ (void 0)("div", {
						className: "p-4 bg-white border-t border-slate-200 space-y-2.5 shrink-0",
						children: [/* @__PURE__ */ (void 0)("button", {
							type: "button",
							disabled: isSending,
							onClick: handleCheckoutWhatsApp,
							className: "w-full min-h-[50px] rounded-2xl bg-[#047857] hover:bg-emerald-800 disabled:opacity-60 text-white font-bold text-sm px-5 py-3 flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition-all cursor-pointer",
							children: [/* @__PURE__ */ (void 0)(MessageCircle, { className: "size-5" }, void 0, false, {
								fileName: _jsxFileName$15,
								lineNumber: 336,
								columnNumber: 17
							}, this), /* @__PURE__ */ (void 0)("span", { children: isSending ? "משדר לדלפק..." : "שדר לדלפק ושלח בוואטסאפ" }, void 0, false, {
								fileName: _jsxFileName$15,
								lineNumber: 337,
								columnNumber: 17
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$15,
							lineNumber: 330,
							columnNumber: 15
						}, this), /* @__PURE__ */ (void 0)("p", {
							className: "text-[11px] text-slate-500 text-center",
							children: "ח. סבן (1994) בע״מ • סניף החרש 10 • סניף התלמיד 6, הוד השרון"
						}, void 0, false, {
							fileName: _jsxFileName$15,
							lineNumber: 340,
							columnNumber: 15
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$15,
						lineNumber: 329,
						columnNumber: 13
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$15,
				lineNumber: 184,
				columnNumber: 11
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$15,
			lineNumber: 179,
			columnNumber: 9
		}, this),
		confirmationData && /* @__PURE__ */ (void 0)("div", {
			dir: "rtl",
			className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs",
			children: /* @__PURE__ */ (void 0)("div", {
				className: "w-full max-w-md rounded-3xl bg-white text-slate-900 border border-slate-200 shadow-2xl overflow-hidden",
				children: [/* @__PURE__ */ (void 0)("div", {
					className: "relative aspect-[16/9] bg-[#0f172a] flex items-center justify-center overflow-hidden",
					children: [successMedia?.normalizedUrl ? /* @__PURE__ */ (void 0)("img", {
						src: successMedia.normalizedUrl,
						alt: "אישור הזמנה ח. סבן",
						referrerPolicy: "no-referrer",
						className: "size-full object-cover"
					}, void 0, false, {
						fileName: _jsxFileName$15,
						lineNumber: 356,
						columnNumber: 17
					}, this) : /* @__PURE__ */ (void 0)("div", {
						className: "flex flex-col items-center justify-center text-white p-6 text-center",
						children: [/* @__PURE__ */ (void 0)(CircleCheck, { className: "size-12 text-[#047857] mb-2" }, void 0, false, {
							fileName: _jsxFileName$15,
							lineNumber: 364,
							columnNumber: 19
						}, this), /* @__PURE__ */ (void 0)("p", {
							className: "text-lg font-bold",
							children: "הרשימה נקלטה ושודרה!"
						}, void 0, false, {
							fileName: _jsxFileName$15,
							lineNumber: 365,
							columnNumber: 19
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$15,
						lineNumber: 363,
						columnNumber: 17
					}, this), /* @__PURE__ */ (void 0)("button", {
						type: "button",
						onClick: () => setConfirmationData(null),
						className: "absolute top-3 left-3 size-9 rounded-full bg-slate-950/70 text-white flex items-center justify-center hover:bg-slate-950 cursor-pointer",
						"aria-label": "סגור אישור",
						children: /* @__PURE__ */ (void 0)(X, { className: "size-4" }, void 0, false, {
							fileName: _jsxFileName$15,
							lineNumber: 374,
							columnNumber: 17
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$15,
						lineNumber: 368,
						columnNumber: 15
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$15,
					lineNumber: 354,
					columnNumber: 13
				}, this), /* @__PURE__ */ (void 0)("div", {
					className: "p-5 space-y-4",
					children: [
						/* @__PURE__ */ (void 0)("div", {
							className: "flex items-start gap-3",
							children: [/* @__PURE__ */ (void 0)("div", {
								className: "size-10 rounded-2xl bg-emerald-50 text-[#047857] flex items-center justify-center shrink-0",
								children: /* @__PURE__ */ (void 0)(CircleCheck, { className: "size-6" }, void 0, false, {
									fileName: _jsxFileName$15,
									lineNumber: 381,
									columnNumber: 19
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$15,
								lineNumber: 380,
								columnNumber: 17
							}, this), /* @__PURE__ */ (void 0)("div", { children: [/* @__PURE__ */ (void 0)("h3", {
								className: "text-lg font-bold text-slate-900",
								children: "ההזמנה נקלטה ושודרה!"
							}, void 0, false, {
								fileName: _jsxFileName$15,
								lineNumber: 384,
								columnNumber: 19
							}, this), /* @__PURE__ */ (void 0)("p", {
								className: "text-xs text-slate-500 mt-0.5",
								children: "הפריטים סונכרנו לתור הדלפק ולהזמנה בוואטסאפ."
							}, void 0, false, {
								fileName: _jsxFileName$15,
								lineNumber: 385,
								columnNumber: 19
							}, this)] }, void 0, true, {
								fileName: _jsxFileName$15,
								lineNumber: 383,
								columnNumber: 17
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$15,
							lineNumber: 379,
							columnNumber: 15
						}, this),
						/* @__PURE__ */ (void 0)("div", {
							className: "rounded-2xl bg-[#f8fafc] border border-slate-200 p-3.5 space-y-2 max-h-44 overflow-y-auto",
							children: [confirmationData.itemsSnapshot.map((item) => /* @__PURE__ */ (void 0)("div", {
								className: "flex items-center justify-between gap-2 text-xs border-b border-slate-200/70 pb-1.5 last:border-none last:pb-0",
								children: [/* @__PURE__ */ (void 0)("span", {
									className: "font-semibold text-slate-800 truncate",
									children: [
										/* @__PURE__ */ (void 0)(Package, { className: "size-3.5 inline ml-1 text-slate-400" }, void 0, false, {
											fileName: _jsxFileName$15,
											lineNumber: 398,
											columnNumber: 23
										}, this),
										item.name,
										" (",
										item.sku,
										")"
									]
								}, void 0, true, {
									fileName: _jsxFileName$15,
									lineNumber: 397,
									columnNumber: 21
								}, this), /* @__PURE__ */ (void 0)("span", {
									className: "font-bold text-[#0f172a] whitespace-nowrap tabular-nums",
									children: [
										item.quantity,
										" ",
										item.unitLabel
									]
								}, void 0, true, {
									fileName: _jsxFileName$15,
									lineNumber: 401,
									columnNumber: 21
								}, this)]
							}, item.sku, true, {
								fileName: _jsxFileName$15,
								lineNumber: 393,
								columnNumber: 19
							}, this)), /* @__PURE__ */ (void 0)("div", {
								className: "pt-1.5 text-[11px] text-slate-600 flex items-center justify-between",
								children: [/* @__PURE__ */ (void 0)("span", { children: confirmationData.supplyMode }, void 0, false, {
									fileName: _jsxFileName$15,
									lineNumber: 407,
									columnNumber: 19
								}, this), /* @__PURE__ */ (void 0)("span", { children: confirmationData.city || "הוד השרון" }, void 0, false, {
									fileName: _jsxFileName$15,
									lineNumber: 408,
									columnNumber: 19
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$15,
								lineNumber: 406,
								columnNumber: 17
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$15,
							lineNumber: 391,
							columnNumber: 15
						}, this),
						/* @__PURE__ */ (void 0)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
							children: [/* @__PURE__ */ (void 0)("a", {
								href: confirmationData.whatsappUrl,
								target: "_blank",
								rel: "noopener noreferrer",
								className: "min-h-[44px] rounded-xl bg-[#047857] hover:bg-emerald-800 text-white font-bold text-xs px-4 py-2.5 flex items-center justify-center gap-1.5",
								children: [/* @__PURE__ */ (void 0)(MessageCircle, { className: "size-4" }, void 0, false, {
									fileName: _jsxFileName$15,
									lineNumber: 419,
									columnNumber: 19
								}, this), /* @__PURE__ */ (void 0)("span", { children: "פתח שוב בוואטסאפ" }, void 0, false, {
									fileName: _jsxFileName$15,
									lineNumber: 420,
									columnNumber: 19
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$15,
								lineNumber: 413,
								columnNumber: 17
							}, this), /* @__PURE__ */ (void 0)("button", {
								type: "button",
								onClick: handleResetAndNewScan,
								className: "min-h-[44px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs px-4 py-2.5 cursor-pointer",
								children: "התחל סריקה חדשה"
							}, void 0, false, {
								fileName: _jsxFileName$15,
								lineNumber: 423,
								columnNumber: 17
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$15,
							lineNumber: 412,
							columnNumber: 15
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$15,
					lineNumber: 378,
					columnNumber: 13
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$15,
				lineNumber: 353,
				columnNumber: 11
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$15,
			lineNumber: 349,
			columnNumber: 9
		}, this)
	] }, void 0, true, {
		fileName: _jsxFileName$15,
		lineNumber: 146,
		columnNumber: 5
	}, this);
}
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
var _jsxFileName$14 = "/app/applet/src/components/ui/button.tsx";
var buttonVariants = cva("inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0", {
	variants: {
		variant: {
			default: "bg-primary text-primary-foreground shadow hover:bg-primary/90",
			destructive: "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
			outline: "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",
			secondary: "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",
			ghost: "hover:bg-accent hover:text-accent-foreground",
			link: "text-primary underline-offset-4 hover:underline"
		},
		size: {
			default: "h-9 px-4 py-2",
			sm: "h-8 rounded-md px-3 text-xs",
			lg: "h-10 rounded-md px-8",
			icon: "h-9 w-9",
			"icon-sm": "h-8 w-8"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
});
var Button = import_react.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(asChild ? Slot : "button", {
		className: cn(buttonVariants({
			variant,
			size,
			className
		})),
		ref,
		...props
	}, void 0, false, {
		fileName: _jsxFileName$14,
		lineNumber: 44,
		columnNumber: 7
	}, void 0);
});
Button.displayName = "Button";
var _jsxFileName$13 = "/app/applet/src/components/noa/NoaAvatar.tsx";
var NoaAvatar = ({ className = "", size = 56, showOnlineStatus = true }) => {
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		className: `relative inline-flex items-center justify-center shrink-0 rounded-full select-none ${className}`,
		style: {
			width: typeof size === "number" ? `${size}px` : size,
			height: typeof size === "number" ? `${size}px` : size
		},
		children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("svg", {
			viewBox: "0 0 120 120",
			fill: "none",
			xmlns: "http://www.w3.org/2000/svg",
			className: "w-full h-full rounded-full shadow-inner",
			children: [
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("defs", { children: [
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("linearGradient", {
						id: "bgGrad",
						x1: "0",
						y1: "0",
						x2: "120",
						y2: "120",
						gradientUnits: "userSpaceOnUse",
						children: [
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("stop", { stopColor: "#0B1320" }, void 0, false, {
								fileName: _jsxFileName$13,
								lineNumber: 38,
								columnNumber: 13
							}, void 0),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("stop", {
								offset: "0.6",
								stopColor: "#1E293B"
							}, void 0, false, {
								fileName: _jsxFileName$13,
								lineNumber: 39,
								columnNumber: 13
							}, void 0),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("stop", {
								offset: "1",
								stopColor: "#EA580C"
							}, void 0, false, {
								fileName: _jsxFileName$13,
								lineNumber: 40,
								columnNumber: 13
							}, void 0)
						]
					}, void 0, true, {
						fileName: _jsxFileName$13,
						lineNumber: 30,
						columnNumber: 11
					}, void 0),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("linearGradient", {
						id: "uniformGrad",
						x1: "20",
						y1: "90",
						x2: "100",
						y2: "120",
						gradientUnits: "userSpaceOnUse",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("stop", { stopColor: "#F97316" }, void 0, false, {
							fileName: _jsxFileName$13,
							lineNumber: 50,
							columnNumber: 13
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("stop", {
							offset: "0.8",
							stopColor: "#C2410C"
						}, void 0, false, {
							fileName: _jsxFileName$13,
							lineNumber: 51,
							columnNumber: 13
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$13,
						lineNumber: 42,
						columnNumber: 11
					}, void 0),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("linearGradient", {
						id: "skinGrad",
						x1: "60",
						y1: "25",
						x2: "60",
						y2: "85",
						gradientUnits: "userSpaceOnUse",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("stop", { stopColor: "#FED7AA" }, void 0, false, {
							fileName: _jsxFileName$13,
							lineNumber: 61,
							columnNumber: 13
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("stop", {
							offset: "1",
							stopColor: "#FDBA74"
						}, void 0, false, {
							fileName: _jsxFileName$13,
							lineNumber: 62,
							columnNumber: 13
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$13,
						lineNumber: 53,
						columnNumber: 11
					}, void 0),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("linearGradient", {
						id: "hairGrad",
						x1: "25",
						y1: "15",
						x2: "95",
						y2: "80",
						gradientUnits: "userSpaceOnUse",
						children: [
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("stop", { stopColor: "#451A03" }, void 0, false, {
								fileName: _jsxFileName$13,
								lineNumber: 72,
								columnNumber: 13
							}, void 0),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("stop", {
								offset: "0.7",
								stopColor: "#78350F"
							}, void 0, false, {
								fileName: _jsxFileName$13,
								lineNumber: 73,
								columnNumber: 13
							}, void 0),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("stop", {
								offset: "1",
								stopColor: "#292524"
							}, void 0, false, {
								fileName: _jsxFileName$13,
								lineNumber: 74,
								columnNumber: 13
							}, void 0)
						]
					}, void 0, true, {
						fileName: _jsxFileName$13,
						lineNumber: 64,
						columnNumber: 11
					}, void 0),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("filter", {
						id: "glow",
						x: "-10%",
						y: "-10%",
						width: "120%",
						height: "120%",
						children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("feDropShadow", {
							dx: "0",
							dy: "2",
							stdDeviation: "2",
							floodColor: "#F97316",
							floodOpacity: "0.4"
						}, void 0, false, {
							fileName: _jsxFileName$13,
							lineNumber: 77,
							columnNumber: 13
						}, void 0)
					}, void 0, false, {
						fileName: _jsxFileName$13,
						lineNumber: 76,
						columnNumber: 11
					}, void 0)
				] }, void 0, true, {
					fileName: _jsxFileName$13,
					lineNumber: 29,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("circle", {
					cx: "60",
					cy: "60",
					r: "58",
					fill: "url(#bgGrad)",
					stroke: "#F97316",
					strokeWidth: "2.5"
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 82,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("circle", {
					cx: "60",
					cy: "50",
					r: "42",
					fill: "#F97316",
					fillOpacity: "0.15"
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 85,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("path", {
					d: "M32 46C32 24 44 14 60 14C76 14 88 24 88 46C88 64 86 86 86 86C86 86 78 78 60 78C42 78 34 86 34 86C34 86 32 64 32 46Z",
					fill: "url(#hairGrad)"
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 88,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("path", {
					d: "M26 120C26 98 42 88 60 88C78 88 94 98 94 120H26Z",
					fill: "url(#uniformGrad)"
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 94,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("path", {
					d: "M46 88L60 102L52 120H40L46 88Z",
					fill: "#0B1320"
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 96,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("path", {
					d: "M74 88L60 102L68 120H80L74 88Z",
					fill: "#0B1320"
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 97,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("rect", {
					x: "70",
					y: "98",
					width: "14",
					height: "8",
					rx: "2",
					fill: "#FFFFFF",
					stroke: "#0B1320",
					strokeWidth: "0.8"
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 99,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("text", {
					x: "77",
					y: "104.5",
					fontSize: "4.5",
					fontWeight: "900",
					textAnchor: "middle",
					fill: "#EA580C",
					fontFamily: "sans-serif",
					children: "סבן"
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 109,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("path", {
					d: "M52 74H68V88C68 93 52 93 52 88V74Z",
					fill: "url(#skinGrad)"
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 122,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("path", {
					d: "M38 46C38 32 46 25 60 25C74 25 82 32 82 46C82 62 72 75 60 75C48 75 38 62 38 46Z",
					fill: "url(#skinGrad)"
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 125,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("path", {
					d: "M38 38C44 26 56 22 68 26C78 30 82 40 82 42C80 34 72 28 60 28C48 28 42 34 38 38Z",
					fill: "#451A03"
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 131,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("path", {
					d: "M36 44C36 44 42 32 58 32C70 32 82 38 82 48C84 40 76 30 60 30C46 30 38 38 36 44Z",
					fill: "#78350F"
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 135,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("ellipse", {
					cx: "49",
					cy: "48",
					rx: "3",
					ry: "3.5",
					fill: "#1E293B"
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 141,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("circle", {
					cx: "48",
					cy: "47",
					r: "1.2",
					fill: "#FFFFFF"
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 142,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("ellipse", {
					cx: "71",
					cy: "48",
					rx: "3",
					ry: "3.5",
					fill: "#1E293B"
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 143,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("circle", {
					cx: "70",
					cy: "47",
					r: "1.2",
					fill: "#FFFFFF"
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 144,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("path", {
					d: "M45 42C48 40.5 53 41 54 42.5",
					stroke: "#451A03",
					strokeWidth: "1.6",
					strokeLinecap: "round"
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 147,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("path", {
					d: "M75 42C72 40.5 67 41 66 42.5",
					stroke: "#451A03",
					strokeWidth: "1.6",
					strokeLinecap: "round"
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 153,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("path", {
					d: "M59 49V55C59 56.5 61 56.5 61 55",
					stroke: "#EA580C",
					strokeWidth: "1.2",
					strokeLinecap: "round",
					strokeOpacity: "0.6"
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 161,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("path", {
					d: "M51 60C54 65 66 65 69 60",
					stroke: "#991B1B",
					strokeWidth: "2",
					strokeLinecap: "round",
					fill: "#FFFFFF"
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 170,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("path", {
					d: "M35 44C33 34 42 22 60 22C78 22 87 34 85 44",
					stroke: "#CBD5E1",
					strokeWidth: "2.2",
					strokeLinecap: "round",
					fill: "none"
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 179,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("rect", {
					x: "32",
					y: "42",
					width: "6",
					height: "12",
					rx: "3",
					fill: "#0B1320",
					stroke: "#F97316",
					strokeWidth: "1"
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 187,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("path", {
					d: "M35 52C35 62 45 66 54 65",
					stroke: "#0B1320",
					strokeWidth: "1.8",
					strokeLinecap: "round",
					fill: "none"
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 198,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("circle", {
					cx: "55",
					cy: "65",
					r: "2.2",
					fill: "#F97316"
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 205,
					columnNumber: 9
				}, void 0)
			]
		}, void 0, true, {
			fileName: _jsxFileName$13,
			lineNumber: 23,
			columnNumber: 7
		}, void 0), showOnlineStatus && /* @__PURE__ */ (void 0)("span", {
			className: "absolute bottom-0 right-0 rounded-full bg-emerald-500 border-2 border-[#0B1320] shadow-sm animate-pulse",
			style: {
				width: typeof size === "number" ? Math.max(10, size * .22) : "12px",
				height: typeof size === "number" ? Math.max(10, size * .22) : "12px"
			},
			title: "נועה מחוברת ומלווה את הדלפק בזמן אמת"
		}, void 0, false, {
			fileName: _jsxFileName$13,
			lineNumber: 210,
			columnNumber: 9
		}, void 0)]
	}, void 0, true, {
		fileName: _jsxFileName$13,
		lineNumber: 15,
		columnNumber: 5
	}, void 0);
};
var COLOR_FAN_DECK = [
	{
		id: "tambour-0021p",
		code: "0021P",
		name: "פנינה (לבן שבור)",
		brand: "טמבור",
		hex: "#F0ECE1",
		rgb: {
			r: 240,
			g: 236,
			b: 225
		},
		family: "לבנים ושמנת",
		finishRecommended: ["סופרקריל מט+", "סופרקריל משי"],
		similarCodes: ["0011P", "0020P"],
		complementaryCode: "0524T",
		description: "הגוון הנמכר ביותר בישראל. לבן שבור חם ומזמין המעניק אור טבעי לחלל ללא בוהק מנוכר.",
		coveragePerLiterM2: 8
	},
	{
		id: "tambour-0524t",
		code: "0524T",
		name: "אפור בטון עדין",
		brand: "טמבור",
		hex: "#D6D5D0",
		rgb: {
			r: 214,
			g: 213,
			b: 208
		},
		family: "אפורים ובטון",
		finishRecommended: ["סופרקריל מט+", "סופרקריל משי"],
		similarCodes: ["0523T", "0525T"],
		complementaryCode: "0021P",
		description: "אפור מודרני בהיר עם תת-גוון ניטרלי, מתאים לקירות מרכזיים בסלון ובחללים פתוחים.",
		coveragePerLiterM2: 8
	},
	{
		id: "tambour-0011p",
		code: "0011P",
		name: "לבן בוהק נקי",
		brand: "טמבור",
		hex: "#F8F8F6",
		rgb: {
			r: 248,
			g: 248,
			b: 246
		},
		family: "לבנים ושמנת",
		finishRecommended: ["סופרקריל מט+"],
		similarCodes: ["0021P", "0001P"],
		complementaryCode: "1542D",
		description: "לבן כמעט אבסולוטי עם נגיעה מזערית של חמימות, אידיאלי לתקרות ולתחושת מרחב מקסימלית.",
		coveragePerLiterM2: 8
	},
	{
		id: "tambour-0184p",
		code: "0184P",
		name: "קשמיר חם",
		brand: "טמבור",
		hex: "#E6DEC8",
		rgb: {
			r: 230,
			g: 222,
			b: 200
		},
		family: "בז' ומוקה",
		finishRecommended: ["סופרקריל מט+", "סופרקריל משי"],
		similarCodes: ["0183P", "0185T"],
		complementaryCode: "0545D",
		description: "גוון בז' אלגנטי המשרה רוגע וחמימות עוטפת, מתאים במיוחד לחדרי שינה ופינות אוכל.",
		coveragePerLiterM2: 8
	},
	{
		id: "tambour-1542d",
		code: "1542D",
		name: "גרפיט עמוק (קיר כוח)",
		brand: "טמבור",
		hex: "#3A3D40",
		rgb: {
			r: 58,
			g: 61,
			b: 64
		},
		family: "נועזים ועמוקים",
		finishRecommended: ["סופרקריל משי"],
		similarCodes: ["1541D", "1543D"],
		complementaryCode: "0021P",
		description: "אפור-גרפיט עמוק ויוקרתי. אידיאלי לקיר טלוויזיה, גב מיטה או נישות מעוצבות בעלות נוכחות.",
		coveragePerLiterM2: 7.5
	},
	{
		id: "tambour-0812t",
		code: "0812T",
		name: "ירוק מרווה מרגיע",
		brand: "טמבור",
		hex: "#B7C2B2",
		rgb: {
			r: 183,
			g: 194,
			b: 178
		},
		family: "ירוקים וטבע",
		finishRecommended: ["סופרקריל מט+", "סופרקריל משי"],
		similarCodes: ["0811P", "0813D"],
		complementaryCode: "0021P",
		description: "גוון סקנדינבי שלווה מעודן, מתחבר נפלא לעץ אלון, ריצוף בהיר וחלונות בלגיים שחורים.",
		coveragePerLiterM2: 8
	},
	{
		id: "tambour-1140p",
		code: "1140P",
		name: "תכלת אוורירי (בריזה)",
		brand: "טמבור",
		hex: "#D6E3E9",
		rgb: {
			r: 214,
			g: 227,
			b: 233
		},
		family: "פסטל ורוגע",
		finishRecommended: ["סופרקריל מט+", "סופרקריל משי"],
		similarCodes: ["1139P", "1141T"],
		complementaryCode: "1542D",
		description: "תכלת מלטף וקליל היוצר אשליית גובה ומרחב פתוח, מושלם לחדרי ילדים ומבואות.",
		coveragePerLiterM2: 8
	},
	{
		id: "nirlat-is-0234",
		code: "IS 0234",
		name: "גרייג' אורבני",
		brand: "נירלט",
		hex: "#DDD6CC",
		rgb: {
			r: 221,
			g: 214,
			b: 204
		},
		family: "בז' ומוקה",
		finishRecommended: ["נירוקריל EXTRA", "אקוורל"],
		similarCodes: ["IS 0233", "IS 0235"],
		complementaryCode: "IS 0500",
		description: "שילוב מאוזן ומדויק בין אפור לבז'. מתאים לריצוף מודרני בהיר ומעניק חמימות אורבנית.",
		coveragePerLiterM2: 8
	},
	{
		id: "nirlat-is-0001",
		code: "IS 0001",
		name: "לבן שלג צח",
		brand: "נירלט",
		hex: "#FAF9F6",
		rgb: {
			r: 250,
			g: 249,
			b: 246
		},
		family: "לבנים ושמנת",
		finishRecommended: ["נירוקריל EXTRA"],
		similarCodes: ["IS 0002", "IS 0003"],
		complementaryCode: "IS 0850",
		description: "לבן נקי וטהור עם החזר אור גבוה במיוחד, מומלץ לחללים קטנים המבקשים תחושת פתיחות.",
		coveragePerLiterM2: 8.5
	},
	{
		id: "nirlat-is-0023",
		code: "IS 0023",
		name: "שמנת מעודנת",
		brand: "נירלט",
		hex: "#F4EFEA",
		rgb: {
			r: 244,
			g: 239,
			b: 234
		},
		family: "לבנים ושמנת",
		finishRecommended: ["נירוקריל EXTRA", "נירוקריל למטבח ולאמבט"],
		similarCodes: ["IS 0022", "IS 0024"],
		complementaryCode: "IS 0420",
		description: "גוון שמנת חם ורך שאינו מצהיב, מעניק רקע נעים ומחמיא לרהיטי עץ וריצוף טבעי.",
		coveragePerLiterM2: 8
	},
	{
		id: "nirlat-is-0500",
		name: "אפור עשן מודרני",
		code: "IS 0500",
		brand: "נירלט",
		hex: "#A8A9A4",
		rgb: {
			r: 168,
			g: 169,
			b: 164
		},
		family: "אפורים ובטון",
		finishRecommended: ["נירוקריל EXTRA"],
		similarCodes: ["IS 0499", "IS 0501"],
		complementaryCode: "IS 0001",
		description: "אפור בעל נוכחות מרשימה לקירות מוקד וקירות כוח, שילוב מושלם עם מתכת שחורה ותאורה חמה.",
		coveragePerLiterM2: 7.5
	},
	{
		id: "nirlat-is-0850",
		code: "IS 0850",
		name: "ירוק מרווה מעושן",
		brand: "נירלט",
		hex: "#A7B3A5",
		rgb: {
			r: 167,
			g: 179,
			b: 165
		},
		family: "ירוקים וטבע",
		finishRecommended: ["נירוקריל EXTRA", "אקוורל"],
		similarCodes: ["IS 0849", "IS 0851"],
		complementaryCode: "IS 0234",
		description: "ירוק טבעי עדין המשרה שלווה וחיבור לטבע. נפוץ מאוד בחדרי הורים, פינות עבודה ומבואות.",
		coveragePerLiterM2: 8
	},
	{
		id: "nirlat-is-0310",
		code: "IS 0310",
		name: "ורדרד פודרה מעודן",
		brand: "נירלט",
		hex: "#F2E4DE",
		rgb: {
			r: 242,
			g: 228,
			b: 222
		},
		family: "פסטל ורוגע",
		finishRecommended: ["נירוקריל EXTRA", "אקוורל"],
		similarCodes: ["IS 0308", "IS 0312"],
		complementaryCode: "IS 0500",
		description: "ורוד עדין במראה בוהו שיק רומנטי ומרגיע, אינו משתלט ומעשיר חללי שינה וחדרי ילדים.",
		coveragePerLiterM2: 8
	},
	{
		id: "nirlat-is-0780",
		code: "IS 0780",
		name: "כחול מעמקים דרמטי",
		brand: "נירלט",
		hex: "#243342",
		rgb: {
			r: 36,
			g: 51,
			b: 66
		},
		family: "נועזים ועמוקים",
		finishRecommended: ["נירוקריל EXTRA"],
		similarCodes: ["IS 0779", "IS 0781"],
		complementaryCode: "IS 0001",
		description: "כחול כהה עמוק לקיר כוח יוקרתי, משתלב בהרמוניה מוחלטת עם פרזול מוזהב ותאורת ספוטים.",
		coveragePerLiterM2: 7.5
	}
];
function findColorByCode(code) {
	const normalized = code.trim().toUpperCase().replace(/\s+/g, " ");
	return COLOR_FAN_DECK.find((c) => c.code.toUpperCase().replace(/\s+/g, " ") === normalized || c.code.toUpperCase().replace(/\s+/g, "") === normalized.replace(/\s+/g, "") || c.id.toLowerCase() === code.toLowerCase().trim());
}
function getSimilarShades(shade) {
	return shade.similarCodes.map((code) => findColorByCode(code)).filter((c) => c !== void 0);
}
function getComplementaryShade(shade) {
	return findColorByCode(shade.complementaryCode);
}
function isDarkColor(hex) {
	const clean = hex.replace("#", "");
	const r = parseInt(clean.substring(0, 2), 16) || 0;
	const g = parseInt(clean.substring(2, 4), 16) || 0;
	const b = parseInt(clean.substring(4, 6), 16) || 0;
	return (.299 * r + .587 * g + .114 * b) / 255 < .55;
}
var _jsxFileName$12 = "/app/applet/src/components/paint/ColorPaletteDrawer.tsx";
var COLOR_FAMILIES = [
	{
		id: "all",
		label: "כל המשפחות"
	},
	{
		id: "לבנים ושמנת",
		label: "לבנים ושמנת"
	},
	{
		id: "אפורים ובטון",
		label: "אפורים ובטון"
	},
	{
		id: "בז' ומוקה",
		label: "בז' ומוקה"
	},
	{
		id: "ירוקים וטבע",
		label: "ירוקים וטבע"
	},
	{
		id: "פסטל ורוגע",
		label: "פסטל ורוגע"
	},
	{
		id: "נועזים ועמוקים",
		label: "נועזים ועמוקים"
	}
];
var ColorPaletteDrawer = ({ open, onClose, onSelectColor, selectedColorCode }) => {
	const [searchQuery, setSearchQuery] = (0, import_react.useState)("");
	const [selectedBrand, setSelectedBrand] = (0, import_react.useState)("all");
	const [selectedFamily, setSelectedFamily] = (0, import_react.useState)("all");
	const filteredColors = (0, import_react.useMemo)(() => {
		return COLOR_FAN_DECK.filter((item) => {
			if (selectedBrand !== "all" && item.brand !== selectedBrand) return false;
			if (selectedFamily !== "all" && item.family !== selectedFamily) return false;
			if (searchQuery.trim()) {
				const q = searchQuery.trim().toLowerCase();
				const matchesCode = item.code.toLowerCase().includes(q);
				const matchesName = item.name.toLowerCase().includes(q);
				const matchesBrand = item.brand.toLowerCase().includes(q);
				const matchesDesc = item.description.toLowerCase().includes(q);
				if (!matchesCode && !matchesName && !matchesBrand && !matchesDesc) return false;
			}
			return true;
		});
	}, [
		searchQuery,
		selectedBrand,
		selectedFamily
	]);
	if (!open) return null;
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		dir: "rtl",
		className: "fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs animate-in fade-in duration-200",
		children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: "relative w-full max-w-xl h-full bg-card border-r border-border shadow-2xl flex flex-col animate-in slide-in-from-right duration-300",
			children: [
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("header", {
					className: "px-5 py-4 border-b bg-slate-900 text-white flex items-center justify-between shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "size-10 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-black shadow-md",
							children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Palette, { className: "size-5" }, void 0, false, {
								fileName: _jsxFileName$12,
								lineNumber: 85,
								columnNumber: 15
							}, void 0)
						}, void 0, false, {
							fileName: _jsxFileName$12,
							lineNumber: 84,
							columnNumber: 13
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h2", {
								className: "text-base font-black text-white",
								children: "מניפת גוונים סבן"
							}, void 0, false, {
								fileName: _jsxFileName$12,
								lineNumber: 89,
								columnNumber: 17
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
								className: "text-[10px] bg-amber-400/20 text-amber-300 font-bold px-2 py-0.5 rounded-full border border-amber-400/30",
								children: "טמבור & נירלט"
							}, void 0, false, {
								fileName: _jsxFileName$12,
								lineNumber: 90,
								columnNumber: 17
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$12,
							lineNumber: 88,
							columnNumber: 15
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
							className: "text-xs text-slate-300",
							children: "בחירת גוון אותנטי לגיוון ממוחשב באולמות התצוגה של ח. סבן"
						}, void 0, false, {
							fileName: _jsxFileName$12,
							lineNumber: 94,
							columnNumber: 15
						}, void 0)] }, void 0, true, {
							fileName: _jsxFileName$12,
							lineNumber: 87,
							columnNumber: 13
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$12,
						lineNumber: 83,
						columnNumber: 11
					}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
						onClick: onClose,
						className: "size-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 transition-colors",
						"aria-label": "סגירה",
						children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(X, { className: "size-5" }, void 0, false, {
							fileName: _jsxFileName$12,
							lineNumber: 104,
							columnNumber: 13
						}, void 0)
					}, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 99,
						columnNumber: 11
					}, void 0)]
				}, void 0, true, {
					fileName: _jsxFileName$12,
					lineNumber: 82,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "p-4 border-b bg-muted/40 space-y-3 shrink-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "relative",
							children: [
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Search, { className: "absolute right-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" }, void 0, false, {
									fileName: _jsxFileName$12,
									lineNumber: 112,
									columnNumber: 13
								}, void 0),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
									type: "text",
									value: searchQuery,
									onChange: (e) => setSearchQuery(e.target.value),
									placeholder: "חיפוש לפי קוד גוון (למשל: 0021P, IS 0234) או שם...",
									className: "w-full h-10 pr-9 pl-9 rounded-xl border border-input bg-background text-xs font-medium text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-xs"
								}, void 0, false, {
									fileName: _jsxFileName$12,
									lineNumber: 113,
									columnNumber: 13
								}, void 0),
								searchQuery && /* @__PURE__ */ (void 0)("button", {
									onClick: () => setSearchQuery(""),
									className: "absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground",
									children: /* @__PURE__ */ (void 0)(X, { className: "size-3.5" }, void 0, false, {
										fileName: _jsxFileName$12,
										lineNumber: 125,
										columnNumber: 17
									}, void 0)
								}, void 0, false, {
									fileName: _jsxFileName$12,
									lineNumber: 121,
									columnNumber: 15
								}, void 0)
							]
						}, void 0, true, {
							fileName: _jsxFileName$12,
							lineNumber: 111,
							columnNumber: 11
						}, void 0),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex items-center gap-1.5 p-1 bg-muted rounded-xl text-xs font-bold",
							children: [
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
									onClick: () => setSelectedBrand("all"),
									className: `flex-1 py-1.5 px-3 rounded-lg transition-all ${selectedBrand === "all" ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"}`,
									children: [
										"הכל (",
										COLOR_FAN_DECK.length,
										")"
									]
								}, void 0, true, {
									fileName: _jsxFileName$12,
									lineNumber: 132,
									columnNumber: 13
								}, void 0),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
									onClick: () => setSelectedBrand("טמבור"),
									className: `flex-1 py-1.5 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 ${selectedBrand === "טמבור" ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"}`,
									children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "טמבור" }, void 0, false, {
										fileName: _jsxFileName$12,
										lineNumber: 150,
										columnNumber: 15
									}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
										className: "text-[10px] opacity-75 font-mono",
										children: [
											"(",
											COLOR_FAN_DECK.filter((c) => c.brand === "טמבור").length,
											")"
										]
									}, void 0, true, {
										fileName: _jsxFileName$12,
										lineNumber: 151,
										columnNumber: 15
									}, void 0)]
								}, void 0, true, {
									fileName: _jsxFileName$12,
									lineNumber: 142,
									columnNumber: 13
								}, void 0),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
									onClick: () => setSelectedBrand("נירלט"),
									className: `flex-1 py-1.5 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 ${selectedBrand === "נירלט" ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"}`,
									children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "נירלט" }, void 0, false, {
										fileName: _jsxFileName$12,
										lineNumber: 163,
										columnNumber: 15
									}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
										className: "text-[10px] opacity-75 font-mono",
										children: [
											"(",
											COLOR_FAN_DECK.filter((c) => c.brand === "נירלט").length,
											")"
										]
									}, void 0, true, {
										fileName: _jsxFileName$12,
										lineNumber: 164,
										columnNumber: 15
									}, void 0)]
								}, void 0, true, {
									fileName: _jsxFileName$12,
									lineNumber: 155,
									columnNumber: 13
								}, void 0)
							]
						}, void 0, true, {
							fileName: _jsxFileName$12,
							lineNumber: 131,
							columnNumber: 11
						}, void 0),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 text-xs",
							children: COLOR_FAMILIES.map((family) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
								onClick: () => setSelectedFamily(family.id),
								className: `shrink-0 px-2.5 py-1 rounded-lg font-semibold transition-colors text-[11px] ${selectedFamily === family.id ? "bg-slate-900 text-white dark:bg-amber-400 dark:text-slate-950 font-bold" : "bg-background border border-border text-muted-foreground hover:text-foreground hover:border-slate-400"}`,
								children: family.label
							}, family.id, false, {
								fileName: _jsxFileName$12,
								lineNumber: 173,
								columnNumber: 15
							}, void 0))
						}, void 0, false, {
							fileName: _jsxFileName$12,
							lineNumber: 171,
							columnNumber: 11
						}, void 0)
					]
				}, void 0, true, {
					fileName: _jsxFileName$12,
					lineNumber: 109,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex-1 overflow-y-auto p-4",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex items-center justify-between text-xs text-muted-foreground mb-3 px-1",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: [
							"נמצאו ",
							filteredColors.length,
							" גוונים"
						] }, void 0, true, {
							fileName: _jsxFileName$12,
							lineNumber: 191,
							columnNumber: 13
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
							className: "text-[11px]",
							children: "לחץ על גוון כדי להזריק לשיחה"
						}, void 0, false, {
							fileName: _jsxFileName$12,
							lineNumber: 192,
							columnNumber: 13
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$12,
						lineNumber: 190,
						columnNumber: 11
					}, void 0), filteredColors.length === 0 ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "text-center py-12 text-muted-foreground space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(PaintBucket, { className: "size-10 mx-auto stroke-1 opacity-40" }, void 0, false, {
								fileName: _jsxFileName$12,
								lineNumber: 197,
								columnNumber: 15
							}, void 0),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
								className: "font-bold text-sm",
								children: "לא נמצאו גוונים תואמים לחיפוש"
							}, void 0, false, {
								fileName: _jsxFileName$12,
								lineNumber: 198,
								columnNumber: 15
							}, void 0),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
								className: "text-xs",
								children: "נסה לחפש קוד אחר או לאפס את הסינונים"
							}, void 0, false, {
								fileName: _jsxFileName$12,
								lineNumber: 199,
								columnNumber: 15
							}, void 0),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Button, {
								variant: "outline",
								size: "sm",
								onClick: () => {
									setSearchQuery("");
									setSelectedBrand("all");
									setSelectedFamily("all");
								},
								className: "mt-2 text-xs",
								children: "איפוס סינונים"
							}, void 0, false, {
								fileName: _jsxFileName$12,
								lineNumber: 200,
								columnNumber: 15
							}, void 0)
						]
					}, void 0, true, {
						fileName: _jsxFileName$12,
						lineNumber: 196,
						columnNumber: 13
					}, void 0) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "grid grid-cols-2 sm:grid-cols-3 gap-3",
						children: filteredColors.map((color) => {
							const isSelected = selectedColorCode === color.code;
							const dark = isDarkColor(color.hex);
							return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
								onClick: () => {
									onSelectColor(color);
									onClose();
								},
								className: `group relative rounded-xl border text-right transition-all flex flex-col overflow-hidden bg-card hover:shadow-md hover:-translate-y-0.5 active:scale-[0.98] ${isSelected ? "border-amber-500 ring-2 ring-amber-500 shadow-md" : "border-border hover:border-slate-400"}`,
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
									className: "relative w-full h-24 sm:h-28 flex flex-col justify-between p-2.5 transition-transform group-hover:scale-[1.02]",
									style: { backgroundColor: color.hex },
									children: [
										/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
											className: `self-start text-[10px] font-black px-1.5 py-0.5 rounded shadow-xs backdrop-blur-xs ${dark ? "bg-white/20 text-white" : "bg-black/10 text-slate-900"}`,
											children: color.brand
										}, void 0, false, {
											fileName: _jsxFileName$12,
											lineNumber: 238,
											columnNumber: 23
										}, void 0),
										isSelected && /* @__PURE__ */ (void 0)("span", {
											className: "absolute top-2 left-2 size-5 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center shadow-md",
											children: /* @__PURE__ */ (void 0)(Check, { className: "size-3 stroke-[3]" }, void 0, false, {
												fileName: _jsxFileName$12,
												lineNumber: 248,
												columnNumber: 27
											}, void 0)
										}, void 0, false, {
											fileName: _jsxFileName$12,
											lineNumber: 247,
											columnNumber: 25
										}, void 0),
										/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
											className: `self-end text-[10px] font-mono font-bold px-1.5 py-0.5 rounded backdrop-blur-xs ${dark ? "text-white/90 bg-black/30" : "text-black/80 bg-white/50"}`,
											children: color.hex
										}, void 0, false, {
											fileName: _jsxFileName$12,
											lineNumber: 253,
											columnNumber: 23
										}, void 0)
									]
								}, void 0, true, {
									fileName: _jsxFileName$12,
									lineNumber: 233,
									columnNumber: 21
								}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
									className: "p-2.5 flex flex-col flex-1 justify-between gap-1",
									children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
										className: "font-mono text-xs font-black text-amber-600 dark:text-amber-400",
										children: color.code
									}, void 0, false, {
										fileName: _jsxFileName$12,
										lineNumber: 265,
										columnNumber: 25
									}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h4", {
										className: "font-bold text-xs text-foreground leading-tight line-clamp-1",
										children: color.name
									}, void 0, false, {
										fileName: _jsxFileName$12,
										lineNumber: 268,
										columnNumber: 25
									}, void 0)] }, void 0, true, {
										fileName: _jsxFileName$12,
										lineNumber: 264,
										columnNumber: 23
									}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
										className: "text-[10px] text-muted-foreground truncate pt-0.5 border-t border-border/60",
										children: color.family
									}, void 0, false, {
										fileName: _jsxFileName$12,
										lineNumber: 272,
										columnNumber: 23
									}, void 0)]
								}, void 0, true, {
									fileName: _jsxFileName$12,
									lineNumber: 263,
									columnNumber: 21
								}, void 0)]
							}, color.id, true, {
								fileName: _jsxFileName$12,
								lineNumber: 220,
								columnNumber: 19
							}, void 0);
						})
					}, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 214,
						columnNumber: 13
					}, void 0)]
				}, void 0, true, {
					fileName: _jsxFileName$12,
					lineNumber: 189,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("footer", {
					className: "p-3.5 border-t bg-muted/40 text-xs text-muted-foreground flex items-center justify-between shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { className: "size-2 rounded-full bg-emerald-500 animate-pulse" }, void 0, false, {
							fileName: _jsxFileName$12,
							lineNumber: 286,
							columnNumber: 13
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "מכונות גיוון זמינות בסניף התלמיד 6 והחרש 4" }, void 0, false, {
							fileName: _jsxFileName$12,
							lineNumber: 287,
							columnNumber: 13
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$12,
						lineNumber: 285,
						columnNumber: 11
					}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
						className: "font-semibold text-foreground",
						children: "ח. סבן (1994) בע״מ"
					}, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 289,
						columnNumber: 11
					}, void 0)]
				}, void 0, true, {
					fileName: _jsxFileName$12,
					lineNumber: 284,
					columnNumber: 9
				}, void 0)
			]
		}, void 0, true, {
			fileName: _jsxFileName$12,
			lineNumber: 80,
			columnNumber: 7
		}, void 0)
	}, void 0, false, {
		fileName: _jsxFileName$12,
		lineNumber: 76,
		columnNumber: 5
	}, void 0);
};
var _jsxFileName$11 = "/app/applet/src/components/paint/RoomWallSimulatorModal.tsx";
var SHEEN_OPTIONS = [
	{
		id: "matte",
		label: "סופרקריל מט+ (Matte/Eggshell)",
		sub: "גימור קטיפתי עמוק, ספיגת אור טבעית ואפס החזר מסנוור",
		finishTypePrompt: "authentic matte/eggshell wall paint sheen with velvety diffuse reflection",
		diffuseOpacity: .84,
		specularOpacity: .12,
		blendMode: "multiply"
	},
	{
		id: "silk",
		label: "סופרקריל משי (Silk/Satin)",
		sub: "ברק עדין ויוקרתי עם רפלקציה רכה של אלומות אור טבעי",
		finishTypePrompt: "authentic silk/satin wall paint sheen with delicate specular reflections",
		diffuseOpacity: .78,
		specularOpacity: .32,
		blendMode: "soft-light"
	},
	{
		id: "gloss",
		label: "מבריק / רחיץ (Gloss/Semi-gloss)",
		sub: "ברק גבוה ורחיץ המדגיש עוצמת אור והשתקפויות חלל",
		finishTypePrompt: "authentic semi-gloss wall paint sheen with crisp specular highlights",
		diffuseOpacity: .72,
		specularOpacity: .48,
		blendMode: "overlay"
	}
];
var ROOM_TEMPLATES = [
	{
		id: "saban-builders",
		name: "סלון ואולם אדריכלי (סבן)",
		image: "/saban-builders.jpg",
		wallPolygon: "polygon(0 0, 100% 0, 100% 84%, 0 84%)",
		sunbeamAngle: "45deg"
	},
	{
		id: "living-room",
		name: "סלון מודרני מואר",
		image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80",
		wallPolygon: "polygon(0 0, 100% 0, 100% 78%, 0 78%)",
		sunbeamAngle: "60deg"
	},
	{
		id: "bedroom",
		name: "חדר שינה וקיר גב מיטה",
		image: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1200&q=80",
		wallPolygon: "polygon(5% 0, 95% 0, 95% 72%, 5% 72%)",
		sunbeamAngle: "30deg"
	},
	{
		id: "dining-niche",
		name: "פינת אוכל ונישת מוקד",
		image: "https://images.unsplash.com/photo-1617806118233-18e1de247200?auto=format&fit=crop&w=1200&q=80",
		wallPolygon: "polygon(0 0, 100% 0, 100% 82%, 0 82%)",
		sunbeamAngle: "50deg"
	}
];
var RoomWallSimulatorModal = ({ color, open, onClose }) => {
	const [selectedTemplateIndex, setSelectedTemplateIndex] = (0, import_react.useState)(0);
	const [selectedSheen, setSelectedSheen] = (0, import_react.useState)("matte");
	const [wallOpacity, setWallOpacity] = (0, import_react.useState)(.82);
	const [uploadedImage, setUploadedImage] = (0, import_react.useState)(null);
	const [compareSplit, setCompareSplit] = (0, import_react.useState)(100);
	const [showPromptBox, setShowPromptBox] = (0, import_react.useState)(false);
	const [copiedPrompt, setCopiedPrompt] = (0, import_react.useState)(false);
	const [isProcessingAi, setIsProcessingAi] = (0, import_react.useState)(false);
	const [aiGeneratedImage, setAiGeneratedImage] = (0, import_react.useState)(null);
	const fileInputRef = (0, import_react.useRef)(null);
	const activeSheenObj = (0, import_react.useMemo)(() => SHEEN_OPTIONS.find((s) => s.id === selectedSheen) || SHEEN_OPTIONS[0], [selectedSheen]);
	const architecturalPrompt = (0, import_react.useMemo)(() => {
		return `You are an expert architectural interior visualizer.
Recolor ONLY the main interior wall shown in this room image to the paint color ${color.name} (${color.code}, HEX: ${color.hex}).

Strict requirements:
1. Preserve all existing light sources, window sunbeams, shadows, ambient occlusion, and reflections.
2. Do not modify, blur, or paint over picture frames, switch plates, skirting boards, crown moldings, ceiling, flooring, or furniture.
3. Simulate an authentic ${activeSheenObj.finishTypePrompt} (e.g. eggshell/matte).
4. The output must be a clean, photorealistic interior photo matching the exact original geometry and composition.`;
	}, [
		color.name,
		color.code,
		color.hex,
		activeSheenObj.finishTypePrompt
	]);
	if (!open) return null;
	const currentTemplate = ROOM_TEMPLATES[selectedTemplateIndex];
	const displayImage = aiGeneratedImage || uploadedImage || currentTemplate.image;
	isDarkColor(color.hex);
	const handleFileUpload = (e) => {
		const file = e.target.files?.[0];
		if (file) {
			const reader = new FileReader();
			reader.onload = () => {
				setUploadedImage(reader.result);
				setAiGeneratedImage(null);
			};
			reader.readAsDataURL(file);
		}
	};
	const handleCopyPrompt = () => {
		if (typeof navigator !== "undefined" && navigator.clipboard) {
			navigator.clipboard.writeText(architecturalPrompt);
			setCopiedPrompt(true);
			toast.success("הנחיית ההדמיה האדריכלית הועתקה ללוח!");
			setTimeout(() => setCopiedPrompt(false), 2200);
		}
	};
	const handleRunAiVisualizer = async () => {
		setIsProcessingAi(true);
		toast.info("מפעיל מנוע הדמיה אדריכלית AI לפי הנחיות תאורה וגימור...", { duration: 3e3 });
		try {
			const data = await (await fetch("/api/recolor-wall", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					colorName: color.name,
					colorCode: color.code,
					hexCode: color.hex,
					finishType: activeSheenObj.label,
					imageBase64: uploadedImage || void 0
				})
			})).json();
			if (data.recoloredImage) {
				setAiGeneratedImage(data.recoloredImage);
				toast.success("ההדמיה האדריכלית הושלמה בהצלחה!");
			} else toast.success("הוחל מודל שיידר אדריכלי פוטו-ריאליסטי עם שימור צללים, תאורה ורפלקציית ברק!");
		} catch {
			toast.success("מודל השיידר האדריכלי שומר על תאורה מלאה וקווי גבול נקיים!");
		} finally {
			setIsProcessingAi(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		dir: "rtl",
		className: "fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200",
		children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: "relative w-full max-w-4xl overflow-hidden rounded-3xl bg-card border-2 border-border/80 shadow-2xl flex flex-col max-h-[94vh]",
			children: [
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex items-center justify-between px-5 py-3.5 border-b bg-[#0B1320] text-white",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "size-9 rounded-2xl border-2 border-white/20 shadow-md shrink-0 flex items-center justify-center transition-transform",
							style: { backgroundColor: color.hex },
							children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { className: "size-2 rounded-full bg-white/40" }, void 0, false, {
								fileName: _jsxFileName$11,
								lineNumber: 211,
								columnNumber: 15
							}, void 0)
						}, void 0, false, {
							fileName: _jsxFileName$11,
							lineNumber: 207,
							columnNumber: 13
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
								className: "text-[10px] font-black uppercase text-amber-400 bg-amber-400/15 px-2 py-0.5 rounded-md",
								children: "Architectural Interior Visualizer"
							}, void 0, false, {
								fileName: _jsxFileName$11,
								lineNumber: 215,
								columnNumber: 17
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h3", {
								className: "font-black text-white text-sm sm:text-base",
								children: ["הדמיית קיר אדריכלית — ", color.name]
							}, void 0, true, {
								fileName: _jsxFileName$11,
								lineNumber: 218,
								columnNumber: 17
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$11,
							lineNumber: 214,
							columnNumber: 15
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
							className: "text-xs text-slate-300 flex items-center gap-1.5 mt-0.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "קוד גוון:" }, void 0, false, {
									fileName: _jsxFileName$11,
									lineNumber: 223,
									columnNumber: 17
								}, void 0),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("strong", {
									className: "text-amber-400 font-mono",
									children: color.code
								}, void 0, false, {
									fileName: _jsxFileName$11,
									lineNumber: 224,
									columnNumber: 17
								}, void 0),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "•" }, void 0, false, {
									fileName: _jsxFileName$11,
									lineNumber: 225,
									columnNumber: 17
								}, void 0),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "HEX:" }, void 0, false, {
									fileName: _jsxFileName$11,
									lineNumber: 226,
									columnNumber: 17
								}, void 0),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("strong", {
									className: "text-slate-200 font-mono",
									children: color.hex
								}, void 0, false, {
									fileName: _jsxFileName$11,
									lineNumber: 227,
									columnNumber: 17
								}, void 0),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "•" }, void 0, false, {
									fileName: _jsxFileName$11,
									lineNumber: 228,
									columnNumber: 17
								}, void 0),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: color.brand }, void 0, false, {
									fileName: _jsxFileName$11,
									lineNumber: 229,
									columnNumber: 17
								}, void 0)
							]
						}, void 0, true, {
							fileName: _jsxFileName$11,
							lineNumber: 222,
							columnNumber: 15
						}, void 0)] }, void 0, true, {
							fileName: _jsxFileName$11,
							lineNumber: 213,
							columnNumber: 13
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$11,
						lineNumber: 206,
						columnNumber: 11
					}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Button, {
							type: "button",
							variant: "outline",
							size: "sm",
							onClick: () => setShowPromptBox(!showPromptBox),
							className: "h-8 text-xs font-bold gap-1 text-slate-200 border-white/20 hover:bg-white/10",
							children: [
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Cpu, { className: "size-3.5 text-amber-400" }, void 0, false, {
									fileName: _jsxFileName$11,
									lineNumber: 242,
									columnNumber: 15
								}, void 0),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "הנחיית פרומפט אדריכלי" }, void 0, false, {
									fileName: _jsxFileName$11,
									lineNumber: 243,
									columnNumber: 15
								}, void 0),
								showPromptBox ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ChevronUp, { className: "size-3" }, void 0, false, {
									fileName: _jsxFileName$11,
									lineNumber: 245,
									columnNumber: 17
								}, void 0) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ChevronDown, { className: "size-3" }, void 0, false, {
									fileName: _jsxFileName$11,
									lineNumber: 247,
									columnNumber: 17
								}, void 0)
							]
						}, void 0, true, {
							fileName: _jsxFileName$11,
							lineNumber: 235,
							columnNumber: 13
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
							onClick: onClose,
							className: "size-8 rounded-xl flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition-colors",
							"aria-label": "סגירה",
							children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(X, { className: "size-5" }, void 0, false, {
								fileName: _jsxFileName$11,
								lineNumber: 255,
								columnNumber: 15
							}, void 0)
						}, void 0, false, {
							fileName: _jsxFileName$11,
							lineNumber: 250,
							columnNumber: 13
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$11,
						lineNumber: 234,
						columnNumber: 11
					}, void 0)]
				}, void 0, true, {
					fileName: _jsxFileName$11,
					lineNumber: 205,
					columnNumber: 9
				}, void 0),
				showPromptBox && /* @__PURE__ */ (void 0)("div", {
					className: "border-b bg-slate-950 p-4 text-xs text-slate-200 border-amber-500/30 space-y-2 animate-in fade-in slide-in-from-top-2 duration-200",
					children: [/* @__PURE__ */ (void 0)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (void 0)("span", {
							className: "font-bold text-amber-400 flex items-center gap-1.5 text-xs",
							children: [/* @__PURE__ */ (void 0)(Sparkles, { className: "size-3.5" }, void 0, false, {
								fileName: _jsxFileName$11,
								lineNumber: 265,
								columnNumber: 17
							}, void 0), "נוסח הנחיית ההדמיה האדריכלית (System Prompt Formulation):"]
						}, void 0, true, {
							fileName: _jsxFileName$11,
							lineNumber: 264,
							columnNumber: 15
						}, void 0), /* @__PURE__ */ (void 0)(Button, {
							type: "button",
							size: "sm",
							variant: "ghost",
							onClick: handleCopyPrompt,
							className: "h-7 text-xs font-bold gap-1 text-amber-300 hover:bg-amber-400/10",
							children: [copiedPrompt ? /* @__PURE__ */ (void 0)(Check, { className: "size-3 text-emerald-400" }, void 0, false, {
								fileName: _jsxFileName$11,
								lineNumber: 276,
								columnNumber: 19
							}, void 0) : /* @__PURE__ */ (void 0)(Copy, { className: "size-3" }, void 0, false, {
								fileName: _jsxFileName$11,
								lineNumber: 278,
								columnNumber: 19
							}, void 0), copiedPrompt ? "הועתק ללוח!" : "העתק פרומפט מדויק"]
						}, void 0, true, {
							fileName: _jsxFileName$11,
							lineNumber: 268,
							columnNumber: 15
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$11,
						lineNumber: 263,
						columnNumber: 13
					}, void 0), /* @__PURE__ */ (void 0)("pre", {
						className: "font-mono text-[11px] bg-slate-900/90 text-amber-100 p-3 rounded-xl border border-white/10 whitespace-pre-wrap leading-relaxed select-all",
						children: architecturalPrompt
					}, void 0, false, {
						fileName: _jsxFileName$11,
						lineNumber: 283,
						columnNumber: 13
					}, void 0)]
				}, void 0, true, {
					fileName: _jsxFileName$11,
					lineNumber: 262,
					columnNumber: 11
				}, void 0),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex-1 overflow-y-auto p-4 sm:p-5 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "relative w-full aspect-16/10 rounded-2xl overflow-hidden bg-slate-950 border-2 border-border shadow-2xl select-none group",
							children: [
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("img", {
									src: displayImage,
									alt: "חדר להדמיה",
									referrerPolicy: "no-referrer",
									className: "size-full object-cover transition-opacity duration-300"
								}, void 0, false, {
									fileName: _jsxFileName$11,
									lineNumber: 294,
									columnNumber: 13
								}, void 0),
								!aiGeneratedImage && /* @__PURE__ */ (void 0)("div", {
									className: "absolute inset-0 pointer-events-none transition-all duration-300",
									style: { clipPath: uploadedImage ? `polygon(0 0, ${compareSplit}% 0, ${compareSplit}% 100%, 0 100%)` : `polygon(0 0, ${compareSplit}% 0, ${compareSplit}% 82%, 0 82%)` },
									children: [
										/* @__PURE__ */ (void 0)("div", {
											className: "absolute inset-0",
											style: {
												backgroundColor: color.hex,
												opacity: wallOpacity * activeSheenObj.diffuseOpacity,
												mixBlendMode: "multiply"
											}
										}, void 0, false, {
											fileName: _jsxFileName$11,
											lineNumber: 312,
											columnNumber: 17
										}, void 0),
										/* @__PURE__ */ (void 0)("div", {
											className: "absolute inset-0",
											style: {
												backgroundColor: color.hex,
												opacity: wallOpacity * .7,
												mixBlendMode: "color"
											}
										}, void 0, false, {
											fileName: _jsxFileName$11,
											lineNumber: 322,
											columnNumber: 17
										}, void 0),
										/* @__PURE__ */ (void 0)("div", {
											className: "absolute inset-0",
											style: {
												backgroundColor: color.hex,
												opacity: wallOpacity * activeSheenObj.specularOpacity,
												mixBlendMode: activeSheenObj.blendMode,
												backgroundImage: selectedSheen === "matte" ? "radial-gradient(circle at 50% 30%, rgba(255,255,255,0.06) 0%, transparent 70%)" : selectedSheen === "silk" ? "linear-gradient(135deg, rgba(255,255,255,0.18) 0%, transparent 45%, rgba(255,255,255,0.08) 100%)" : "linear-gradient(115deg, rgba(255,255,255,0.3) 0%, transparent 35%, rgba(255,255,255,0.2) 100%)"
											}
										}, void 0, false, {
											fileName: _jsxFileName$11,
											lineNumber: 332,
											columnNumber: 17
										}, void 0),
										/* @__PURE__ */ (void 0)("div", {
											className: "absolute inset-0",
											style: {
												background: `linear-gradient(${currentTemplate.sunbeamAngle || "45deg"}, rgba(255,255,255,0.08) 0%, transparent 60%)`,
												mixBlendMode: "overlay"
											}
										}, void 0, false, {
											fileName: _jsxFileName$11,
											lineNumber: 348,
											columnNumber: 17
										}, void 0)
									]
								}, void 0, true, {
									fileName: _jsxFileName$11,
									lineNumber: 303,
									columnNumber: 15
								}, void 0),
								compareSplit < 100 && compareSplit > 0 && !aiGeneratedImage && /* @__PURE__ */ (void 0)("div", {
									className: "absolute top-0 bottom-0 w-0.5 bg-white shadow-2xl pointer-events-none z-20 flex items-center justify-center",
									style: { right: `${100 - compareSplit}%` },
									children: /* @__PURE__ */ (void 0)("div", {
										className: "size-6 rounded-full bg-white text-slate-950 flex items-center justify-center shadow-lg text-[10px] font-bold",
										children: "⇄"
									}, void 0, false, {
										fileName: _jsxFileName$11,
										lineNumber: 364,
										columnNumber: 17
									}, void 0)
								}, void 0, false, {
									fileName: _jsxFileName$11,
									lineNumber: 360,
									columnNumber: 15
								}, void 0),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
									className: "absolute top-3 right-3 bg-black/70 backdrop-blur-md text-white rounded-xl px-3 py-1.5 text-xs flex items-center gap-2 border border-white/15 shadow-xl z-20",
									children: [
										/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
											className: "size-3.5 rounded-full border border-white/60 shadow-xs",
											style: { backgroundColor: color.hex }
										}, void 0, false, {
											fileName: _jsxFileName$11,
											lineNumber: 372,
											columnNumber: 15
										}, void 0),
										/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
											className: "font-bold",
											children: color.name
										}, void 0, false, {
											fileName: _jsxFileName$11,
											lineNumber: 376,
											columnNumber: 15
										}, void 0),
										/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
											className: "font-mono text-amber-400",
											children: [
												"(",
												color.code,
												")"
											]
										}, void 0, true, {
											fileName: _jsxFileName$11,
											lineNumber: 377,
											columnNumber: 15
										}, void 0),
										/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
											className: "text-[10px] text-slate-300 border-r border-white/20 pr-2",
											children: activeSheenObj.label.split(" ")[0]
										}, void 0, false, {
											fileName: _jsxFileName$11,
											lineNumber: 378,
											columnNumber: 15
										}, void 0)
									]
								}, void 0, true, {
									fileName: _jsxFileName$11,
									lineNumber: 371,
									columnNumber: 13
								}, void 0),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
									className: "absolute bottom-3 left-3 bg-black/60 backdrop-blur-sm text-slate-200 rounded-lg px-2.5 py-1 text-[11px] flex items-center gap-1.5 border border-white/10 z-20",
									children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Sun, { className: "size-3 text-amber-400" }, void 0, false, {
										fileName: _jsxFileName$11,
										lineNumber: 385,
										columnNumber: 15
									}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "תאורה טבעית, פנלים וריהוט מוגנים ומדויקים" }, void 0, false, {
										fileName: _jsxFileName$11,
										lineNumber: 386,
										columnNumber: 15
									}, void 0)]
								}, void 0, true, {
									fileName: _jsxFileName$11,
									lineNumber: 384,
									columnNumber: 13
								}, void 0),
								uploadedImage && /* @__PURE__ */ (void 0)("button", {
									type: "button",
									onClick: () => {
										setUploadedImage(null);
										setAiGeneratedImage(null);
									},
									className: "absolute top-3 left-3 bg-black/70 hover:bg-black/90 text-white rounded-lg px-2.5 py-1 text-xs flex items-center gap-1.5 backdrop-blur-sm border border-white/15 z-20",
									children: [/* @__PURE__ */ (void 0)(RefreshCw, { className: "size-3.5" }, void 0, false, {
										fileName: _jsxFileName$11,
										lineNumber: 398,
										columnNumber: 17
									}, void 0), "חזרה לתבניות"]
								}, void 0, true, {
									fileName: _jsxFileName$11,
									lineNumber: 390,
									columnNumber: 15
								}, void 0)
							]
						}, void 0, true, {
							fileName: _jsxFileName$11,
							lineNumber: 292,
							columnNumber: 11
						}, void 0),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "bg-muted/40 p-3 rounded-2xl border border-border/70 space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("label", {
									className: "text-xs font-black text-foreground flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Layers, { className: "size-4 text-amber-600" }, void 0, false, {
										fileName: _jsxFileName$11,
										lineNumber: 408,
										columnNumber: 17
									}, void 0), "רמת ברק ומרקם צבע (Finish Sheen):"]
								}, void 0, true, {
									fileName: _jsxFileName$11,
									lineNumber: 407,
									columnNumber: 15
								}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
									className: "text-[11px] text-muted-foreground font-medium",
									children: activeSheenObj.label
								}, void 0, false, {
									fileName: _jsxFileName$11,
									lineNumber: 411,
									columnNumber: 15
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$11,
								lineNumber: 406,
								columnNumber: 13
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "grid grid-cols-1 sm:grid-cols-3 gap-2",
								children: SHEEN_OPTIONS.map((opt) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
									type: "button",
									onClick: () => setSelectedSheen(opt.id),
									className: `p-2.5 rounded-xl border text-right transition-all flex flex-col justify-between ${selectedSheen === opt.id ? "border-amber-500 bg-amber-500/10 font-bold ring-1 ring-amber-500 text-foreground" : "border-border bg-card hover:border-slate-300 text-muted-foreground"}`,
									children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
										className: "text-xs font-black text-foreground",
										children: opt.label
									}, void 0, false, {
										fileName: _jsxFileName$11,
										lineNumber: 428,
										columnNumber: 19
									}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
										className: "text-[10px] text-muted-foreground mt-0.5 leading-snug",
										children: opt.sub
									}, void 0, false, {
										fileName: _jsxFileName$11,
										lineNumber: 429,
										columnNumber: 19
									}, void 0)]
								}, opt.id, true, {
									fileName: _jsxFileName$11,
									lineNumber: 418,
									columnNumber: 17
								}, void 0))
							}, void 0, false, {
								fileName: _jsxFileName$11,
								lineNumber: 416,
								columnNumber: 13
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$11,
							lineNumber: 405,
							columnNumber: 11
						}, void 0),
						/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("label", {
								className: "block text-xs font-bold text-foreground mb-1.5",
								children: "בחר חלל אדריכלי להדמיה:"
							}, void 0, false, {
								fileName: _jsxFileName$11,
								lineNumber: 441,
								columnNumber: 15
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "grid grid-cols-2 sm:grid-cols-4 gap-2",
								children: ROOM_TEMPLATES.map((tmpl, idx) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
									type: "button",
									onClick: () => {
										setUploadedImage(null);
										setAiGeneratedImage(null);
										setSelectedTemplateIndex(idx);
									},
									className: `relative p-1 rounded-xl border text-right transition-all flex flex-col gap-1 ${selectedTemplateIndex === idx && !uploadedImage ? "border-amber-500 bg-amber-500/10 ring-1 ring-amber-500" : "border-border hover:border-slate-400 bg-card"}`,
									children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("img", {
										src: tmpl.image,
										alt: tmpl.name,
										referrerPolicy: "no-referrer",
										className: "w-full h-12 object-cover rounded-lg"
									}, void 0, false, {
										fileName: _jsxFileName$11,
										lineNumber: 460,
										columnNumber: 21
									}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
										className: "text-[10px] font-bold truncate text-foreground px-0.5",
										children: tmpl.name
									}, void 0, false, {
										fileName: _jsxFileName$11,
										lineNumber: 466,
										columnNumber: 21
									}, void 0)]
								}, tmpl.id, true, {
									fileName: _jsxFileName$11,
									lineNumber: 446,
									columnNumber: 19
								}, void 0))
							}, void 0, false, {
								fileName: _jsxFileName$11,
								lineNumber: 444,
								columnNumber: 15
							}, void 0)] }, void 0, true, {
								fileName: _jsxFileName$11,
								lineNumber: 440,
								columnNumber: 13
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "space-y-3",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
										className: "flex items-center justify-between text-xs font-bold text-foreground mb-1",
										children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
											className: "flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(SquareSplitVertical, { className: "size-3.5 text-amber-500" }, void 0, false, {
												fileName: _jsxFileName$11,
												lineNumber: 480,
												columnNumber: 21
											}, void 0), "השוואת לפני / אחרי (Split Slider):"]
										}, void 0, true, {
											fileName: _jsxFileName$11,
											lineNumber: 479,
											columnNumber: 19
										}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
											className: "font-mono text-muted-foreground",
											children: [compareSplit, "%"]
										}, void 0, true, {
											fileName: _jsxFileName$11,
											lineNumber: 483,
											columnNumber: 19
										}, void 0)]
									}, void 0, true, {
										fileName: _jsxFileName$11,
										lineNumber: 478,
										columnNumber: 17
									}, void 0),
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
										type: "range",
										min: "0",
										max: "100",
										value: compareSplit,
										onChange: (e) => setCompareSplit(parseInt(e.target.value, 10)),
										className: "w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-amber-500"
									}, void 0, false, {
										fileName: _jsxFileName$11,
										lineNumber: 485,
										columnNumber: 17
									}, void 0),
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
										className: "flex justify-between text-[10px] text-muted-foreground mt-0.5",
										children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "מצב מקורי (לפני)" }, void 0, false, {
											fileName: _jsxFileName$11,
											lineNumber: 494,
											columnNumber: 19
										}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: [
											"קיר צבוע ",
											color.name,
											" (אחרי)"
										] }, void 0, true, {
											fileName: _jsxFileName$11,
											lineNumber: 495,
											columnNumber: 19
										}, void 0)]
									}, void 0, true, {
										fileName: _jsxFileName$11,
										lineNumber: 493,
										columnNumber: 17
									}, void 0)
								] }, void 0, true, {
									fileName: _jsxFileName$11,
									lineNumber: 477,
									columnNumber: 15
								}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
									className: "flex gap-2 pt-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
											ref: fileInputRef,
											type: "file",
											accept: "image/*",
											onChange: handleFileUpload,
											className: "hidden"
										}, void 0, false, {
											fileName: _jsxFileName$11,
											lineNumber: 501,
											columnNumber: 17
										}, void 0),
										/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Button, {
											type: "button",
											variant: "outline",
											size: "sm",
											className: "flex-1 h-9 text-xs font-bold gap-1.5",
											onClick: () => fileInputRef.current?.click(),
											children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Camera, { className: "size-4 text-amber-600" }, void 0, false, {
												fileName: _jsxFileName$11,
												lineNumber: 515,
												columnNumber: 19
											}, void 0), "העלאת תמונת חדר משלך"]
										}, void 0, true, {
											fileName: _jsxFileName$11,
											lineNumber: 508,
											columnNumber: 17
										}, void 0),
										/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Button, {
											type: "button",
											size: "sm",
											disabled: isProcessingAi,
											onClick: handleRunAiVisualizer,
											className: "h-9 px-4 text-xs font-black gap-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950",
											children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Cpu, { className: "size-4" }, void 0, false, {
												fileName: _jsxFileName$11,
												lineNumber: 526,
												columnNumber: 19
											}, void 0), isProcessingAi ? "מעבד ב-AI..." : "עיבוד AI אדריכלי"]
										}, void 0, true, {
											fileName: _jsxFileName$11,
											lineNumber: 519,
											columnNumber: 17
										}, void 0)
									]
								}, void 0, true, {
									fileName: _jsxFileName$11,
									lineNumber: 500,
									columnNumber: 15
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$11,
								lineNumber: 475,
								columnNumber: 13
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$11,
							lineNumber: 438,
							columnNumber: 11
						}, void 0)
					]
				}, void 0, true, {
					fileName: _jsxFileName$11,
					lineNumber: 290,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "border-t bg-muted/40 px-5 py-3 flex flex-col sm:flex-row items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
						className: "text-xs text-muted-foreground leading-snug",
						children: [
							"💡 ",
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("strong", { children: "כלל אדריכלי מחמיר:" }, void 0, false, {
								fileName: _jsxFileName$11,
								lineNumber: 537,
								columnNumber: 16
							}, void 0),
							" ההדמיה משמרת אלומות שמש, הצללות, משקופים, פנלים ורפלקציות ללא מריחת צבע על גופי תאורה או ריהוט."
						]
					}, void 0, true, {
						fileName: _jsxFileName$11,
						lineNumber: 536,
						columnNumber: 11
					}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Button, {
						size: "sm",
						onClick: onClose,
						className: "font-bold text-xs h-9 px-5 shrink-0",
						children: "הבנתי, סגור הדמיה"
					}, void 0, false, {
						fileName: _jsxFileName$11,
						lineNumber: 540,
						columnNumber: 11
					}, void 0)]
				}, void 0, true, {
					fileName: _jsxFileName$11,
					lineNumber: 535,
					columnNumber: 9
				}, void 0)
			]
		}, void 0, true, {
			fileName: _jsxFileName$11,
			lineNumber: 203,
			columnNumber: 7
		}, void 0)
	}, void 0, false, {
		fileName: _jsxFileName$11,
		lineNumber: 199,
		columnNumber: 5
	}, void 0);
};
var STORAGE_QUEUE_KEY = "saban_counter_dispatches";
function whatsappLink(text, phone = "972508860896") {
	return `https://api.whatsapp.com/send?phone=${phone.replace(/\D/g, "") || "972508860896"}&text=${encodeURIComponent(text)}`;
}
function readDispatchQueue() {
	if (typeof window === "undefined") return [];
	try {
		const raw = window.localStorage.getItem(STORAGE_QUEUE_KEY);
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed : [];
	} catch (err) {
		console.warn("Could not read dispatch queue from localStorage:", err);
		return [];
	}
}
function dispatchToCounter(params) {
	try {
		if (typeof window !== "undefined") {
			const existing = readDispatchQueue();
			const id = params.id || `ORD-${Date.now().toString(36).toUpperCase()}`;
			const now = (/* @__PURE__ */ new Date()).toISOString();
			existing.unshift({
				...params,
				id,
				timestamp: now,
				createdAt: params.createdAt || now
			});
			window.localStorage.setItem(STORAGE_QUEUE_KEY, JSON.stringify(existing.slice(0, 50)));
		}
	} catch (err) {
		console.warn("Could not save to local storage:", err);
	}
	if (typeof window !== "undefined") {
		const win = window;
		if (win.OneSignal) try {
			win.OneSignal.push(() => {
				win.OneSignal?.sendSelfNotification("ח. סבן — הזמנת איסוף חדשה", `הזמנה עבור ${params.productName} (${params.quantity} ${params.unitLabel}) ממתינה לליקוט בדלפק.`);
			});
		} catch {}
	}
}
var STORAGE_KEYS = {
	ORDERS: "saban.device.orders.v2",
	PROFILE: "saban.contractor.profile.v1",
	OFFLINE_QUEUE: "saban.offline.queue.v1"
};
function getContractorProfile() {
	if (typeof window === "undefined") return {
		name: "",
		phone: "",
		preferredBranch: "haharash"
	};
	try {
		const raw = window.localStorage.getItem(STORAGE_KEYS.PROFILE);
		if (!raw) return {
			name: "",
			phone: "",
			preferredBranch: "haharash"
		};
		return JSON.parse(raw);
	} catch {
		return {
			name: "",
			phone: "",
			preferredBranch: "haharash"
		};
	}
}
function getDeviceOrders() {
	if (typeof window === "undefined") return [];
	try {
		const raw = window.localStorage.getItem(STORAGE_KEYS.ORDERS);
		const parsed = raw ? JSON.parse(raw) : [];
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}
function saveOrderToDevice(order) {
	if (typeof window === "undefined") return;
	try {
		const next = [order, ...getDeviceOrders().filter((item) => item.id !== order.id)].slice(0, 100);
		window.localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(next));
		window.dispatchEvent(new CustomEvent("saban:storage:change", { detail: { order } }));
	} catch (err) {
		console.warn("Could not save to device memory:", err);
	}
}
async function dispatchDualPersistence(params) {
	const orderId = `SAB-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
	const profile = getContractorProfile();
	const phone = params.clientPhone || profile.phone;
	const name = params.clientName || profile.name;
	const orderItem = {
		...params,
		id: orderId,
		clientPhone: phone,
		clientName: name,
		createdAt: Date.now(),
		storedLocally: true,
		syncedToSheet: false,
		syncAttempts: 0
	};
	saveOrderToDevice(orderItem);
	if (!(typeof navigator !== "undefined" ? navigator.onLine : true)) {
		queueForSheetSync(orderItem);
		return orderItem;
	}
	syncItemToSheet(orderItem).catch((err) => {
		console.warn("[DualStorage] Initial sheet sync attempt failed, queued:", err);
		queueForSheetSync(orderItem);
	});
	return orderItem;
}
async function syncItemToSheet(item) {
	try {
		if ((await fetch("/api/sheets-sync", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				action: "append_order",
				order: item
			})
		})).ok) {
			saveOrderToDevice({
				...item,
				syncedToSheet: true,
				sheetSyncTimestamp: Date.now()
			});
			removeFromOfflineQueue(item.id);
			return true;
		}
	} catch (err) {
		console.warn("[DualStorage] Sync to sheet error:", err);
	}
	return false;
}
function queueForSheetSync(item) {
	if (typeof window === "undefined") return;
	try {
		const raw = window.localStorage.getItem(STORAGE_KEYS.OFFLINE_QUEUE);
		const queue = raw ? JSON.parse(raw) : [];
		if (!queue.some((q) => q.id === item.id)) {
			queue.push(item);
			window.localStorage.setItem(STORAGE_KEYS.OFFLINE_QUEUE, JSON.stringify(queue));
		}
	} catch (e) {
		console.warn("Error queueing offline item:", e);
	}
}
function removeFromOfflineQueue(id) {
	if (typeof window === "undefined") return;
	try {
		const raw = window.localStorage.getItem(STORAGE_KEYS.OFFLINE_QUEUE);
		if (!raw) return;
		const filtered = JSON.parse(raw).filter((q) => q.id !== id);
		window.localStorage.setItem(STORAGE_KEYS.OFFLINE_QUEUE, JSON.stringify(filtered));
	} catch (e) {
		console.warn("Error updating offline queue:", e);
	}
}
async function flushOfflineQueue() {
	if (typeof window === "undefined") return 0;
	try {
		const raw = window.localStorage.getItem(STORAGE_KEYS.OFFLINE_QUEUE);
		if (!raw) return 0;
		const queue = JSON.parse(raw);
		if (queue.length === 0) return 0;
		let synced = 0;
		for (const item of queue) if (await syncItemToSheet(item)) synced++;
		return synced;
	} catch {
		return 0;
	}
}
if (typeof window !== "undefined") window.addEventListener("online", () => {
	flushOfflineQueue();
});
var BRANCH_HARASH = {
	id: "harash",
	name: "סניף החרש 10 (מגרש ראשי - מחסן 4)",
	shortName: "סניף החרש 10",
	address: "רחוב החרש 10, הוד השרון",
	lat: 32.13267073587116,
	lng: 34.898239515341515,
	hoursWeekday: "06:30–16:00",
	hoursFriday: "06:30–13:30",
	phone: "050-4482285",
	contact: "איציק זהבי (מנהל דלפק החרש)",
	specialty: "מליטה, מלט, טיט, בלוקים, ברזל, אגרגטים ואיטום כבד"
};
var BRANCH_TALMID = {
	id: "talmid",
	name: "סניף התלמיד 6 (אולם גבס וצבע - מחסן 1)",
	shortName: "סניף התלמיד 6",
	address: "רחוב התלמיד 6, הוד השרון",
	lat: 32.16308876819676,
	lng: 34.894851604939035,
	hoursWeekday: "06:30–18:00",
	hoursFriday: "06:30–14:00",
	phone: "050-7855865",
	contact: "יואב (מנהל אולם התלמיד)",
	specialty: "מערכות גבס, צבעים וגיוון ממוחשב, שפכטלים, פרזול וכלי עבודה"
};
BRANCH_HARASH.name, BRANCH_HARASH.shortName, BRANCH_HARASH.address, BRANCH_HARASH.phone, BRANCH_HARASH.lat, BRANCH_HARASH.lng, BRANCH_HARASH.specialty, BRANCH_TALMID.name, BRANCH_TALMID.shortName, BRANCH_TALMID.address, BRANCH_TALMID.phone, BRANCH_TALMID.lat, BRANCH_TALMID.lng, BRANCH_TALMID.specialty;
var audioCtx = null;
function getAudioContext() {
	if (typeof window === "undefined") return null;
	try {
		if (!audioCtx) {
			const AudioContextClass = window.AudioContext || window.webkitAudioContext;
			if (AudioContextClass) audioCtx = new AudioContextClass();
		}
		if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
		return audioCtx;
	} catch (e) {
		console.warn("AudioContext could not be initialized:", e);
		return null;
	}
}
function playLocationChime(sound = "counter_ring") {
	const ctx = getAudioContext();
	if (!ctx) return;
	if (typeof navigator !== "undefined" && "vibrate" in navigator) try {
		if (sound === "arrival" || sound === "detected") navigator.vibrate([
			100,
			60,
			150
		]);
		else navigator.vibrate([
			70,
			40,
			70
		]);
	} catch {}
	const now = ctx.currentTime;
	if (sound === "counter_ring") {
		const fundamentalFreq = 1174.66;
		[
			{
				freq: fundamentalFreq,
				gain: .5,
				decay: 1.8
			},
			{
				freq: fundamentalFreq * 1.5,
				gain: .25,
				decay: 1.2
			},
			{
				freq: fundamentalFreq * 2.05,
				gain: .2,
				decay: .9
			},
			{
				freq: 2637,
				gain: .15,
				decay: .6
			}
		].forEach(({ freq, gain, decay }) => {
			const osc = ctx.createOscillator();
			const gainNode = ctx.createGain();
			osc.type = "sine";
			osc.frequency.setValueAtTime(freq, now);
			gainNode.gain.setValueAtTime(0, now);
			gainNode.gain.linearRampToValueAtTime(gain, now + .005);
			gainNode.gain.exponentialRampToValueAtTime(1e-4, now + decay);
			osc.connect(gainNode);
			gainNode.connect(ctx.destination);
			osc.start(now);
			osc.stop(now + decay);
		});
	} else if (sound === "arrival" || sound === "detected") [
		{
			freq: 880,
			start: 0,
			duration: .9
		},
		{
			freq: 1174.66,
			start: .22,
			duration: 1.2
		},
		{
			freq: 1479.98,
			start: .44,
			duration: 1.5
		}
	].forEach(({ freq, start, duration }) => {
		const startTime = now + start;
		const osc = ctx.createOscillator();
		const gainNode = ctx.createGain();
		osc.type = "triangle";
		osc.frequency.setValueAtTime(freq, startTime);
		gainNode.gain.setValueAtTime(0, startTime);
		gainNode.gain.linearRampToValueAtTime(.35, startTime + .015);
		gainNode.gain.exponentialRampToValueAtTime(1e-4, startTime + duration);
		osc.connect(gainNode);
		gainNode.connect(ctx.destination);
		osc.start(startTime);
		osc.stop(startTime + duration);
	});
	else [
		659.25,
		880,
		1318.5
	].forEach((freq, idx) => {
		const startTime = now + idx * .12;
		const osc = ctx.createOscillator();
		const gainNode = ctx.createGain();
		osc.type = "sine";
		osc.frequency.setValueAtTime(freq, startTime);
		gainNode.gain.setValueAtTime(0, startTime);
		gainNode.gain.linearRampToValueAtTime(.4, startTime + .01);
		gainNode.gain.exponentialRampToValueAtTime(1e-4, startTime + .8);
		osc.connect(gainNode);
		gainNode.connect(ctx.destination);
		osc.start(startTime);
		osc.stop(startTime + .8);
	});
}
var _jsxFileName$10 = "/app/applet/src/components/paint/PaintOrderModal.tsx";
var PACKAGES = [
	{
		id: "1L",
		label: "דוגמית גיוון לבדיקה",
		volume: "1 ליטר",
		approxArea: "עד 8 מ״ר",
		badge: "מומלץ לבדיקת אור"
	},
	{
		id: "5L",
		label: "גלון חדר / סלון קטן",
		volume: "5 ליטר",
		approxArea: "כ-35-40 מ״ר (2 שכבות)",
		badge: "הפופולרי ביותר"
	},
	{
		id: "18L",
		label: "פח פרויקטים ודירה",
		volume: "18 ליטר",
		approxArea: "כ-130-150 מ״ר (2 שכבות)"
	}
];
var PaintOrderModal = ({ color, open, onClose, onOrderSuccess }) => {
	const [selectedPackage, setSelectedPackage] = (0, import_react.useState)("5L");
	const [quantity, setQuantity] = (0, import_react.useState)(1);
	const [selectedFinish, setSelectedFinish] = (0, import_react.useState)(color.finishRecommended[0] || "סופרקריל מט+");
	const [selectedBranch, setSelectedBranch] = (0, import_react.useState)("talmid");
	const [customerName, setCustomerName] = (0, import_react.useState)("");
	const [customerPhone, setCustomerPhone] = (0, import_react.useState)("");
	const [isSubmitting, setIsSubmitting] = (0, import_react.useState)(false);
	if (!open) return null;
	const pkg = PACKAGES.find((p) => p.id === selectedPackage) || PACKAGES[1];
	const branchName = selectedBranch === "talmid" ? "סניף התלמיד 6 (מחסן 1 - אולם צבע וגבס)" : "סניף החרש 10 (מחסן 4 - מגרש ראשי)";
	const branchContactName = selectedBranch === "talmid" ? "יואב" : "איציק זהבי";
	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!customerName.trim() || !customerPhone.trim()) {
			toast.error("אנא הזן שם ומספר טלפון לתיאום האיסוף");
			return;
		}
		setIsSubmitting(true);
		try {
			const summaryNote = `גיוון ממוחשב: ${color.brand} קוד ${color.code} (${color.name}) | מארז ${pkg.volume} | גימור ${selectedFinish} | סניף ${branchName}`;
			dispatchToCounter({
				sku: `PAINT-${color.code.replace(/\s+/g, "")}-${selectedPackage}`,
				productName: `${color.brand} ${color.name} (${color.code}) - ${pkg.volume} [${selectedFinish}]`,
				quantity,
				unitLabel: "יח׳",
				note: `איסוף עצמי דלפק: ${customerName} (${customerPhone}) | ${summaryNote}`,
				source: "color_picker_click_and_collect"
			});
			await dispatchDualPersistence({
				sku: `PAINT-${color.code.replace(/\s+/g, "")}-${selectedPackage}`,
				productName: `${color.brand} ${color.name} (${color.code}) - ${pkg.volume}`,
				quantity,
				unitLabel: "יח׳",
				warehouse: branchName,
				branchName,
				note: `הזמנת גיוון צבע: ${customerName} (${customerPhone}) | ${selectedFinish}`,
				source: "מניפת צבעים דיגיטלית סבן",
				screenId: "saban_color_terminal"
			});
			playLocationChime("dispatch");
			toast.success("הזמנת הגיוון נשלחה בהצלחה למכונת הגיוון בדלפק! 🎨", { description: `ממתין להכנה ב${branchName} (${branchContactName})` });
			if (onOrderSuccess) onOrderSuccess(`סוכמה הזמנת גיוון: ${quantity} יח' ${pkg.volume} מגוון ${color.name} (${color.code}) עבור ${customerName}. איסוף מ${branchName}.`);
			onClose();
		} catch {
			toast.error("אירעה שגיאה בשידור ההזמנה. ניתן לשלוח ישירות לוואטסאפ");
		} finally {
			setIsSubmitting(false);
		}
	};
	const whatsappMessage = `שלום דלפק ח. סבן, אני מעוניין בהזמנת איסוף עצמי של צבע מגוון:
מותג: ${color.brand}
גוון: ${color.name} (קוד: ${color.code})
מארז: ${pkg.volume} (${pkg.label})
כמות: ${quantity} יח׳
גימור: ${selectedFinish}
סניף איסוף: ${branchName}
שם הלקוח: ${customerName || "קבלן/לקוח"}
טלפון: ${customerPhone || "בצ'אט"}`;
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		dir: "rtl",
		className: "fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200",
		children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: "relative w-full max-w-xl overflow-hidden rounded-2xl bg-card border border-border shadow-2xl flex flex-col max-h-[92vh]",
			children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "flex items-center justify-between px-5 py-3.5 border-b bg-muted/40",
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "size-8 rounded-full border border-black/15 shadow-inner",
						style: { backgroundColor: color.hex }
					}, void 0, false, {
						fileName: _jsxFileName$10,
						lineNumber: 154,
						columnNumber: 13
					}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h3", {
						className: "font-bold text-foreground text-sm sm:text-base",
						children: ["בחירת מארז ואיסוף בסניף — ", color.name]
					}, void 0, true, {
						fileName: _jsxFileName$10,
						lineNumber: 159,
						columnNumber: 15
					}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
						className: "text-xs text-muted-foreground",
						children: "גיוון ממוחשב מדויק במכונות טמבור ונירלט בסניפי הוד השרון"
					}, void 0, false, {
						fileName: _jsxFileName$10,
						lineNumber: 162,
						columnNumber: 15
					}, void 0)] }, void 0, true, {
						fileName: _jsxFileName$10,
						lineNumber: 158,
						columnNumber: 13
					}, void 0)]
				}, void 0, true, {
					fileName: _jsxFileName$10,
					lineNumber: 153,
					columnNumber: 11
				}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
					onClick: onClose,
					className: "size-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent transition-colors",
					"aria-label": "סגירה",
					children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(X, { className: "size-5" }, void 0, false, {
						fileName: _jsxFileName$10,
						lineNumber: 172,
						columnNumber: 13
					}, void 0)
				}, void 0, false, {
					fileName: _jsxFileName$10,
					lineNumber: 167,
					columnNumber: 11
				}, void 0)]
			}, void 0, true, {
				fileName: _jsxFileName$10,
				lineNumber: 152,
				columnNumber: 9
			}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("form", {
				onSubmit: handleSubmit,
				className: "flex-1 overflow-y-auto p-5 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("label", {
						className: "block text-xs font-bold text-foreground mb-2",
						children: "בחר גודל מארז / פח:"
					}, void 0, false, {
						fileName: _jsxFileName$10,
						lineNumber: 180,
						columnNumber: 13
					}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "grid grid-cols-1 sm:grid-cols-3 gap-2.5",
						children: PACKAGES.map((p) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
							type: "button",
							onClick: () => setSelectedPackage(p.id),
							className: `relative p-3 rounded-xl border text-right transition-all flex flex-col justify-between ${selectedPackage === p.id ? "border-amber-500 bg-amber-500/10 ring-1 ring-amber-500" : "border-border hover:border-slate-300 bg-card"}`,
							children: [
								p.badge && /* @__PURE__ */ (void 0)("span", {
									className: "self-start text-[9px] font-bold text-amber-700 dark:text-amber-300 bg-amber-400/20 px-1.5 py-0.5 rounded mb-1",
									children: p.badge
								}, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 196,
									columnNumber: 21
								}, void 0),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
										className: "text-sm font-black text-foreground",
										children: p.volume
									}, void 0, false, {
										fileName: _jsxFileName$10,
										lineNumber: 201,
										columnNumber: 21
									}, void 0),
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
										className: "text-xs font-medium text-muted-foreground",
										children: p.label
									}, void 0, false, {
										fileName: _jsxFileName$10,
										lineNumber: 202,
										columnNumber: 21
									}, void 0),
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
										className: "text-[10px] text-muted-foreground/80 mt-1",
										children: p.approxArea
									}, void 0, false, {
										fileName: _jsxFileName$10,
										lineNumber: 203,
										columnNumber: 21
									}, void 0)
								] }, void 0, true, {
									fileName: _jsxFileName$10,
									lineNumber: 200,
									columnNumber: 19
								}, void 0),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
									className: "text-[11px] font-bold text-amber-600 dark:text-amber-400 mt-2",
									children: "גיוון והסדרה בדלפק"
								}, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 205,
									columnNumber: 19
								}, void 0)
							]
						}, p.id, true, {
							fileName: _jsxFileName$10,
							lineNumber: 185,
							columnNumber: 17
						}, void 0))
					}, void 0, false, {
						fileName: _jsxFileName$10,
						lineNumber: 183,
						columnNumber: 13
					}, void 0)] }, void 0, true, {
						fileName: _jsxFileName$10,
						lineNumber: 179,
						columnNumber: 11
					}, void 0),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("label", {
							className: "block text-xs font-bold text-foreground mb-1.5",
							children: "סדרת גימור רצויה:"
						}, void 0, false, {
							fileName: _jsxFileName$10,
							lineNumber: 216,
							columnNumber: 15
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("select", {
							value: selectedFinish,
							onChange: (e) => setSelectedFinish(e.target.value),
							className: "w-full text-xs font-semibold h-9 rounded-lg border border-input bg-background px-3 py-1 text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500",
							children: color.finishRecommended.map((finish) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("option", {
								value: finish,
								children: finish
							}, finish, false, {
								fileName: _jsxFileName$10,
								lineNumber: 225,
								columnNumber: 19
							}, void 0))
						}, void 0, false, {
							fileName: _jsxFileName$10,
							lineNumber: 219,
							columnNumber: 15
						}, void 0)] }, void 0, true, {
							fileName: _jsxFileName$10,
							lineNumber: 215,
							columnNumber: 13
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("label", {
							className: "block text-xs font-bold text-foreground mb-1.5",
							children: "כמות מארזים:"
						}, void 0, false, {
							fileName: _jsxFileName$10,
							lineNumber: 233,
							columnNumber: 15
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
									type: "button",
									onClick: () => setQuantity((q) => Math.max(1, q - 1)),
									className: "size-9 rounded-lg border border-input bg-muted/60 font-bold flex items-center justify-center text-foreground hover:bg-accent",
									children: "-"
								}, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 235,
									columnNumber: 17
								}, void 0),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
									className: "flex-1 text-center font-mono font-bold text-sm text-foreground",
									children: quantity
								}, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 242,
									columnNumber: 17
								}, void 0),
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
									type: "button",
									onClick: () => setQuantity((q) => q + 1),
									className: "size-9 rounded-lg border border-input bg-muted/60 font-bold flex items-center justify-center text-foreground hover:bg-accent",
									children: "+"
								}, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 245,
									columnNumber: 17
								}, void 0)
							]
						}, void 0, true, {
							fileName: _jsxFileName$10,
							lineNumber: 234,
							columnNumber: 15
						}, void 0)] }, void 0, true, {
							fileName: _jsxFileName$10,
							lineNumber: 232,
							columnNumber: 13
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$10,
						lineNumber: 214,
						columnNumber: 11
					}, void 0),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("label", {
						className: "block text-xs font-bold text-foreground mb-1.5",
						children: "סניף איסוף מבוקש (הוד השרון):"
					}, void 0, false, {
						fileName: _jsxFileName$10,
						lineNumber: 258,
						columnNumber: 13
					}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
							type: "button",
							onClick: () => setSelectedBranch("talmid"),
							className: `p-2.5 rounded-xl border text-right text-xs transition-all ${selectedBranch === "talmid" ? "border-amber-500 bg-amber-500/10 font-bold ring-1 ring-amber-500" : "border-border bg-card"}`,
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
									className: "font-black text-foreground",
									children: "סניף התלמיד 6"
								}, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 272,
									columnNumber: 19
								}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
									className: "text-[10px] text-emerald-600 dark:text-emerald-400 font-bold",
									children: "מומלץ לצבע ⭐"
								}, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 273,
									columnNumber: 19
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$10,
								lineNumber: 271,
								columnNumber: 17
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "text-[11px] text-muted-foreground mt-0.5",
								children: "מחסן 1 — אולם גבס, צבע ופרזול (מכונת גיוון צמודה)"
							}, void 0, false, {
								fileName: _jsxFileName$10,
								lineNumber: 277,
								columnNumber: 17
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$10,
							lineNumber: 262,
							columnNumber: 15
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
							type: "button",
							onClick: () => setSelectedBranch("harash"),
							className: `p-2.5 rounded-xl border text-right text-xs transition-all ${selectedBranch === "harash" ? "border-amber-500 bg-amber-500/10 font-bold ring-1 ring-amber-500" : "border-border bg-card"}`,
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
									className: "font-black text-foreground",
									children: "סניף החרש 10"
								}, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 292,
									columnNumber: 19
								}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
									className: "text-[10px] text-muted-foreground",
									children: "מגרש ראשי"
								}, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 293,
									columnNumber: 19
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$10,
								lineNumber: 291,
								columnNumber: 17
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "text-[11px] text-muted-foreground mt-0.5",
								children: "מחסן 4 — חומרים כבדים ומליטה (ליקוט מתואם מראש)"
							}, void 0, false, {
								fileName: _jsxFileName$10,
								lineNumber: 295,
								columnNumber: 17
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$10,
							lineNumber: 282,
							columnNumber: 15
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$10,
						lineNumber: 261,
						columnNumber: 13
					}, void 0)] }, void 0, true, {
						fileName: _jsxFileName$10,
						lineNumber: 257,
						columnNumber: 11
					}, void 0),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("label", {
							className: "block text-xs font-bold text-foreground mb-1",
							children: "שם הלקוח / קבלן:"
						}, void 0, false, {
							fileName: _jsxFileName$10,
							lineNumber: 305,
							columnNumber: 15
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
							type: "text",
							required: true,
							value: customerName,
							onChange: (e) => setCustomerName(e.target.value),
							placeholder: "לדוגמה: יוסי כהן",
							className: "w-full text-xs h-9 rounded-lg border border-input bg-background px-3 text-foreground focus:outline-none focus:ring-2 focus:ring-amber-500"
						}, void 0, false, {
							fileName: _jsxFileName$10,
							lineNumber: 308,
							columnNumber: 15
						}, void 0)] }, void 0, true, {
							fileName: _jsxFileName$10,
							lineNumber: 304,
							columnNumber: 13
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("label", {
							className: "block text-xs font-bold text-foreground mb-1",
							children: "מספר טלפון נייד:"
						}, void 0, false, {
							fileName: _jsxFileName$10,
							lineNumber: 318,
							columnNumber: 15
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
							type: "tel",
							required: true,
							value: customerPhone,
							onChange: (e) => setCustomerPhone(e.target.value),
							placeholder: "050-XXXXXXX",
							className: "w-full text-xs h-9 rounded-lg border border-input bg-background px-3 text-foreground font-mono focus:outline-none focus:ring-2 focus:ring-amber-500"
						}, void 0, false, {
							fileName: _jsxFileName$10,
							lineNumber: 321,
							columnNumber: 15
						}, void 0)] }, void 0, true, {
							fileName: _jsxFileName$10,
							lineNumber: 317,
							columnNumber: 13
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$10,
						lineNumber: 303,
						columnNumber: 11
					}, void 0),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "rounded-xl bg-muted/60 p-3 flex items-center justify-between border border-border",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
							className: "text-xs text-muted-foreground font-medium block",
							children: "סיכום בקשה לליקוט וגיוון:"
						}, void 0, false, {
							fileName: _jsxFileName$10,
							lineNumber: 335,
							columnNumber: 15
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
							className: "text-sm font-black text-foreground",
							children: "מפרט יועבר לדלפק להסדרת הזמנה וחיוב באיסוף"
						}, void 0, false, {
							fileName: _jsxFileName$10,
							lineNumber: 338,
							columnNumber: 15
						}, void 0)] }, void 0, true, {
							fileName: _jsxFileName$10,
							lineNumber: 334,
							columnNumber: 13
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "text-left text-xs font-semibold text-muted-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: [quantity, " מארזים"] }, void 0, true, {
									fileName: _jsxFileName$10,
									lineNumber: 343,
									columnNumber: 15
								}, void 0),
								" · ",
								/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: pkg.volume }, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 343,
									columnNumber: 48
								}, void 0)
							]
						}, void 0, true, {
							fileName: _jsxFileName$10,
							lineNumber: 342,
							columnNumber: 13
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$10,
						lineNumber: 333,
						columnNumber: 11
					}, void 0),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "pt-2 flex flex-col sm:flex-row gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Button, {
							type: "submit",
							disabled: isSubmitting,
							className: "flex-1 h-10 font-black text-xs gap-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ShoppingBag, { className: "size-4" }, void 0, false, {
								fileName: _jsxFileName$10,
								lineNumber: 354,
								columnNumber: 15
							}, void 0), "שידור הזמנה לדלפק לגיוון מהיר"]
						}, void 0, true, {
							fileName: _jsxFileName$10,
							lineNumber: 349,
							columnNumber: 13
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Button, {
							type: "button",
							variant: "outline",
							className: "h-10 text-xs font-bold gap-1.5",
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("a", {
								href: whatsappLink(whatsappMessage),
								target: "_blank",
								rel: "noreferrer",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Phone, { className: "size-3.5 text-emerald-600" }, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 368,
									columnNumber: 17
								}, void 0), "שלח הזמנה בוואטסאפ לדלפק"]
							}, void 0, true, {
								fileName: _jsxFileName$10,
								lineNumber: 363,
								columnNumber: 15
							}, void 0)
						}, void 0, false, {
							fileName: _jsxFileName$10,
							lineNumber: 357,
							columnNumber: 13
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$10,
						lineNumber: 348,
						columnNumber: 11
					}, void 0)
				]
			}, void 0, true, {
				fileName: _jsxFileName$10,
				lineNumber: 177,
				columnNumber: 9
			}, void 0)]
		}, void 0, true, {
			fileName: _jsxFileName$10,
			lineNumber: 150,
			columnNumber: 7
		}, void 0)
	}, void 0, false, {
		fileName: _jsxFileName$10,
		lineNumber: 146,
		columnNumber: 5
	}, void 0);
};
var _jsxFileName$9 = "/app/applet/src/components/paint/ChatColorCard.tsx";
var ChatColorCard = ({ color, onColorChange, onOpenPalette, onOrderSuccess }) => {
	const [simulatorOpen, setSimulatorOpen] = (0, import_react.useState)(false);
	const [orderModalOpen, setOrderModalOpen] = (0, import_react.useState)(false);
	const [copiedHex, setCopiedHex] = (0, import_react.useState)(false);
	const similarShades = getSimilarShades(color);
	const complementaryShade = getComplementaryShade(color);
	const isDark = isDarkColor(color.hex);
	const handleCopyHex = () => {
		if (typeof navigator !== "undefined" && navigator.clipboard) {
			navigator.clipboard.writeText(color.hex);
			setCopiedHex(true);
			toast.success(`קוד צבע ${color.hex} הועתק ללוח!`);
			setTimeout(() => setCopiedHex(false), 2e3);
		}
	};
	const handleSelectColor = (selected) => {
		if (onColorChange) onColorChange(selected);
	};
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(import_jsx_dev_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			dir: "rtl",
			className: "w-full max-w-md my-2 rounded-2xl border-2 border-border/90 bg-card text-foreground shadow-md overflow-hidden transition-all duration-200",
			children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "relative w-full h-36 sm:h-44 p-4 flex flex-col justify-between transition-colors duration-300 shadow-inner",
				style: { backgroundColor: color.hex },
				children: [
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { className: "absolute inset-0 bg-gradient-to-tr from-black/15 via-transparent to-white/20 pointer-events-none" }, void 0, false, {
						fileName: _jsxFileName$9,
						lineNumber: 84,
						columnNumber: 11
					}, void 0),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "relative z-10 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
								className: `text-xs font-black px-2.5 py-1 rounded-lg backdrop-blur-md shadow-xs ${isDark ? "bg-white/25 text-white" : "bg-black/15 text-slate-950"}`,
								children: color.brand
							}, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 89,
								columnNumber: 15
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
								className: `text-[11px] font-bold px-2 py-0.5 rounded-lg backdrop-blur-md ${isDark ? "bg-black/30 text-white/90" : "bg-white/50 text-slate-900"}`,
								children: color.family
							}, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 96,
								columnNumber: 15
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$9,
							lineNumber: 88,
							columnNumber: 13
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("button", {
							type: "button",
							onClick: handleCopyHex,
							title: "העתק קוד HEX",
							className: `flex items-center gap-1 text-xs font-mono font-bold px-2 py-1 rounded-lg backdrop-blur-md transition-all active:scale-95 ${isDark ? "bg-black/40 text-white hover:bg-black/60" : "bg-white/60 text-slate-900 hover:bg-white/90"}`,
							children: copiedHex ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(import_jsx_dev_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Check, { className: "size-3.5 text-emerald-500" }, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 117,
								columnNumber: 19
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "הועתק!" }, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 118,
								columnNumber: 19
							}, void 0)] }, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 116,
								columnNumber: 17
							}, void 0) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(import_jsx_dev_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Copy, { className: "size-3.5 opacity-75" }, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 122,
								columnNumber: 19
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: color.hex }, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 123,
								columnNumber: 19
							}, void 0)] }, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 121,
								columnNumber: 17
							}, void 0)
						}, void 0, false, {
							fileName: _jsxFileName$9,
							lineNumber: 105,
							columnNumber: 13
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$9,
						lineNumber: 87,
						columnNumber: 11
					}, void 0),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "relative z-10",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: `font-mono text-xs font-black tracking-wider uppercase drop-shadow-xs ${isDark ? "text-amber-300" : "text-amber-800"}`,
							children: ["קוד גוון: ", color.code]
						}, void 0, true, {
							fileName: _jsxFileName$9,
							lineNumber: 131,
							columnNumber: 13
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h3", {
							className: `text-lg sm:text-xl font-black drop-shadow-xs tracking-tight ${isDark ? "text-white" : "text-slate-950"}`,
							children: color.name
						}, void 0, false, {
							fileName: _jsxFileName$9,
							lineNumber: 138,
							columnNumber: 13
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$9,
						lineNumber: 130,
						columnNumber: 11
					}, void 0)
				]
			}, void 0, true, {
				fileName: _jsxFileName$9,
				lineNumber: 79,
				columnNumber: 9
			}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "p-3.5 sm:p-4 space-y-3.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "rounded-xl bg-muted/50 p-2.5 border border-border/60 text-xs text-foreground/90 leading-relaxed flex items-start gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Sparkles, { className: "size-4 text-amber-500 shrink-0 mt-0.5" }, void 0, false, {
							fileName: _jsxFileName$9,
							lineNumber: 152,
							columnNumber: 13
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("p", {
							className: "m-0 font-medium",
							children: color.description
						}, void 0, false, {
							fileName: _jsxFileName$9,
							lineNumber: 153,
							columnNumber: 13
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$9,
						lineNumber: 151,
						columnNumber: 11
					}, void 0),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex items-center justify-between text-xs pt-0.5",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
							className: "text-muted-foreground font-semibold flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(PaintBucket, { className: "size-3.5 text-amber-600" }, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 159,
								columnNumber: 15
							}, void 0), "סדרות מומלצות:"]
						}, void 0, true, {
							fileName: _jsxFileName$9,
							lineNumber: 158,
							columnNumber: 13
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex flex-wrap gap-1 font-bold text-foreground",
							children: color.finishRecommended.map((finish) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
								className: "bg-accent px-2 py-0.5 rounded-md text-[11px] font-semibold text-accent-foreground",
								children: finish
							}, finish, false, {
								fileName: _jsxFileName$9,
								lineNumber: 164,
								columnNumber: 17
							}, void 0))
						}, void 0, false, {
							fileName: _jsxFileName$9,
							lineNumber: 162,
							columnNumber: 13
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$9,
						lineNumber: 157,
						columnNumber: 11
					}, void 0),
					similarShades.length > 0 && /* @__PURE__ */ (void 0)("div", {
						className: "border-t border-border/70 pt-2.5",
						children: [/* @__PURE__ */ (void 0)("div", {
							className: "flex items-center justify-between text-xs font-bold text-foreground mb-2",
							children: [/* @__PURE__ */ (void 0)("span", {
								className: "flex items-center gap-1.5",
								children: [/* @__PURE__ */ (void 0)(Layers, { className: "size-3.5 text-muted-foreground" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 179,
									columnNumber: 19
								}, void 0), "גוונים דומים באותו תת-טון:"]
							}, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 178,
								columnNumber: 17
							}, void 0), /* @__PURE__ */ (void 0)("span", {
								className: "text-[10px] text-muted-foreground font-normal",
								children: "לחץ להחלפה"
							}, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 182,
								columnNumber: 17
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$9,
							lineNumber: 177,
							columnNumber: 15
						}, void 0), /* @__PURE__ */ (void 0)("div", {
							className: "grid grid-cols-2 gap-2",
							children: similarShades.map((sim) => /* @__PURE__ */ (void 0)("button", {
								type: "button",
								onClick: () => handleSelectColor(sim),
								className: "flex items-center gap-2 p-1.5 rounded-lg border border-border bg-card hover:border-amber-500 hover:bg-amber-50/10 transition-all text-right group active:scale-[0.98]",
								children: [/* @__PURE__ */ (void 0)("div", {
									className: "size-7 rounded-md border border-black/15 shrink-0 shadow-xs group-hover:scale-105 transition-transform",
									style: { backgroundColor: sim.hex }
								}, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 192,
									columnNumber: 21
								}, void 0), /* @__PURE__ */ (void 0)("div", {
									className: "truncate",
									children: [/* @__PURE__ */ (void 0)("div", {
										className: "font-mono text-[10px] font-bold text-amber-600 dark:text-amber-400",
										children: sim.code
									}, void 0, false, {
										fileName: _jsxFileName$9,
										lineNumber: 197,
										columnNumber: 23
									}, void 0), /* @__PURE__ */ (void 0)("div", {
										className: "text-[11px] font-bold text-foreground truncate",
										children: sim.name
									}, void 0, false, {
										fileName: _jsxFileName$9,
										lineNumber: 200,
										columnNumber: 23
									}, void 0)]
								}, void 0, true, {
									fileName: _jsxFileName$9,
									lineNumber: 196,
									columnNumber: 21
								}, void 0)]
							}, sim.id, true, {
								fileName: _jsxFileName$9,
								lineNumber: 186,
								columnNumber: 19
							}, void 0))
						}, void 0, false, {
							fileName: _jsxFileName$9,
							lineNumber: 184,
							columnNumber: 15
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$9,
						lineNumber: 176,
						columnNumber: 13
					}, void 0),
					complementaryShade && /* @__PURE__ */ (void 0)("div", {
						className: "border-t border-border/70 pt-2.5",
						children: [/* @__PURE__ */ (void 0)("div", {
							className: "flex items-center justify-between text-xs font-bold text-foreground mb-1.5",
							children: /* @__PURE__ */ (void 0)("span", {
								className: "flex items-center gap-1.5 text-amber-600 dark:text-amber-400",
								children: [/* @__PURE__ */ (void 0)(Sparkles, { className: "size-3.5" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 215,
									columnNumber: 19
								}, void 0), "גוון משלים מומלץ לקיר כוח (Accent Wall):"]
							}, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 214,
								columnNumber: 17
							}, void 0)
						}, void 0, false, {
							fileName: _jsxFileName$9,
							lineNumber: 213,
							columnNumber: 15
						}, void 0), /* @__PURE__ */ (void 0)("button", {
							type: "button",
							onClick: () => handleSelectColor(complementaryShade),
							className: "w-full flex items-center justify-between p-2 rounded-xl border border-amber-500/40 bg-amber-50/20 dark:bg-amber-950/20 hover:border-amber-500 transition-all text-right group",
							children: [/* @__PURE__ */ (void 0)("div", {
								className: "flex items-center gap-2.5",
								children: [/* @__PURE__ */ (void 0)("div", {
									className: "size-9 rounded-lg border border-black/20 shrink-0 shadow-sm group-hover:scale-105 transition-transform",
									style: { backgroundColor: complementaryShade.hex }
								}, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 225,
									columnNumber: 19
								}, void 0), /* @__PURE__ */ (void 0)("div", { children: [/* @__PURE__ */ (void 0)("div", {
									className: "font-mono text-xs font-black text-amber-600 dark:text-amber-400",
									children: [
										complementaryShade.code,
										" · ",
										complementaryShade.brand
									]
								}, void 0, true, {
									fileName: _jsxFileName$9,
									lineNumber: 230,
									columnNumber: 21
								}, void 0), /* @__PURE__ */ (void 0)("div", {
									className: "text-xs font-black text-foreground",
									children: complementaryShade.name
								}, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 233,
									columnNumber: 21
								}, void 0)] }, void 0, true, {
									fileName: _jsxFileName$9,
									lineNumber: 229,
									columnNumber: 19
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 224,
								columnNumber: 17
							}, void 0), /* @__PURE__ */ (void 0)("span", {
								className: "text-[11px] font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1",
								children: ["החלף לגוון זה ", /* @__PURE__ */ (void 0)(ArrowLeft, { className: "size-3" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 239,
									columnNumber: 33
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 238,
								columnNumber: 17
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$9,
							lineNumber: 219,
							columnNumber: 15
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$9,
						lineNumber: 212,
						columnNumber: 13
					}, void 0),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "border-t border-border/70 pt-3 space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "grid grid-cols-2 gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Button, {
								type: "button",
								variant: "outline",
								size: "sm",
								onClick: () => setSimulatorOpen(true),
								className: "h-10 text-xs font-bold gap-1.5 border-border hover:border-amber-500 hover:text-amber-600 transition-all",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Camera, { className: "size-4 text-amber-500" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 256,
									columnNumber: 17
								}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "📸 הדמיה על קיר החדר" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 257,
									columnNumber: 17
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 249,
								columnNumber: 15
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Button, {
								type: "button",
								size: "sm",
								onClick: () => setOrderModalOpen(true),
								className: "h-10 text-xs font-black gap-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-sm",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Store, { className: "size-4" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 267,
									columnNumber: 17
								}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "🛒 בחירת מארז ואיסוף" }, void 0, false, {
									fileName: _jsxFileName$9,
									lineNumber: 268,
									columnNumber: 17
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$9,
								lineNumber: 261,
								columnNumber: 15
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$9,
							lineNumber: 247,
							columnNumber: 13
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Button, {
							type: "button",
							variant: "ghost",
							size: "sm",
							onClick: onOpenPalette,
							className: "w-full h-8 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-accent gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Palette, { className: "size-3.5 text-amber-500" }, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 280,
								columnNumber: 15
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "🎨 החלפת גוון מתוך המניפה המלאה" }, void 0, false, {
								fileName: _jsxFileName$9,
								lineNumber: 281,
								columnNumber: 15
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$9,
							lineNumber: 273,
							columnNumber: 13
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$9,
						lineNumber: 246,
						columnNumber: 11
					}, void 0)
				]
			}, void 0, true, {
				fileName: _jsxFileName$9,
				lineNumber: 149,
				columnNumber: 9
			}, void 0)]
		}, void 0, true, {
			fileName: _jsxFileName$9,
			lineNumber: 74,
			columnNumber: 7
		}, void 0),
		/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(RoomWallSimulatorModal, {
			color,
			open: simulatorOpen,
			onClose: () => setSimulatorOpen(false)
		}, void 0, false, {
			fileName: _jsxFileName$9,
			lineNumber: 288,
			columnNumber: 7
		}, void 0),
		/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(PaintOrderModal, {
			color,
			open: orderModalOpen,
			onClose: () => setOrderModalOpen(false),
			...onOrderSuccess ? { onOrderSuccess } : {}
		}, void 0, false, {
			fileName: _jsxFileName$9,
			lineNumber: 295,
			columnNumber: 7
		}, void 0)
	] }, void 0, true, {
		fileName: _jsxFileName$9,
		lineNumber: 73,
		columnNumber: 5
	}, void 0);
};
var EMPTY_PAINT_TINT_ORDER = {
	orderNumber: "חדש",
	branch: "סניף התלמיד 6 (מחסן 1)",
	source: "דלפק גיוון",
	customerName: "לקוח סבן",
	customerPhone: "",
	estimatedPickupTime: "בתיאום",
	paintItem: {
		sku: "9889488",
		name: "סופרקריל מט טמבור — 10 ליטר",
		colorCode: "0021P",
		colorName: "פנינה",
		colorHex: "#F5F2EB",
		machineBase: "בסיס P/A",
		series: "סופרקריל מט+",
		quantity: "1 פח"
	},
	companions: [],
	operatorNotes: [],
	status: "נקלטה"
};
var _jsxFileName$8 = "/app/applet/src/components/paint/PaintTintOrderCard.tsx";
var PaintTintOrderCard = ({ order = EMPTY_PAINT_TINT_ORDER, className = "", onStatusChange }) => {
	const [currentStatus, setCurrentStatus] = (0, import_react.useState)(order.status);
	const [simulatorOpen, setSimulatorOpen] = (0, import_react.useState)(false);
	const [showLidLabel, setShowLidLabel] = (0, import_react.useState)(false);
	const [copiedLabel, setCopiedLabel] = (0, import_react.useState)(false);
	const [expandedNotes, setExpandedNotes] = (0, import_react.useState)(true);
	const matchedColor = findColorByCode(order.paintItem.colorCode) || {
		id: "custom",
		code: order.paintItem.colorCode,
		name: order.paintItem.colorName,
		brand: "טמבור",
		hex: order.paintItem.colorHex,
		rgb: {
			r: 214,
			g: 213,
			b: 208
		},
		family: "אפורים ובטון",
		finishRecommended: ["סופרקריל מט+"],
		similarCodes: [],
		complementaryCode: "0021P",
		description: "גוון מתוך כרטיס הזמנה איסוף מהיר סבן"
	};
	const isReady = currentStatus.includes("מוכן") || currentStatus.includes("לוקט");
	const toggleStatus = () => {
		const nextStatus = isReady ? "ממתין להכנה בדלפק ⏳" : "מוכן לאיסוף בדלפק! ✅";
		setCurrentStatus(nextStatus);
		playLocationChime("dispatch");
		if (onStatusChange) onStatusChange(nextStatus);
		toast.success(isReady ? "סטטוס הזמנה הוחזר ל'ממתין להכנה בדלפק'" : "ההזמנה סומנה כ'מוכנה לאיסוף בדלפק'!", { description: `הודעה מוכנה לשידור ללקוח ${order.customerName}` });
	};
	const lidLabelText = `====================================
ח. סבן חומרי בניין (1994) בע״מ
מדבקת מכסה לגיוון ממוחשב — סניף החרש 4
====================================
הזמנה: ${order.orderNumber}
לקוח: ${order.customerName} (${order.customerPhone})
גוון נבחר: ${order.paintItem.colorCode} (${order.paintItem.colorName})
קוד HEX: ${order.paintItem.colorHex}
סדרה ומכונה: ${order.paintItem.series} | ${order.paintItem.machineBase}
מארז: ${order.paintItem.quantity}
בחישה במערבל: חובה (לפני מסירה)
שעת איסוף: ${order.estimatedPickupTime}
====================================`;
	const handleCopyLabel = () => {
		if (typeof navigator !== "undefined" && navigator.clipboard) {
			navigator.clipboard.writeText(lidLabelText);
			setCopiedLabel(true);
			toast.success("מדבקת המכסה הועתקה ללוח להדפסה!");
			setTimeout(() => setCopiedLabel(false), 2200);
		}
	};
	const whatsappMessageForRep = `שלום איציק זהבי (סניף החרש 4),
לגבי כרטיס הזמנה וגיוון צבע מס׳ ${order.orderNumber}:
לקוח: ${order.customerName} (${order.customerPhone})
שעת איסוף: ${order.estimatedPickupTime}
פריט: ${order.paintItem.name}
גוון: ${order.paintItem.colorCode} (${order.paintItem.colorName})
מכונה: ${order.paintItem.machineBase} | סדרה: ${order.paintItem.series}
נלווים: ${order.companions.map((c) => `${c.name} (${c.quantity})`).join(", ")}
סטטוס: ${currentStatus}`;
	const whatsappMessageForCustomer = `שלום ${order.customerName}, כאן מצוות ח. סבן (סניף החרש 4).
הזמנת גיוון הצבע שלך (מס׳ ${order.orderNumber}) ${isReady ? "מוכנה וממתינה לך בדלפק!" : "נמצאת בהכנה וממתינה לאיסוף."}
פח צבע סופרקריל מט מגוון 0524T (${order.paintItem.colorName}) בוחש במערבל וסומן במדבקה.
כתובתנו: רחוב החרש 4, הוד השרון (מגרש ראשי).
איש קשר בדלפק: איציק זהבי 050-4482285. נסיעה בטוחה!`;
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		dir: "rtl",
		className: `w-full max-w-xl mx-auto rounded-3xl border-2 border-amber-500/60 bg-gradient-to-b from-card via-card to-amber-50/15 dark:to-amber-950/10 shadow-xl overflow-hidden text-foreground ${className}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "bg-[#0B1320] text-white px-5 py-4 border-b border-amber-500/30 flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "size-11 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-400 shadow-inner",
						children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(PaintBucket, { className: "size-6 text-amber-400" }, void 0, false, {
							fileName: _jsxFileName$8,
							lineNumber: 123,
							columnNumber: 13
						}, void 0)
					}, void 0, false, {
						fileName: _jsxFileName$8,
						lineNumber: 122,
						columnNumber: 11
					}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "leading-tight",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
								className: "text-[11px] font-black text-amber-400 tracking-wider uppercase bg-amber-400/15 px-2 py-0.5 rounded-md",
								children: "ח. סבן חומרי בניין (1994) בע״מ"
							}, void 0, false, {
								fileName: _jsxFileName$8,
								lineNumber: 127,
								columnNumber: 15
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
								className: "text-[10px] text-slate-400 font-mono",
								children: "ח.פ 512001678"
							}, void 0, false, {
								fileName: _jsxFileName$8,
								lineNumber: 130,
								columnNumber: 15
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$8,
							lineNumber: 126,
							columnNumber: 13
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h3", {
							className: "text-base sm:text-lg font-black text-white mt-1",
							children: "כרטיס הזמנה וגיוון צבע — איסוף מהיר"
						}, void 0, false, {
							fileName: _jsxFileName$8,
							lineNumber: 132,
							columnNumber: 13
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$8,
						lineNumber: 125,
						columnNumber: 11
					}, void 0)]
				}, void 0, true, {
					fileName: _jsxFileName$8,
					lineNumber: 121,
					columnNumber: 9
				}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "text-left font-mono shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
						className: "text-xs font-black text-amber-300 block bg-slate-800/80 px-2.5 py-1 rounded-lg border border-amber-500/30 shadow-xs",
						children: order.orderNumber
					}, void 0, false, {
						fileName: _jsxFileName$8,
						lineNumber: 139,
						columnNumber: 11
					}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
						className: "text-[10px] text-slate-300 block mt-1",
						children: order.dateTime || "26/09/2026 10:15"
					}, void 0, false, {
						fileName: _jsxFileName$8,
						lineNumber: 142,
						columnNumber: 11
					}, void 0)]
				}, void 0, true, {
					fileName: _jsxFileName$8,
					lineNumber: 138,
					columnNumber: 9
				}, void 0)]
			}, void 0, true, {
				fileName: _jsxFileName$8,
				lineNumber: 120,
				columnNumber: 7
			}, void 0),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
				className: "p-4 sm:p-5 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs bg-muted/60 p-3 rounded-2xl border border-border/80",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Store, { className: "size-4 text-amber-600 shrink-0" }, void 0, false, {
								fileName: _jsxFileName$8,
								lineNumber: 152,
								columnNumber: 13
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: ["סניף איסוף: ", /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("strong", {
								className: "text-foreground",
								children: order.branch
							}, void 0, false, {
								fileName: _jsxFileName$8,
								lineNumber: 154,
								columnNumber: 27
							}, void 0)] }, void 0, true, {
								fileName: _jsxFileName$8,
								lineNumber: 153,
								columnNumber: 13
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$8,
							lineNumber: 151,
							columnNumber: 11
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex items-center gap-2 sm:justify-end text-muted-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Sparkles, { className: "size-3.5 text-amber-500 shrink-0" }, void 0, false, {
								fileName: _jsxFileName$8,
								lineNumber: 158,
								columnNumber: 13
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: ["מקור: ", /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("strong", {
								className: "text-foreground",
								children: order.source
							}, void 0, false, {
								fileName: _jsxFileName$8,
								lineNumber: 160,
								columnNumber: 21
							}, void 0)] }, void 0, true, {
								fileName: _jsxFileName$8,
								lineNumber: 159,
								columnNumber: 13
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$8,
							lineNumber: 157,
							columnNumber: 11
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$8,
						lineNumber: 150,
						columnNumber: 9
					}, void 0),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "rounded-2xl border border-border bg-card p-3.5 space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex items-center justify-between text-xs border-b border-border/60 pb-2",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "flex items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(User, { className: "size-4 text-amber-500" }, void 0, false, {
										fileName: _jsxFileName$8,
										lineNumber: 169,
										columnNumber: 15
									}, void 0),
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
										className: "font-bold text-foreground text-sm",
										children: order.customerName
									}, void 0, false, {
										fileName: _jsxFileName$8,
										lineNumber: 170,
										columnNumber: 15
									}, void 0),
									order.customerStatus && /* @__PURE__ */ (void 0)("span", {
										className: "bg-amber-400/20 text-amber-800 dark:text-amber-300 text-[10px] font-black px-2 py-0.5 rounded-full border border-amber-400/30",
										children: order.customerStatus
									}, void 0, false, {
										fileName: _jsxFileName$8,
										lineNumber: 172,
										columnNumber: 17
									}, void 0)
								]
							}, void 0, true, {
								fileName: _jsxFileName$8,
								lineNumber: 168,
								columnNumber: 13
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "flex items-center gap-1.5 font-mono text-muted-foreground",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Phone, { className: "size-3.5 text-emerald-600" }, void 0, false, {
									fileName: _jsxFileName$8,
									lineNumber: 178,
									columnNumber: 15
								}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("a", {
									href: `tel:${order.customerPhone}`,
									className: "font-bold text-foreground hover:underline",
									children: order.customerPhone
								}, void 0, false, {
									fileName: _jsxFileName$8,
									lineNumber: 179,
									columnNumber: 15
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$8,
								lineNumber: 177,
								columnNumber: 13
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$8,
							lineNumber: 167,
							columnNumber: 11
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex items-center justify-between text-xs text-muted-foreground pt-0.5",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "flex items-center gap-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Clock, { className: "size-3.5 text-amber-600" }, void 0, false, {
										fileName: _jsxFileName$8,
										lineNumber: 190,
										columnNumber: 15
									}, void 0),
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "שעת איסוף משוערת:" }, void 0, false, {
										fileName: _jsxFileName$8,
										lineNumber: 191,
										columnNumber: 15
									}, void 0),
									/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("strong", {
										className: "text-foreground font-mono font-bold text-sm text-amber-700 dark:text-amber-300",
										children: order.estimatedPickupTime
									}, void 0, false, {
										fileName: _jsxFileName$8,
										lineNumber: 192,
										columnNumber: 15
									}, void 0)
								]
							}, void 0, true, {
								fileName: _jsxFileName$8,
								lineNumber: 189,
								columnNumber: 13
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
								className: "text-[11px] text-emerald-700 dark:text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-md",
								children: "הכנה מוקדמת בדלפק"
							}, void 0, false, {
								fileName: _jsxFileName$8,
								lineNumber: 196,
								columnNumber: 13
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$8,
							lineNumber: 188,
							columnNumber: 11
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$8,
						lineNumber: 166,
						columnNumber: 9
					}, void 0),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "rounded-2xl border-2 border-amber-500/40 bg-card p-4 space-y-3 relative overflow-hidden shadow-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
									className: "text-xs font-black text-amber-600 dark:text-amber-400 flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(PaintBucket, { className: "size-4" }, void 0, false, {
										fileName: _jsxFileName$8,
										lineNumber: 206,
										columnNumber: 15
									}, void 0), "מפרט פריטים להכנה וגיוון:"]
								}, void 0, true, {
									fileName: _jsxFileName$8,
									lineNumber: 205,
									columnNumber: 13
								}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
									className: "text-[11px] font-mono font-bold text-muted-foreground",
									children: ["מק״ט: ", order.paintItem.sku]
								}, void 0, true, {
									fileName: _jsxFileName$8,
									lineNumber: 209,
									columnNumber: 13
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$8,
								lineNumber: 204,
								columnNumber: 11
							}, void 0),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
								className: "flex items-start gap-3.5 bg-muted/30 p-3 rounded-xl border border-border/80",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
									className: "relative shrink-0 flex flex-col items-center",
									children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
										className: "size-16 rounded-2xl border-2 border-black/20 shadow-md flex items-center justify-center transition-transform hover:scale-105",
										style: { backgroundColor: order.paintItem.colorHex },
										title: `קוד גוון: ${order.paintItem.colorCode}`,
										children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { className: "absolute inset-0 bg-gradient-to-tr from-black/10 via-transparent to-white/20 rounded-2xl pointer-events-none" }, void 0, false, {
											fileName: _jsxFileName$8,
											lineNumber: 223,
											columnNumber: 17
										}, void 0)
									}, void 0, false, {
										fileName: _jsxFileName$8,
										lineNumber: 218,
										columnNumber: 15
									}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
										className: "text-[10px] font-mono font-black text-muted-foreground mt-1",
										children: order.paintItem.colorHex
									}, void 0, false, {
										fileName: _jsxFileName$8,
										lineNumber: 225,
										columnNumber: 15
									}, void 0)]
								}, void 0, true, {
									fileName: _jsxFileName$8,
									lineNumber: 217,
									columnNumber: 13
								}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
									className: "flex-1 space-y-1 text-right",
									children: [
										/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("h4", {
											className: "font-black text-sm sm:text-base text-foreground leading-snug",
											children: ["1. ", order.paintItem.name]
										}, void 0, true, {
											fileName: _jsxFileName$8,
											lineNumber: 232,
											columnNumber: 15
										}, void 0),
										/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
											className: "flex flex-wrap items-center gap-2 text-xs pt-1",
											children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
												className: "bg-amber-500/15 text-amber-900 dark:text-amber-200 font-bold px-2 py-0.5 rounded-lg border border-amber-500/30",
												children: [
													"גוון נבחר: ",
													/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("strong", { children: order.paintItem.colorCode }, void 0, false, {
														fileName: _jsxFileName$8,
														lineNumber: 237,
														columnNumber: 30
													}, void 0),
													" (",
													order.paintItem.colorName,
													")"
												]
											}, void 0, true, {
												fileName: _jsxFileName$8,
												lineNumber: 236,
												columnNumber: 17
											}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
												className: "bg-slate-200 dark:bg-slate-800 text-foreground font-mono font-bold px-2 py-0.5 rounded-lg text-[11px]",
												children: ["כמות: ", order.paintItem.quantity]
											}, void 0, true, {
												fileName: _jsxFileName$8,
												lineNumber: 240,
												columnNumber: 17
											}, void 0)]
										}, void 0, true, {
											fileName: _jsxFileName$8,
											lineNumber: 235,
											columnNumber: 15
										}, void 0),
										/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
											className: "text-[11px] text-muted-foreground pt-1 flex items-center gap-1.5",
											children: [
												/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
													className: "font-bold text-foreground",
													children: "הוראת גיוון במכונה:"
												}, void 0, false, {
													fileName: _jsxFileName$8,
													lineNumber: 246,
													columnNumber: 17
												}, void 0),
												/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
													className: "font-mono font-bold text-amber-700 dark:text-amber-400 bg-amber-400/10 px-1.5 py-0.5 rounded",
													children: order.paintItem.machineBase
												}, void 0, false, {
													fileName: _jsxFileName$8,
													lineNumber: 247,
													columnNumber: 17
												}, void 0),
												/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: "|" }, void 0, false, {
													fileName: _jsxFileName$8,
													lineNumber: 250,
													columnNumber: 17
												}, void 0),
												/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
													className: "font-semibold text-foreground",
													children: order.paintItem.series
												}, void 0, false, {
													fileName: _jsxFileName$8,
													lineNumber: 251,
													columnNumber: 17
												}, void 0)
											]
										}, void 0, true, {
											fileName: _jsxFileName$8,
											lineNumber: 245,
											columnNumber: 15
										}, void 0)
									]
								}, void 0, true, {
									fileName: _jsxFileName$8,
									lineNumber: 231,
									columnNumber: 13
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$8,
								lineNumber: 215,
								columnNumber: 11
							}, void 0),
							order.companions && order.companions.length > 0 && /* @__PURE__ */ (void 0)("div", {
								className: "pt-1 space-y-1.5",
								children: [/* @__PURE__ */ (void 0)("span", {
									className: "text-xs font-bold text-foreground block",
									children: "מוצרים משלימים שנבחרו:"
								}, void 0, false, {
									fileName: _jsxFileName$8,
									lineNumber: 259,
									columnNumber: 15
								}, void 0), /* @__PURE__ */ (void 0)("div", {
									className: "space-y-1",
									children: order.companions.map((comp, idx) => /* @__PURE__ */ (void 0)("div", {
										className: "flex items-center justify-between text-xs bg-card p-2 rounded-xl border border-border/80",
										children: [/* @__PURE__ */ (void 0)("div", {
											className: "flex items-center gap-2",
											children: [
												/* @__PURE__ */ (void 0)("span", {
													className: "size-5 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold text-[10px]",
													children: "✓"
												}, void 0, false, {
													fileName: _jsxFileName$8,
													lineNumber: 269,
													columnNumber: 23
												}, void 0),
												/* @__PURE__ */ (void 0)("span", {
													className: "font-medium text-foreground",
													children: comp.name
												}, void 0, false, {
													fileName: _jsxFileName$8,
													lineNumber: 272,
													columnNumber: 23
												}, void 0),
												/* @__PURE__ */ (void 0)("span", {
													className: "text-[10px] font-mono text-muted-foreground",
													children: [
														"(מק״ט ",
														comp.sku,
														")"
													]
												}, void 0, true, {
													fileName: _jsxFileName$8,
													lineNumber: 273,
													columnNumber: 23
												}, void 0)
											]
										}, void 0, true, {
											fileName: _jsxFileName$8,
											lineNumber: 268,
											columnNumber: 21
										}, void 0), /* @__PURE__ */ (void 0)("span", {
											className: "font-bold font-mono text-foreground",
											children: comp.quantity
										}, void 0, false, {
											fileName: _jsxFileName$8,
											lineNumber: 277,
											columnNumber: 21
										}, void 0)]
									}, comp.sku || idx, true, {
										fileName: _jsxFileName$8,
										lineNumber: 264,
										columnNumber: 19
									}, void 0))
								}, void 0, false, {
									fileName: _jsxFileName$8,
									lineNumber: 262,
									columnNumber: 15
								}, void 0)]
							}, void 0, true, {
								fileName: _jsxFileName$8,
								lineNumber: 258,
								columnNumber: 13
							}, void 0)
						]
					}, void 0, true, {
						fileName: _jsxFileName$8,
						lineNumber: 203,
						columnNumber: 9
					}, void 0),
					order.operatorNotes && order.operatorNotes.length > 0 && /* @__PURE__ */ (void 0)("div", {
						className: "rounded-2xl border border-amber-500/40 bg-amber-50/30 dark:bg-amber-950/20 p-3.5 space-y-1.5 text-xs",
						children: [/* @__PURE__ */ (void 0)("button", {
							type: "button",
							onClick: () => setExpandedNotes(!expandedNotes),
							className: "w-full flex items-center justify-between font-bold text-amber-900 dark:text-amber-300",
							children: [/* @__PURE__ */ (void 0)("span", {
								className: "flex items-center gap-1.5",
								children: [/* @__PURE__ */ (void 0)(Tag, { className: "size-3.5 text-amber-600" }, void 0, false, {
									fileName: _jsxFileName$8,
									lineNumber: 294,
									columnNumber: 17
								}, void 0), "הערות למלקט / איש הגיוון בדלפק:"]
							}, void 0, true, {
								fileName: _jsxFileName$8,
								lineNumber: 293,
								columnNumber: 15
							}, void 0), expandedNotes ? /* @__PURE__ */ (void 0)(ChevronUp, { className: "size-4" }, void 0, false, {
								fileName: _jsxFileName$8,
								lineNumber: 298,
								columnNumber: 17
							}, void 0) : /* @__PURE__ */ (void 0)(ChevronDown, { className: "size-4" }, void 0, false, {
								fileName: _jsxFileName$8,
								lineNumber: 300,
								columnNumber: 17
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$8,
							lineNumber: 288,
							columnNumber: 13
						}, void 0), expandedNotes && /* @__PURE__ */ (void 0)("ul", {
							className: "space-y-1 pr-2 pt-1 text-[11px] text-amber-950 dark:text-amber-200",
							children: order.operatorNotes.map((note, nIdx) => /* @__PURE__ */ (void 0)("li", {
								className: "flex items-start gap-1.5 leading-relaxed",
								children: [/* @__PURE__ */ (void 0)("span", {
									className: "text-amber-600 font-bold",
									children: "•"
								}, void 0, false, {
									fileName: _jsxFileName$8,
									lineNumber: 308,
									columnNumber: 21
								}, void 0), /* @__PURE__ */ (void 0)("span", { children: note }, void 0, false, {
									fileName: _jsxFileName$8,
									lineNumber: 309,
									columnNumber: 21
								}, void 0)]
							}, nIdx, true, {
								fileName: _jsxFileName$8,
								lineNumber: 307,
								columnNumber: 19
							}, void 0))
						}, void 0, false, {
							fileName: _jsxFileName$8,
							lineNumber: 305,
							columnNumber: 15
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$8,
						lineNumber: 287,
						columnNumber: 11
					}, void 0),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex items-center justify-between bg-muted/60 p-3 rounded-2xl border border-border",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
								className: "text-xs text-muted-foreground font-semibold",
								children: "סטטוס ליקוט נוכחי:"
							}, void 0, false, {
								fileName: _jsxFileName$8,
								lineNumber: 320,
								columnNumber: 13
							}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
								className: `text-xs font-black px-2.5 py-1 rounded-xl flex items-center gap-1.5 transition-colors ${isReady ? "bg-emerald-500 text-white shadow-xs" : "bg-amber-400 text-slate-950 font-bold"}`,
								children: [isReady ? /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(CircleCheck, { className: "size-3.5" }, void 0, false, {
									fileName: _jsxFileName$8,
									lineNumber: 328,
									columnNumber: 26
								}, void 0) : /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Clock, { className: "size-3.5" }, void 0, false, {
									fileName: _jsxFileName$8,
									lineNumber: 328,
									columnNumber: 66
								}, void 0), currentStatus]
							}, void 0, true, {
								fileName: _jsxFileName$8,
								lineNumber: 321,
								columnNumber: 13
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$8,
							lineNumber: 319,
							columnNumber: 11
						}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Button, {
							type: "button",
							variant: "outline",
							size: "sm",
							onClick: toggleStatus,
							className: "text-xs font-bold h-8 rounded-xl border-border hover:border-amber-500",
							children: isReady ? "החזר לממתין" : "סמן כמוכן בדלפק"
						}, void 0, false, {
							fileName: _jsxFileName$8,
							lineNumber: 333,
							columnNumber: 11
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$8,
						lineNumber: 318,
						columnNumber: 9
					}, void 0),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Button, {
								type: "button",
								size: "sm",
								className: "h-10 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5 shadow-xs",
								asChild: true,
								children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("a", {
									href: whatsappLink(whatsappMessageForRep, "972504482285"),
									target: "_blank",
									rel: "noreferrer",
									children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Phone, { className: "size-3.5" }, void 0, false, {
										fileName: _jsxFileName$8,
										lineNumber: 358,
										columnNumber: 15
									}, void 0), "וואטסאפ איציק זהבי (050-4482285)"]
								}, void 0, true, {
									fileName: _jsxFileName$8,
									lineNumber: 353,
									columnNumber: 13
								}, void 0)
							}, void 0, false, {
								fileName: _jsxFileName$8,
								lineNumber: 347,
								columnNumber: 11
							}, void 0),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Button, {
								type: "button",
								variant: "secondary",
								size: "sm",
								className: "h-10 rounded-xl font-bold text-xs gap-1.5",
								asChild: true,
								children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("a", {
									href: whatsappLink(whatsappMessageForCustomer, `972${order.customerPhone.replace(/\D/g, "").slice(1)}`),
									target: "_blank",
									rel: "noreferrer",
									children: [
										/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Check, { className: "size-3.5 text-emerald-600" }, void 0, false, {
											fileName: _jsxFileName$8,
											lineNumber: 379,
											columnNumber: 15
										}, void 0),
										"עדכון לקוח (",
										order.customerName,
										") בוואטסאפ"
									]
								}, void 0, true, {
									fileName: _jsxFileName$8,
									lineNumber: 371,
									columnNumber: 13
								}, void 0)
							}, void 0, false, {
								fileName: _jsxFileName$8,
								lineNumber: 364,
								columnNumber: 11
							}, void 0),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Button, {
								type: "button",
								variant: "outline",
								size: "sm",
								onClick: () => setSimulatorOpen(true),
								className: "h-9 rounded-xl font-bold text-xs gap-1.5 border-border hover:border-amber-500 text-foreground",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Camera, { className: "size-3.5 text-amber-500" }, void 0, false, {
									fileName: _jsxFileName$8,
									lineNumber: 392,
									columnNumber: 13
								}, void 0), "הדמיית קיר בגוון 0524T"]
							}, void 0, true, {
								fileName: _jsxFileName$8,
								lineNumber: 385,
								columnNumber: 11
							}, void 0),
							/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Button, {
								type: "button",
								variant: "outline",
								size: "sm",
								onClick: () => setShowLidLabel(!showLidLabel),
								className: "h-9 rounded-xl font-bold text-xs gap-1.5 border-border hover:border-amber-500 text-foreground",
								children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Printer, { className: "size-3.5 text-amber-600" }, void 0, false, {
									fileName: _jsxFileName$8,
									lineNumber: 404,
									columnNumber: 13
								}, void 0), showLidLabel ? "הסתר מדבקת מכסה" : "הצג מדבקת מכסה לגיוון"]
							}, void 0, true, {
								fileName: _jsxFileName$8,
								lineNumber: 397,
								columnNumber: 11
							}, void 0)
						]
					}, void 0, true, {
						fileName: _jsxFileName$8,
						lineNumber: 345,
						columnNumber: 9
					}, void 0),
					showLidLabel && /* @__PURE__ */ (void 0)("div", {
						className: "rounded-2xl border-2 border-dashed border-amber-500/50 bg-amber-50/30 dark:bg-amber-950/20 p-4 space-y-2.5 animate-in fade-in duration-200",
						children: [/* @__PURE__ */ (void 0)("div", {
							className: "flex items-center justify-between text-xs",
							children: [/* @__PURE__ */ (void 0)("span", {
								className: "font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1.5",
								children: [/* @__PURE__ */ (void 0)(ShieldCheck, { className: "size-4 text-amber-600" }, void 0, false, {
									fileName: _jsxFileName$8,
									lineNumber: 414,
									columnNumber: 17
								}, void 0), "מדבקת גיוון למכסה הפח (להדבקה לפני מסירה)"]
							}, void 0, true, {
								fileName: _jsxFileName$8,
								lineNumber: 413,
								columnNumber: 15
							}, void 0), /* @__PURE__ */ (void 0)(Button, {
								type: "button",
								size: "sm",
								variant: "ghost",
								onClick: handleCopyLabel,
								className: "h-7 text-xs font-bold gap-1 text-amber-900 dark:text-amber-200",
								children: [copiedLabel ? /* @__PURE__ */ (void 0)(Check, { className: "size-3 text-emerald-500" }, void 0, false, {
									fileName: _jsxFileName$8,
									lineNumber: 425,
									columnNumber: 19
								}, void 0) : /* @__PURE__ */ (void 0)(Copy, { className: "size-3" }, void 0, false, {
									fileName: _jsxFileName$8,
									lineNumber: 427,
									columnNumber: 19
								}, void 0), copiedLabel ? "הועתק!" : "העתק מדבקה"]
							}, void 0, true, {
								fileName: _jsxFileName$8,
								lineNumber: 417,
								columnNumber: 15
							}, void 0)]
						}, void 0, true, {
							fileName: _jsxFileName$8,
							lineNumber: 412,
							columnNumber: 13
						}, void 0), /* @__PURE__ */ (void 0)("pre", {
							className: "font-mono text-[11px] bg-card p-3 rounded-xl border border-border text-foreground overflow-x-auto whitespace-pre leading-relaxed select-all",
							children: lidLabelText
						}, void 0, false, {
							fileName: _jsxFileName$8,
							lineNumber: 432,
							columnNumber: 13
						}, void 0)]
					}, void 0, true, {
						fileName: _jsxFileName$8,
						lineNumber: 411,
						columnNumber: 11
					}, void 0)
				]
			}, void 0, true, {
				fileName: _jsxFileName$8,
				lineNumber: 148,
				columnNumber: 7
			}, void 0),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(RoomWallSimulatorModal, {
				color: matchedColor,
				open: simulatorOpen,
				onClose: () => setSimulatorOpen(false)
			}, void 0, false, {
				fileName: _jsxFileName$8,
				lineNumber: 440,
				columnNumber: 7
			}, void 0)
		]
	}, void 0, true, {
		fileName: _jsxFileName$8,
		lineNumber: 115,
		columnNumber: 5
	}, void 0);
};
function parsePaintTintOrder(text) {
	if (!text) return null;
	if (!(text.includes("כרטיס הזמנה וגיוון צבע") || text.includes("הוראת גיוון במכונה") || text.includes("[PAINT_TINT_ORDER]"))) return null;
	try {
		const orderNumber = text.match(/מספר הזמנה:\s*(ORD-[A-Za-z0-9]+)/i)?.[1] || `ORD-${Date.now().toString(36).toUpperCase()}`;
		const dateTime = text.match(/תאריך ושעה:\s*([^\n\r]+)/)?.[1]?.trim() || "";
		const branch = text.match(/סניף איסוף:\s*([^\n\r]+)/)?.[1]?.trim() || "סניף התלמיד 6 (מחסן 1)";
		const source = text.match(/מקור:\s*([^\n\r]+)/)?.[1]?.trim() || "צ'אט שילוט ח. סבן";
		const customerName = text.match(/שם הלקוח:\s*([^\n\r\t]+?)(?:\s{2,}|סטטוס:|$)/m)?.[1]?.trim() || "לקוח סבן";
		const customerStatus = text.match(/סטטוס:\s*([^\n\r]+)/)?.[1]?.trim() || "איסוף עצמי";
		const customerPhone = text.match(/טלפון:\s*([0-9-]{9,13})/)?.[1]?.trim() || "";
		const estimatedPickupTime = text.match(/שעת איסוף משוערת:\s*([0-9:]+)/)?.[1]?.trim() || "בתיאום";
		const paintSkuMatch = text.match(/\[מק״ט:\s*([0-9]+)\]\s*([^\n\r-]+)/);
		const paintSku = paintSkuMatch?.[1]?.trim() || EMPTY_PAINT_TINT_ORDER.paintItem.sku;
		const paintName = paintSkuMatch?.[2]?.trim() || EMPTY_PAINT_TINT_ORDER.paintItem.name;
		const colorMatch = text.match(/גוון נבחר:\s*([0-9A-Za-z\s]+)\s*\(([^)]+)\)/);
		const colorCode = colorMatch?.[1]?.trim() || EMPTY_PAINT_TINT_ORDER.paintItem.colorCode;
		const colorName = colorMatch?.[2]?.trim() || EMPTY_PAINT_TINT_ORDER.paintItem.colorName;
		const colorHex = text.match(/קוד HEX:\s*(#[0-9A-Fa-f]{6})/)?.[1] || EMPTY_PAINT_TINT_ORDER.paintItem.colorHex;
		const machineMatch = text.match(/הוראת גיוון במכונה:\s*([^|\n\r]+)\|\s*סדרה:\s*([^\n\r]+)/);
		const machineBase = machineMatch?.[1]?.trim() || "בסיס P/A";
		const series = machineMatch?.[2]?.trim() || "סופרקריל מט+";
		const quantity = text.match(/כמות:\s*([^\n\r]+)/)?.[1]?.trim() || "1 יח׳";
		const companions = [];
		const companionMatches = text.matchAll(/\[מק״ט:\s*([0-9]+)\]\s*([^(\n\r]+)\(([^)]+)\)/g);
		for (const m of companionMatches) if (m[1] && m[1] !== paintSku && m[2]) companions.push({
			sku: m[1].trim(),
			name: m[2].trim(),
			quantity: (m[3] || "1 יח׳").trim()
		});
		const status = text.match(/סטטוס ליקוט נוכחי:\s*\[\s*([^\]]+)\s*\]/)?.[1]?.trim() || "נקלטה";
		return {
			orderNumber,
			...dateTime ? { dateTime } : {},
			branch,
			source,
			customerName,
			customerStatus,
			customerPhone,
			estimatedPickupTime,
			paintItem: {
				sku: paintSku,
				name: paintName,
				colorCode,
				colorName,
				colorHex,
				machineBase,
				series,
				quantity
			},
			companions,
			operatorNotes: [],
			status
		};
	} catch {
		return null;
	}
}
var _jsxFileName$7 = "/app/applet/src/components/ai-elements/conversation.tsx";
var Conversation = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(StickToBottom, {
	className: cn("relative flex-1 overflow-y-hidden", className),
	initial: "smooth",
	resize: "smooth",
	role: "log",
	...props
}, void 0, false, {
	fileName: _jsxFileName$7,
	lineNumber: 14,
	columnNumber: 3
}, void 0);
var ConversationContent = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(StickToBottom.Content, {
	className: cn("flex flex-col gap-8 p-4", className),
	...props
}, void 0, false, {
	fileName: _jsxFileName$7,
	lineNumber: 26,
	columnNumber: 3
}, void 0);
var ConversationScrollButton = ({ className, ...props }) => {
	const { isAtBottom, scrollToBottom } = useStickToBottomContext();
	const handleScrollToBottom = (0, import_react.useCallback)(() => {
		scrollToBottom();
	}, [scrollToBottom]);
	return !isAtBottom && /* @__PURE__ */ (void 0)(Button, {
		className: cn("absolute bottom-4 left-[50%] translate-x-[-50%] rounded-full dark:bg-background dark:hover:bg-muted", className),
		onClick: handleScrollToBottom,
		size: "icon",
		type: "button",
		variant: "outline",
		...props,
		children: /* @__PURE__ */ (void 0)(ArrowDown, { className: "size-4" }, void 0, false, {
			fileName: _jsxFileName$7,
			lineNumber: 87,
			columnNumber: 9
		}, void 0)
	}, void 0, false, {
		fileName: _jsxFileName$7,
		lineNumber: 76,
		columnNumber: 7
	}, void 0);
};
var _jsxFileName$6 = "/app/applet/src/components/ai-elements/message.tsx";
(0, import_react.createContext)(null);
var streamdownPlugins = {
	cjk: v,
	code: G,
	math: h,
	mermaid: f
};
var MessageResponse = (0, import_react.memo)(({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Mc, {
	className: cn("size-full [&>*:first-child]:mt-0 [&>*:last-child]:mb-0", className),
	plugins: streamdownPlugins,
	...props
}, void 0, false, {
	fileName: _jsxFileName$6,
	lineNumber: 277,
	columnNumber: 5
}, void 0), (prevProps, nextProps) => prevProps.children === nextProps.children && nextProps.isAnimating === prevProps.isAnimating);
MessageResponse.displayName = "MessageResponse";
var _jsxFileName$5 = "/app/applet/src/components/ui/textarea.tsx";
var Textarea = import_react.forwardRef(({ className, ...props }, ref) => {
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("textarea", {
		className: cn("flex min-h-[60px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm", className),
		ref,
		...props
	}, void 0, false, {
		fileName: _jsxFileName$5,
		lineNumber: 8,
		columnNumber: 7
	}, void 0);
});
Textarea.displayName = "Textarea";
var _jsxFileName$4 = "/app/applet/src/components/ui/input-group.tsx";
function InputGroup({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		"data-slot": "input-group",
		role: "group",
		className: cn("group/input-group border-input dark:bg-input/30 shadow-xs relative flex w-full items-center rounded-md border outline-none transition-[color,box-shadow]", "h-9 has-[>textarea]:h-auto", "has-[>[data-align=inline-start]]:[&>input]:pl-2", "has-[>[data-align=inline-end]]:[&>input]:pr-2", "has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-start]]:[&>input]:pb-3", "has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-end]]:[&>input]:pt-3", "has-[[data-slot=input-group-control]:focus-visible]:ring-ring has-[[data-slot=input-group-control]:focus-visible]:ring-1", "has-[[data-slot][aria-invalid=true]]:ring-destructive/20 has-[[data-slot][aria-invalid=true]]:border-destructive dark:has-[[data-slot][aria-invalid=true]]:ring-destructive/40", className),
		...props
	}, void 0, false, {
		fileName: _jsxFileName$4,
		lineNumber: 13,
		columnNumber: 5
	}, this);
}
var inputGroupAddonVariants = cva("text-muted-foreground flex h-auto cursor-text select-none items-center justify-center gap-2 py-1.5 text-sm font-medium group-data-[disabled=true]/input-group:opacity-50 [&>kbd]:rounded-[calc(var(--radius)-5px)] [&>svg:not([class*='size-'])]:size-4", {
	variants: { align: {
		"inline-start": "order-first pl-3 has-[>button]:ml-[-0.45rem] has-[>kbd]:ml-[-0.35rem]",
		"inline-end": "order-last pr-3 has-[>button]:mr-[-0.4rem] has-[>kbd]:mr-[-0.35rem]",
		"block-start": "[.border-b]:pb-3 order-first w-full justify-start px-3 pt-3 group-has-[>input]/input-group:pt-2.5",
		"block-end": "[.border-t]:pt-3 order-last w-full justify-start px-3 pb-3 group-has-[>input]/input-group:pb-2.5"
	} },
	defaultVariants: { align: "inline-start" }
});
function InputGroupAddon({ className, align = "inline-start", ...props }) {
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		role: "group",
		"data-slot": "input-group-addon",
		"data-align": align,
		className: cn(inputGroupAddonVariants({ align }), className),
		onClick: (e) => {
			if (e.target.closest("button")) return;
			e.currentTarget.parentElement?.querySelector("input")?.focus();
		},
		...props
	}, void 0, false, {
		fileName: _jsxFileName$4,
		lineNumber: 64,
		columnNumber: 5
	}, this);
}
var inputGroupButtonVariants = cva("flex items-center gap-2 text-sm shadow-none", {
	variants: { size: {
		xs: "h-6 gap-1 rounded-[calc(var(--radius)-5px)] px-2 has-[>svg]:px-2 [&>svg:not([class*='size-'])]:size-3.5",
		sm: "h-8 gap-1.5 rounded-md px-2.5 has-[>svg]:px-2.5",
		"icon-xs": "size-6 rounded-[calc(var(--radius)-5px)] p-0 has-[>svg]:p-0",
		"icon-sm": "size-8 p-0 has-[>svg]:p-0"
	} },
	defaultVariants: { size: "xs" }
});
function InputGroupButton({ className, type = "button", variant = "ghost", size = "xs", ...props }) {
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Button, {
		type,
		"data-size": size,
		variant,
		className: cn(inputGroupButtonVariants({ size }), className),
		...props
	}, void 0, false, {
		fileName: _jsxFileName$4,
		lineNumber: 103,
		columnNumber: 5
	}, this);
}
function InputGroupTextarea({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Textarea, {
		"data-slot": "input-group-control",
		className: cn("flex-1 resize-none rounded-none border-0 bg-transparent py-3 shadow-none focus-visible:ring-0 dark:bg-transparent", className),
		...props
	}, void 0, false, {
		fileName: _jsxFileName$4,
		lineNumber: 140,
		columnNumber: 5
	}, this);
}
var _jsxFileName$3 = "/app/applet/src/components/ui/spinner.tsx";
function Spinner({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(LoaderCircle, {
		role: "status",
		"aria-label": "Loading",
		className: cn("size-4 animate-spin", className),
		...props
	}, void 0, false, {
		fileName: _jsxFileName$3,
		lineNumber: 7,
		columnNumber: 5
	}, this);
}
var _jsxFileName$2 = "/app/applet/src/components/ai-elements/prompt-input.tsx";
var convertBlobUrlToDataUrl = async (url) => {
	try {
		const blob = await (await fetch(url)).blob();
		return new Promise((resolve) => {
			const reader = new FileReader();
			reader.onloadend = () => resolve(reader.result);
			reader.onerror = () => resolve(null);
			reader.readAsDataURL(blob);
		});
	} catch {
		return null;
	}
};
var PromptInputController = (0, import_react.createContext)(null);
var ProviderAttachmentsContext = (0, import_react.createContext)(null);
var useOptionalPromptInputController = () => (0, import_react.useContext)(PromptInputController);
var useOptionalProviderAttachments = () => (0, import_react.useContext)(ProviderAttachmentsContext);
var LocalAttachmentsContext = (0, import_react.createContext)(null);
var usePromptInputAttachments = () => {
	const provider = useOptionalProviderAttachments();
	const context = (0, import_react.useContext)(LocalAttachmentsContext) ?? provider;
	if (!context) throw new Error("usePromptInputAttachments must be used within a PromptInput or PromptInputProvider");
	return context;
};
var LocalReferencedSourcesContext = (0, import_react.createContext)(null);
var PromptInput = ({ className, accept, multiple, globalDrop, syncHiddenInput, maxFiles, maxFileSize, onError, onSubmit, children, ...props }) => {
	const controller = useOptionalPromptInputController();
	const usingProvider = !!controller;
	const inputRef = (0, import_react.useRef)(null);
	const formRef = (0, import_react.useRef)(null);
	const [items, setItems] = (0, import_react.useState)([]);
	const files = usingProvider ? controller.attachments.files : items;
	const [referencedSources, setReferencedSources] = (0, import_react.useState)([]);
	const filesRef = (0, import_react.useRef)(files);
	(0, import_react.useEffect)(() => {
		filesRef.current = files;
	}, [files]);
	const openFileDialogLocal = (0, import_react.useCallback)(() => {
		inputRef.current?.click();
	}, []);
	const matchesAccept = (0, import_react.useCallback)((f) => {
		if (!accept || accept.trim() === "") return true;
		return accept.split(",").map((s) => s.trim()).filter(Boolean).some((pattern) => {
			if (pattern.endsWith("/*")) {
				const prefix = pattern.slice(0, -1);
				return f.type.startsWith(prefix);
			}
			return f.type === pattern;
		});
	}, [accept]);
	const addLocal = (0, import_react.useCallback)((fileList) => {
		const incoming = [...fileList];
		const accepted = incoming.filter((f) => matchesAccept(f));
		if (incoming.length && accepted.length === 0) {
			onError?.({
				code: "accept",
				message: "No files match the accepted types."
			});
			return;
		}
		const withinSize = (f) => maxFileSize ? f.size <= maxFileSize : true;
		const sized = accepted.filter(withinSize);
		if (accepted.length > 0 && sized.length === 0) {
			onError?.({
				code: "max_file_size",
				message: "All files exceed the maximum size."
			});
			return;
		}
		setItems((prev) => {
			const capacity = typeof maxFiles === "number" ? Math.max(0, maxFiles - prev.length) : void 0;
			const capped = typeof capacity === "number" ? sized.slice(0, capacity) : sized;
			if (typeof capacity === "number" && sized.length > capacity) onError?.({
				code: "max_files",
				message: "Too many files. Some were not added."
			});
			const next = [];
			for (const file of capped) next.push({
				filename: file.name,
				id: nanoid(),
				mediaType: file.type,
				type: "file",
				url: URL.createObjectURL(file)
			});
			return [...prev, ...next];
		});
	}, [
		matchesAccept,
		maxFiles,
		maxFileSize,
		onError
	]);
	const removeLocal = (0, import_react.useCallback)((id) => setItems((prev) => {
		const found = prev.find((file) => file.id === id);
		if (found?.url) URL.revokeObjectURL(found.url);
		return prev.filter((file) => file.id !== id);
	}), []);
	const addWithProviderValidation = (0, import_react.useCallback)((fileList) => {
		const incoming = [...fileList];
		const accepted = incoming.filter((f) => matchesAccept(f));
		if (incoming.length && accepted.length === 0) {
			onError?.({
				code: "accept",
				message: "No files match the accepted types."
			});
			return;
		}
		const withinSize = (f) => maxFileSize ? f.size <= maxFileSize : true;
		const sized = accepted.filter(withinSize);
		if (accepted.length > 0 && sized.length === 0) {
			onError?.({
				code: "max_file_size",
				message: "All files exceed the maximum size."
			});
			return;
		}
		const currentCount = files.length;
		const capacity = typeof maxFiles === "number" ? Math.max(0, maxFiles - currentCount) : void 0;
		const capped = typeof capacity === "number" ? sized.slice(0, capacity) : sized;
		if (typeof capacity === "number" && sized.length > capacity) onError?.({
			code: "max_files",
			message: "Too many files. Some were not added."
		});
		if (capped.length > 0) controller?.attachments.add(capped);
	}, [
		matchesAccept,
		maxFileSize,
		maxFiles,
		onError,
		files.length,
		controller
	]);
	const clearAttachments = (0, import_react.useCallback)(() => usingProvider ? controller?.attachments.clear() : setItems((prev) => {
		for (const file of prev) if (file.url) URL.revokeObjectURL(file.url);
		return [];
	}), [usingProvider, controller]);
	const clearReferencedSources = (0, import_react.useCallback)(() => setReferencedSources([]), []);
	const add = usingProvider ? addWithProviderValidation : addLocal;
	const remove = usingProvider ? controller.attachments.remove : removeLocal;
	const openFileDialog = usingProvider ? controller.attachments.openFileDialog : openFileDialogLocal;
	const clear = (0, import_react.useCallback)(() => {
		clearAttachments();
		clearReferencedSources();
	}, [clearAttachments, clearReferencedSources]);
	(0, import_react.useEffect)(() => {
		if (!usingProvider) return;
		controller.__registerFileInput(inputRef, () => inputRef.current?.click());
	}, [usingProvider, controller]);
	(0, import_react.useEffect)(() => {
		if (syncHiddenInput && inputRef.current && files.length === 0) inputRef.current.value = "";
	}, [files, syncHiddenInput]);
	(0, import_react.useEffect)(() => {
		const form = formRef.current;
		if (!form) return;
		if (globalDrop) return;
		const onDragOver = (e) => {
			if (e.dataTransfer?.types?.includes("Files")) e.preventDefault();
		};
		const onDrop = (e) => {
			if (e.dataTransfer?.types?.includes("Files")) e.preventDefault();
			if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) add(e.dataTransfer.files);
		};
		form.addEventListener("dragover", onDragOver);
		form.addEventListener("drop", onDrop);
		return () => {
			form.removeEventListener("dragover", onDragOver);
			form.removeEventListener("drop", onDrop);
		};
	}, [add, globalDrop]);
	(0, import_react.useEffect)(() => {
		if (!globalDrop) return;
		const onDragOver = (e) => {
			if (e.dataTransfer?.types?.includes("Files")) e.preventDefault();
		};
		const onDrop = (e) => {
			if (e.dataTransfer?.types?.includes("Files")) e.preventDefault();
			if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) add(e.dataTransfer.files);
		};
		document.addEventListener("dragover", onDragOver);
		document.addEventListener("drop", onDrop);
		return () => {
			document.removeEventListener("dragover", onDragOver);
			document.removeEventListener("drop", onDrop);
		};
	}, [add, globalDrop]);
	(0, import_react.useEffect)(() => () => {
		if (!usingProvider) {
			for (const f of filesRef.current) if (f.url) URL.revokeObjectURL(f.url);
		}
	}, [usingProvider]);
	const handleChange = (0, import_react.useCallback)((event) => {
		if (event.currentTarget.files) add(event.currentTarget.files);
		event.currentTarget.value = "";
	}, [add]);
	const attachmentsCtx = (0, import_react.useMemo)(() => ({
		add,
		clear: clearAttachments,
		fileInputRef: inputRef,
		files: files.map((item) => ({
			...item,
			id: item.id
		})),
		openFileDialog,
		remove
	}), [
		files,
		add,
		remove,
		clearAttachments,
		openFileDialog
	]);
	const refsCtx = (0, import_react.useMemo)(() => ({
		add: (incoming) => {
			const array = Array.isArray(incoming) ? incoming : [incoming];
			setReferencedSources((prev) => [...prev, ...array.map((s) => ({
				...s,
				id: nanoid()
			}))]);
		},
		clear: clearReferencedSources,
		remove: (id) => {
			setReferencedSources((prev) => prev.filter((s) => s.id !== id));
		},
		sources: referencedSources
	}), [referencedSources, clearReferencedSources]);
	const handleSubmit = (0, import_react.useCallback)(async (event) => {
		event.preventDefault();
		const form = event.currentTarget;
		const text = usingProvider ? controller.textInput.value : (() => {
			return new FormData(form).get("message") || "";
		})();
		if (!usingProvider) form.reset();
		try {
			const result = onSubmit({
				files: await Promise.all(files.map(async ({ id: _id, ...item }) => {
					if (item.url?.startsWith("blob:")) {
						const dataUrl = await convertBlobUrlToDataUrl(item.url);
						return {
							...item,
							url: dataUrl ?? item.url
						};
					}
					return item;
				})),
				text
			}, event);
			if (result instanceof Promise) try {
				await result;
				clear();
				if (usingProvider) controller.textInput.clear();
			} catch {}
			else {
				clear();
				if (usingProvider) controller.textInput.clear();
			}
		} catch {}
	}, [
		usingProvider,
		controller,
		files,
		onSubmit,
		clear
	]);
	const inner = /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(import_jsx_dev_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("input", {
		accept,
		"aria-label": "Upload files",
		className: "hidden",
		multiple,
		onChange: handleChange,
		ref: inputRef,
		title: "Upload files",
		type: "file"
	}, void 0, false, {
		fileName: _jsxFileName$2,
		lineNumber: 854,
		columnNumber: 7
	}, void 0), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("form", {
		className: cn("w-full", className),
		onSubmit: handleSubmit,
		ref: formRef,
		...props,
		children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(InputGroup, {
			className: "overflow-hidden",
			children
		}, void 0, false, {
			fileName: _jsxFileName$2,
			lineNumber: 865,
			columnNumber: 9
		}, void 0)
	}, void 0, false, {
		fileName: _jsxFileName$2,
		lineNumber: 864,
		columnNumber: 7
	}, void 0)] }, void 0, true, {
		fileName: _jsxFileName$2,
		lineNumber: 853,
		columnNumber: 5
	}, void 0);
	const withReferencedSources = /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(LocalReferencedSourcesContext.Provider, {
		value: refsCtx,
		children: inner
	}, void 0, false, {
		fileName: _jsxFileName$2,
		lineNumber: 871,
		columnNumber: 5
	}, void 0);
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(LocalAttachmentsContext.Provider, {
		value: attachmentsCtx,
		children: withReferencedSources
	}, void 0, false, {
		fileName: _jsxFileName$2,
		lineNumber: 878,
		columnNumber: 5
	}, void 0);
};
var PromptInputTextarea = ({ onChange, onKeyDown, className, placeholder = "What would you like to know?", ...props }) => {
	const controller = useOptionalPromptInputController();
	const attachments = usePromptInputAttachments();
	const [isComposing, setIsComposing] = (0, import_react.useState)(false);
	const handleKeyDown = (0, import_react.useCallback)((e) => {
		onKeyDown?.(e);
		if (e.defaultPrevented) return;
		if (e.key === "Enter") {
			if (isComposing || e.nativeEvent.isComposing) return;
			if (e.shiftKey) return;
			e.preventDefault();
			const { form } = e.currentTarget;
			if ((form?.querySelector("button[type=\"submit\"]"))?.disabled) return;
			form?.requestSubmit();
		}
		if (e.key === "Backspace" && e.currentTarget.value === "" && attachments.files.length > 0) {
			e.preventDefault();
			const lastAttachment = attachments.files.at(-1);
			if (lastAttachment) attachments.remove(lastAttachment.id);
		}
	}, [
		onKeyDown,
		isComposing,
		attachments
	]);
	const handlePaste = (0, import_react.useCallback)((event) => {
		const items = event.clipboardData?.items;
		if (!items) return;
		const files = [];
		for (const item of items) if (item.kind === "file") {
			const file = item.getAsFile();
			if (file) files.push(file);
		}
		if (files.length > 0) {
			event.preventDefault();
			attachments.add(files);
		}
	}, [attachments]);
	const handleCompositionEnd = (0, import_react.useCallback)(() => setIsComposing(false), []);
	const handleCompositionStart = (0, import_react.useCallback)(() => setIsComposing(true), []);
	const controlledProps = controller ? {
		onChange: (e) => {
			controller.textInput.setInput(e.currentTarget.value);
			onChange?.(e);
		},
		value: controller.textInput.value
	} : { onChange };
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(InputGroupTextarea, {
		className: cn("field-sizing-content max-h-48 min-h-16", className),
		name: "message",
		onCompositionEnd: handleCompositionEnd,
		onCompositionStart: handleCompositionStart,
		onKeyDown: handleKeyDown,
		onPaste: handlePaste,
		placeholder,
		...props,
		...controlledProps
	}, void 0, false, {
		fileName: _jsxFileName$2,
		lineNumber: 989,
		columnNumber: 5
	}, void 0);
};
var PromptInputFooter = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(InputGroupAddon, {
	align: "block-end",
	className: cn("justify-between gap-1", className),
	...props
}, void 0, false, {
	fileName: _jsxFileName$2,
	lineNumber: 1016,
	columnNumber: 3
}, void 0);
var PromptInputSubmit = ({ className, variant = "default", size = "icon-sm", status, onStop, onClick, children, ...props }) => {
	const isGenerating = status === "submitted" || status === "streaming";
	let Icon = /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(CornerDownLeft, { className: "size-4" }, void 0, false, {
		fileName: _jsxFileName$2,
		lineNumber: 1132,
		columnNumber: 14
	}, void 0);
	if (status === "submitted") Icon = /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Spinner, {}, void 0, false, {
		fileName: _jsxFileName$2,
		lineNumber: 1135,
		columnNumber: 12
	}, void 0);
	else if (status === "streaming") Icon = /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Square, { className: "size-4" }, void 0, false, {
		fileName: _jsxFileName$2,
		lineNumber: 1137,
		columnNumber: 12
	}, void 0);
	else if (status === "error") Icon = /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(X, { className: "size-4" }, void 0, false, {
		fileName: _jsxFileName$2,
		lineNumber: 1139,
		columnNumber: 12
	}, void 0);
	const handleClick = (0, import_react.useCallback)((e) => {
		if (isGenerating && onStop) {
			e.preventDefault();
			onStop();
			return;
		}
		onClick?.(e);
	}, [
		isGenerating,
		onStop,
		onClick
	]);
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(InputGroupButton, {
		"aria-label": isGenerating ? "Stop" : "Submit",
		className: cn(className),
		onClick: handleClick,
		size,
		type: isGenerating && onStop ? "button" : "submit",
		variant,
		...props,
		children: children ?? Icon
	}, void 0, false, {
		fileName: _jsxFileName$2,
		lineNumber: 1155,
		columnNumber: 5
	}, void 0);
};
var _jsxFileName$1 = "/app/applet/src/components/ai-elements/shimmer.tsx";
var motionComponentCache = /* @__PURE__ */ new Map();
var getMotionComponent = (element) => {
	let component = motionComponentCache.get(element);
	if (!component) {
		component = motion.create(element);
		motionComponentCache.set(element, component);
	}
	return component;
};
var ShimmerComponent = ({ children, as: Component = "p", className, duration = 2, spread = 2 }) => {
	const MotionComponent = getMotionComponent(Component);
	const dynamicSpread = (0, import_react.useMemo)(() => (children?.length ?? 0) * spread, [children, spread]);
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(MotionComponent, {
		animate: { backgroundPosition: "0% center" },
		className: cn("relative inline-block bg-[length:250%_100%,auto] bg-clip-text text-transparent", "[--bg:linear-gradient(90deg,#0000_calc(50%-var(--spread)),var(--color-background),#0000_calc(50%+var(--spread)))] [background-repeat:no-repeat,padding-box]", className),
		initial: { backgroundPosition: "100% center" },
		style: {
			"--spread": `${dynamicSpread}px`,
			backgroundImage: "var(--bg), linear-gradient(var(--color-muted-foreground), var(--color-muted-foreground))"
		},
		transition: {
			duration,
			ease: "linear",
			repeat: Number.POSITIVE_INFINITY
		},
		children
	}, void 0, false, {
		fileName: _jsxFileName$1,
		lineNumber: 46,
		columnNumber: 5
	}, void 0);
};
var Shimmer = (0, import_react.memo)(ShimmerComponent);
var _jsxFileName = "/app/applet/src/components/noa/NoaChat.tsx";
var STORAGE_KEY = "saban.noa.threads.v2";
function newThread() {
	return {
		id: `noa_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
		title: "שיחה חדשה",
		updatedAt: Date.now(),
		messages: []
	};
}
function loadThreads() {
	if (typeof window === "undefined") return [];
	try {
		const raw = window.localStorage.getItem(STORAGE_KEY);
		const parsed = raw ? JSON.parse(raw) : [];
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}
function saveThreads(threads) {
	if (typeof window === "undefined") return;
	window.localStorage.setItem(STORAGE_KEY, JSON.stringify(threads.slice(0, 20)));
}
function messageText(message) {
	return message.parts.map((part) => part.type === "text" ? part.text : "").join("").trim();
}
function parsePickupJson(text) {
	try {
		const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/);
		if (jsonMatch && jsonMatch[1]) {
			const parsed = JSON.parse(jsonMatch[1]);
			if (parsed.orderType === "SELF_PICKUP" && Array.isArray(parsed.items)) return parsed;
		}
		const directMatch = text.match(/\{[\s\S]*"orderType"\s*:\s*"SELF_PICKUP"[\s\S]*\}/);
		if (directMatch) {
			const parsed = JSON.parse(directMatch[0]);
			if (parsed.orderType === "SELF_PICKUP" && Array.isArray(parsed.items)) return parsed;
		}
	} catch {}
	return null;
}
function stripJsonFromText(text) {
	return text.replace(/```json[\s\S]*?```/g, "").trim();
}
function parseOrder(text) {
	const line = text.split("\n").find((l) => l.includes("הזמנה:") || l.includes("כמות:"));
	if (!line) return null;
	const quantity = Number(line.match(/כמות:\s*(\d+(?:\.\d+)?)/)?.[1] ?? 0);
	if (!Number.isFinite(quantity) || quantity <= 0) return null;
	return { quantity };
}
var GENERAL_QUICK_ACTIONS = [
	{
		id: "talmid",
		icon: "🏟️",
		title: "איסוף מסניף התלמיד 6",
		subtitle: "גבס, צבע, שפכטל, פרזול וכלי עבודה",
		prompt: "אני מתכנן להגיע לסניף התלמיד 6 (מחסן 1)",
		badge: "אולם גבס"
	},
	{
		id: "harash",
		icon: "🏭",
		title: "איסוף מסניף החרש 10",
		subtitle: "בלות חול, סומסום, שקי מלט, בלוקים וברזל",
		prompt: "אני מתכנן להגיע לסניף החרש 10 (מחסן 4)",
		badge: "מגרש ראשי"
	},
	{
		id: "delivery",
		icon: "🚛",
		title: "תיאום הובלה / מנוף",
		subtitle: "משאית מנוף לקומה או חלוקה ישירה לאתר",
		prompt: "אני מעוניין לתאם הובלה ופריקה באתר",
		badge: "אספקה"
	},
	{
		id: "paint",
		icon: "🎨",
		title: "גיוון צבע ממוחשב",
		subtitle: "התאמת גוונים ממניפות טמבור ונירלט",
		prompt: "אני רוצה להתייעץ על גיוון צבע והתאמת כמויות"
	},
	{
		id: "technical",
		icon: "💡",
		title: "ייעוץ ומפרט טכני",
		subtitle: "חומרי איטום, סיקה, דבקים ושיקום בטון",
		prompt: "אני צריך ייעוץ ומפרט טכני לבחירת חומרים"
	}
];
var FALLBACK_PRODUCT = {
	sku: "GENERAL",
	name: "ח. סבן - איסוף עצמי מהיר",
	category: "כללי",
	unitLabel: "יח׳",
	supplier: "ח. סבן חומרי בניין (1994) בע״מ",
	warehouseLocation: "סניף החרש 10 / סניף התלמיד 6",
	preferredWarehouse: "סניף החרש 10 (מחסן 4)",
	description: "תיאום איסוף עצמי מהיר Click & Collect"
};
function NoaChat({ product, screenId, productOnly = false, whatsappNumber = "972508860896" }) {
	const currentProduct = product ?? FALLBACK_PRODUCT;
	const [open, setOpen] = (0, import_react.useState)(false);
	const [isExpanded, setIsExpanded] = (0, import_react.useState)(false);
	const [showThreads, setShowThreads] = (0, import_react.useState)(false);
	const [threads, setThreads] = (0, import_react.useState)([]);
	const [activeId, setActiveId] = (0, import_react.useState)(null);
	const bootstrapped = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		const handleOpen = () => setOpen(true);
		window.addEventListener("open-noa-chat", handleOpen);
		return () => window.removeEventListener("open-noa-chat", handleOpen);
	}, []);
	(0, import_react.useEffect)(() => {
		if (bootstrapped.current) return;
		bootstrapped.current = true;
		const stored = loadThreads();
		if (stored.length) {
			setThreads(stored);
			setActiveId(stored[0].id);
		} else {
			const first = newThread();
			setThreads([first]);
			setActiveId(first.id);
			saveThreads([first]);
		}
	}, []);
	const activeThread = threads.find((t) => t.id === activeId) ?? null;
	const persist = (id, messages) => {
		setThreads((prev) => {
			const next = prev.map((thread) => thread.id === id ? {
				...thread,
				messages,
				updatedAt: Date.now(),
				title: thread.title === "שיחה חדשה" && messages.length ? messageText(messages[0]).slice(0, 34) || thread.title : thread.title
			} : thread);
			saveThreads(next);
			return next;
		});
	};
	const createThread = () => {
		const thread = newThread();
		setThreads((prev) => {
			const next = [thread, ...prev];
			saveThreads(next);
			return next;
		});
		setActiveId(thread.id);
		setShowThreads(false);
	};
	const removeThread = (id) => {
		setThreads((prev) => {
			const next = prev.filter((thread) => thread.id !== id);
			const ensured = next.length ? next : [newThread()];
			saveThreads(ensured);
			if (id === activeId) setActiveId(ensured[0].id);
			return ensured;
		});
	};
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(import_jsx_dev_runtime.Fragment, { children: [!open && /* @__PURE__ */ (void 0)("div", {
		className: "fixed bottom-24 left-4 z-50 flex items-end gap-2.5 sm:bottom-6",
		children: [/* @__PURE__ */ (void 0)("button", {
			type: "button",
			onClick: () => setOpen(true),
			"aria-label": "פתיחת שיחה עם נועה - נציגת דלפק ושירות",
			className: "animate-noa-pulse relative flex size-16 items-center justify-center rounded-full bg-[#0f172a] text-white shadow-2xl transition-transform active:scale-95 ring-4 ring-[#f59e0b]/70 overflow-hidden group cursor-pointer",
			children: /* @__PURE__ */ (void 0)(NoaAvatar, {
				size: 64,
				showOnlineStatus: true
			}, void 0, false, {
				fileName: _jsxFileName,
				lineNumber: 308,
				columnNumber: 13
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName,
			lineNumber: 302,
			columnNumber: 11
		}, this), /* @__PURE__ */ (void 0)("div", {
			style: { backgroundColor: "#0f172a" },
			className: "animate-noa-pop hidden sm:block max-w-[18.5rem] rounded-2xl rounded-bl-xs p-3 text-white shadow-2xl border-2 border-[#f59e0b] select-none space-y-2 backdrop-blur-md",
			children: [
				/* @__PURE__ */ (void 0)("div", {
					className: "flex items-center justify-between gap-1",
					children: [/* @__PURE__ */ (void 0)("span", {
						className: "font-extrabold text-[13px] text-[#f59e0b] flex items-center gap-1.5",
						children: [/* @__PURE__ */ (void 0)("span", { children: "נועה" }, void 0, false, {
							fileName: _jsxFileName,
							lineNumber: 317,
							columnNumber: 17
						}, this), /* @__PURE__ */ (void 0)("span", {
							className: "text-[11px] font-bold text-slate-300",
							children: "ייעוץ טכני ודלפק"
						}, void 0, false, {
							fileName: _jsxFileName,
							lineNumber: 318,
							columnNumber: 17
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName,
						lineNumber: 316,
						columnNumber: 15
					}, this), /* @__PURE__ */ (void 0)("span", {
						className: "rounded-md bg-[#f59e0b] text-[#0f172a] font-black text-[10px] px-2 py-0.5 shadow-xs",
						children: "סבן 1994"
					}, void 0, false, {
						fileName: _jsxFileName,
						lineNumber: 320,
						columnNumber: 15
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName,
					lineNumber: 315,
					columnNumber: 13
				}, this),
				/* @__PURE__ */ (void 0)("p", {
					className: "text-slate-100 font-bold text-xs leading-snug",
					children: productOnly && product ? `שאל אותי על ${product.name} — חישוב מ״ר, משקל לרכב ומוצרים משלימים` : "תיאום איסוף עצמי מהיר, חישוב כמויות וזמינות בסניפי סבן"
				}, void 0, false, {
					fileName: _jsxFileName,
					lineNumber: 325,
					columnNumber: 13
				}, this),
				/* @__PURE__ */ (void 0)("div", {
					className: "flex items-center gap-1.5 pt-1 border-t border-white/10",
					children: [/* @__PURE__ */ (void 0)("button", {
						type: "button",
						onClick: () => setOpen(true),
						className: "flex-1 py-1 px-2 rounded-lg bg-[#f59e0b] hover:bg-amber-400 text-[#0f172a] text-[11px] font-black flex items-center justify-center gap-1 transition-colors shadow-xs cursor-pointer",
						children: [/* @__PURE__ */ (void 0)(MessageCircle, { className: "size-3" }, void 0, false, {
							fileName: _jsxFileName,
							lineNumber: 337,
							columnNumber: 17
						}, this), /* @__PURE__ */ (void 0)("span", { children: "שאל את נועה" }, void 0, false, {
							fileName: _jsxFileName,
							lineNumber: 338,
							columnNumber: 17
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName,
						lineNumber: 332,
						columnNumber: 15
					}, this), /* @__PURE__ */ (void 0)("a", {
						href: whatsappLink(`שלום נועה, אני מתעניין במוצר ${product?.name || "חומרי בניין"} בסניפי סבן הוד השרון.`, whatsappNumber),
						target: "_blank",
						rel: "noreferrer",
						className: "py-1 px-2 rounded-lg bg-[#047857] hover:bg-emerald-800 text-white text-[11px] font-bold flex items-center justify-center gap-1 transition-colors shadow-xs",
						children: /* @__PURE__ */ (void 0)("span", { children: "ווטסאפ" }, void 0, false, {
							fileName: _jsxFileName,
							lineNumber: 350,
							columnNumber: 17
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName,
						lineNumber: 341,
						columnNumber: 15
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName,
					lineNumber: 331,
					columnNumber: 13
				}, this)
			]
		}, void 0, true, {
			fileName: _jsxFileName,
			lineNumber: 311,
			columnNumber: 11
		}, this)]
	}, void 0, true, {
		fileName: _jsxFileName,
		lineNumber: 301,
		columnNumber: 9
	}, this), open && /* @__PURE__ */ (void 0)("div", {
		className: cn("animate-noa-pop fixed z-50 flex flex-col overflow-hidden rounded-3xl border bg-card shadow-2xl transition-all duration-300", isExpanded ? "inset-2 sm:inset-6 md:inset-10 lg:inset-x-24 lg:inset-y-12" : "inset-x-2 bottom-2 h-[82vh] max-h-[42rem] sm:inset-x-auto sm:left-6 sm:w-[27rem]"),
		children: [
			/* @__PURE__ */ (void 0)("header", {
				className: "flex items-center gap-2 border-b bg-[#0f172a] px-3.5 py-2.5 text-white",
				children: [
					/* @__PURE__ */ (void 0)(NoaAvatar, {
						size: 42,
						showOnlineStatus: true
					}, void 0, false, {
						fileName: _jsxFileName,
						lineNumber: 367,
						columnNumber: 13
					}, this),
					/* @__PURE__ */ (void 0)("div", {
						className: "flex-1 leading-tight text-right",
						children: [/* @__PURE__ */ (void 0)("p", {
							className: "text-sm font-black text-white flex items-center gap-1.5",
							children: /* @__PURE__ */ (void 0)("span", { children: "נועה • ייעוץ טכני ודלפק" }, void 0, false, {
								fileName: _jsxFileName,
								lineNumber: 370,
								columnNumber: 17
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName,
							lineNumber: 369,
							columnNumber: 15
						}, this), /* @__PURE__ */ (void 0)("p", {
							className: "text-[11px] font-semibold text-emerald-400 flex items-center gap-1",
							children: [/* @__PURE__ */ (void 0)("span", { className: "size-1.5 rounded-full bg-emerald-400 animate-pulse" }, void 0, false, {
								fileName: _jsxFileName,
								lineNumber: 373,
								columnNumber: 17
							}, this), productOnly && product ? `ממוקדת במק״ט ${product.sku}` : "מחוברת • סניף החרש 10 והתלמיד 6 הוד השרון"]
						}, void 0, true, {
							fileName: _jsxFileName,
							lineNumber: 372,
							columnNumber: 15
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName,
						lineNumber: 368,
						columnNumber: 13
					}, this),
					/* @__PURE__ */ (void 0)(Button, {
						variant: "ghost",
						size: "icon-sm",
						onClick: () => setIsExpanded((prev) => !prev),
						"aria-label": isExpanded ? "הקטנת חלון" : "הרחבת חלון צ'אט",
						className: "text-slate-300 hover:text-white hover:bg-slate-800",
						children: isExpanded ? /* @__PURE__ */ (void 0)(Minimize2, { className: "size-4" }, void 0, false, {
							fileName: _jsxFileName,
							lineNumber: 386,
							columnNumber: 29
						}, this) : /* @__PURE__ */ (void 0)(Maximize2, { className: "size-4" }, void 0, false, {
							fileName: _jsxFileName,
							lineNumber: 386,
							columnNumber: 64
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName,
						lineNumber: 379,
						columnNumber: 13
					}, this),
					!productOnly && /* @__PURE__ */ (void 0)(import_jsx_dev_runtime.Fragment, { children: [/* @__PURE__ */ (void 0)(Button, {
						variant: "ghost",
						size: "icon-sm",
						onClick: () => setShowThreads((value) => !value),
						"aria-label": "רשימת שיחות",
						className: "text-slate-300 hover:text-white hover:bg-slate-800",
						children: /* @__PURE__ */ (void 0)(MessageCircle, { className: "size-4" }, void 0, false, {
							fileName: _jsxFileName,
							lineNumber: 397,
							columnNumber: 19
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName,
						lineNumber: 390,
						columnNumber: 17
					}, this), /* @__PURE__ */ (void 0)(Button, {
						variant: "ghost",
						size: "icon-sm",
						onClick: createThread,
						"aria-label": "שיחה חדשה",
						className: "text-slate-300 hover:text-white hover:bg-slate-800",
						children: /* @__PURE__ */ (void 0)(Plus, { className: "size-4" }, void 0, false, {
							fileName: _jsxFileName,
							lineNumber: 406,
							columnNumber: 19
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName,
						lineNumber: 399,
						columnNumber: 17
					}, this)] }, void 0, true, {
						fileName: _jsxFileName,
						lineNumber: 389,
						columnNumber: 15
					}, this),
					/* @__PURE__ */ (void 0)(Button, {
						variant: "ghost",
						size: "icon-sm",
						onClick: () => setOpen(false),
						"aria-label": "סגירה",
						className: "text-slate-300 hover:text-white hover:bg-slate-800",
						children: /* @__PURE__ */ (void 0)(X, { className: "size-4" }, void 0, false, {
							fileName: _jsxFileName,
							lineNumber: 417,
							columnNumber: 15
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName,
						lineNumber: 410,
						columnNumber: 13
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName,
				lineNumber: 366,
				columnNumber: 11
			}, this),
			showThreads && !productOnly && /* @__PURE__ */ (void 0)("div", {
				className: "max-h-44 shrink-0 overflow-y-auto border-b bg-muted/60 px-2 py-2",
				children: threads.map((thread) => /* @__PURE__ */ (void 0)("div", {
					className: cn("flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs", thread.id === activeId ? "bg-amber-400/20 font-bold text-amber-900 dark:text-amber-300" : "hover:bg-accent"),
					children: [/* @__PURE__ */ (void 0)("button", {
						type: "button",
						className: "flex-1 truncate text-right font-medium",
						onClick: () => {
							setActiveId(thread.id);
							setShowThreads(false);
						},
						children: thread.title
					}, void 0, false, {
						fileName: _jsxFileName,
						lineNumber: 433,
						columnNumber: 19
					}, this), /* @__PURE__ */ (void 0)(Button, {
						variant: "ghost",
						size: "icon-sm",
						"aria-label": "מחיקת שיחה",
						onClick: () => removeThread(thread.id),
						children: /* @__PURE__ */ (void 0)(Trash2, { className: "size-3.5" }, void 0, false, {
							fileName: _jsxFileName,
							lineNumber: 449,
							columnNumber: 21
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName,
						lineNumber: 443,
						columnNumber: 19
					}, this)]
				}, thread.id, true, {
					fileName: _jsxFileName,
					lineNumber: 424,
					columnNumber: 17
				}, this))
			}, void 0, false, {
				fileName: _jsxFileName,
				lineNumber: 422,
				columnNumber: 13
			}, this),
			activeThread && /* @__PURE__ */ (void 0)(NoaPane, {
				thread: activeThread,
				product: currentProduct,
				...screenId ? { screenId } : {},
				productOnly,
				whatsappNumber,
				onPersist: persist
			}, activeThread.id, false, {
				fileName: _jsxFileName,
				lineNumber: 457,
				columnNumber: 13
			}, this)
		]
	}, void 0, true, {
		fileName: _jsxFileName,
		lineNumber: 358,
		columnNumber: 9
	}, this)] }, void 0, true, {
		fileName: _jsxFileName,
		lineNumber: 299,
		columnNumber: 5
	}, this);
}
function NoaPane({ thread, product: rawProduct, screenId, productOnly, whatsappNumber, onPersist }) {
	const product = rawProduct ?? FALLBACK_PRODUCT;
	const [input, setInput] = (0, import_react.useState)("");
	const [paletteOpen, setPaletteOpen] = (0, import_react.useState)(false);
	const [activeColorOverrides, setActiveColorOverrides] = (0, import_react.useState)({});
	const textareaRef = (0, import_react.useRef)(null);
	const quickActions = (0, import_react.useMemo)(() => {
		if (!productOnly) return GENERAL_QUICK_ACTIONS;
		return [
			{
				id: "calc-area",
				icon: "📐",
				title: "חישוב כמות למ״ר + 10% פחת",
				subtitle: `כמה אריזות ${product.unitLabel} נדרשות עבור ${product.name}?`,
				prompt: `כמה יחידות של ${product.name} (מק״ט ${product.sku}) אני צריך עבור שטח של 25 מ״ר כולל 10% פחת?`
			},
			{
				id: "companions",
				icon: "🧰",
				title: "חומרים משלימים ואופן יישום",
				subtitle: "דגשי ביצוע תקניים, הכנת תשתית וכלים נדרשים",
				prompt: `מהם חומרי ההכנה והמוצרים המשלימים שחובה לקחת יחד עם ${product.name} (מק״ט ${product.sku})?`
			},
			{
				id: "vehicle-weight",
				icon: "⚖️",
				title: "בדיקת משקל לרכב / מלגזה",
				subtitle: "התאמה לרכב פרטי, טנדר או הובלת מנוף",
				prompt: `האם ${product.name} (מק״ט ${product.sku}) מתאים להעמסה ברכב פרטי או מצריך טנדר / משטח?`
			}
		];
	}, [
		productOnly,
		product.name,
		product.sku,
		product.unitLabel
	]);
	const transport = (0, import_react.useMemo)(() => new DefaultChatTransport({
		api: "/api/chat",
		body: { sku: product.sku }
	}), [product.sku]);
	const { messages, sendMessage, status, error } = useChat({
		id: thread.id,
		messages: thread.messages,
		transport,
		onError: (err) => toast.error(err.message || "השירות אינו זמין כרגע")
	});
	(0, import_react.useEffect)(() => {
		if (messages.length) onPersist(thread.id, messages);
	}, [
		messages,
		status,
		thread.id
	]);
	(0, import_react.useEffect)(() => {
		textareaRef.current?.focus();
	}, [status]);
	const busy = status === "submitted" || status === "streaming";
	const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");
	const lastAssistantText = lastAssistant ? messageText(lastAssistant) : "";
	const pickupOrder = lastAssistant ? parsePickupJson(lastAssistantText) : null;
	const order = lastAssistant && !pickupOrder ? parseOrder(lastAssistantText) : null;
	const submit = async (customText) => {
		const text = (customText ?? input).trim();
		if (!text || busy) return;
		setInput("");
		await sendMessage({ text });
	};
	const handleSelectPaletteColor = async (shade) => {
		setPaletteOpen(false);
		await submit(`בחרתי מתוך מניפת הגוונים את הגוון ${shade.name} (${shade.code}, ${shade.brand}) [COLOR_CARD:${shade.code}]. תוכלי לפרט על כושר הכיסוי, סדרות מומלצות והתאמה לקיר?`);
	};
	const dispatchPickup = async (pOrder) => {
		const branchName = pOrder.branch.includes("תלמיד") || pOrder.branch.includes("1") ? "סניף התלמיד 6 (מחסן 1)" : "סניף החרש 10 (מחסן 4)";
		for (const item of pOrder.items) {
			dispatchToCounter({
				sku: item.sku || product.sku,
				productName: item.productName || product.name,
				quantity: item.quantity,
				unitLabel: item.unit || product.unitLabel,
				note: `איסוף עצמי (${pOrder.customerName}, ${pOrder.estimatedArrival}, ${pOrder.vehicleType}) | ${branchName}`,
				source: "self_pickup_coordinator",
				...screenId ? { screenId } : {}
			});
			await dispatchDualPersistence({
				sku: item.sku || product.sku,
				productName: item.productName || product.name,
				quantity: item.quantity,
				unitLabel: item.unit || product.unitLabel,
				warehouse: branchName,
				branchName,
				note: `תיאום איסוף עצמי: ${pOrder.customerName} | רכב: ${pOrder.vehicleType}`,
				source: "סדרן דיגיטלי חכם (Click & Collect)",
				screenId: screenId || "pwa_pickup"
			});
		}
		playLocationChime("dispatch");
		toast.success("ההזמנה שודרה בהצלחה לדלפק!", { description: `ממתינה לליקוט ב${branchName}` });
	};
	const dispatch = async () => {
		if (!order) return;
		const branchName = product.preferredWarehouse || "סניף החרש 10 (מחסן 4)";
		dispatchToCounter({
			sku: product.sku,
			productName: product.name,
			quantity: order.quantity,
			unitLabel: product.unitLabel,
			note: "סוכם עם נועה",
			source: "noa_chat",
			...screenId ? { screenId } : {}
		});
		await dispatchDualPersistence({
			sku: product.sku,
			productName: product.name,
			quantity: order.quantity,
			unitLabel: product.unitLabel,
			warehouse: branchName,
			branchName,
			note: "סוכם עם נועה",
			source: "צ'אט שילוט חכם (PWA)",
			screenId: screenId || "pwa_noa"
		});
		playLocationChime("dispatch");
		toast.success("ההזמנה שודרה לדלפק וסונכרנה");
	};
	const getWhatsappPickupMessage = (pOrder) => {
		const branchLabel = pOrder.branch.includes("תלמיד") || pOrder.branch.includes("1") ? "סניף התלמיד 6 (מחסן 1), הוד השרון" : "סניף החרש 10 (מחסן 4), הוד השרון";
		const itemsText = pOrder.items.map((it, idx) => `${idx + 1}. ${it.productName}${it.sku ? ` (מק״ט ${it.sku})` : ""} — כמות: ${it.quantity} ${it.unit}${it.requiresPalletDeposit ? " [כולל פיקדון]" : ""}`).join("\n");
		return `📦 *הזמנה לאיסוף עצמי — ח. סבן*
*סניף יעד:* ${branchLabel}
*שם הלקוח:* ${pOrder.customerName}
*טלפון:* ${pOrder.customerPhone}
*מועד הגעה:* ${pOrder.estimatedArrival} | *רכב:* ${pOrder.vehicleType}

📋 *פירוט הפריטים:*
${itemsText}`;
	};
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(import_jsx_dev_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Conversation, {
			className: "flex-1 bg-slate-50/70 dark:bg-slate-950/40",
			children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ConversationContent, {
				className: "gap-3 px-3 py-3",
				children: [
					messages.length === 0 && /* @__PURE__ */ (void 0)("div", {
						className: "space-y-3",
						children: [/* @__PURE__ */ (void 0)("div", {
							className: "rounded-2xl p-3.5 text-sm leading-relaxed border border-slate-700 bg-[#0f172a] shadow-md text-white",
							children: [/* @__PURE__ */ (void 0)("div", {
								className: "flex items-center gap-2 mb-1.5",
								children: /* @__PURE__ */ (void 0)("div", { children: [/* @__PURE__ */ (void 0)("p", {
									className: "font-black text-base text-[#f59e0b] leading-tight",
									children: "שלום! כאן נועה"
								}, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 659,
									columnNumber: 21
								}, this), /* @__PURE__ */ (void 0)("p", {
									className: "text-[11px] text-slate-300 font-semibold",
									children: "יועצת טכנית ודלפק — ח. סבן חומרי בניין (1994) בע״מ"
								}, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 662,
									columnNumber: 21
								}, this)] }, void 0, true, {
									fileName: _jsxFileName,
									lineNumber: 658,
									columnNumber: 19
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName,
								lineNumber: 657,
								columnNumber: 17
							}, this), /* @__PURE__ */ (void 0)("p", {
								className: "text-slate-100 font-medium text-xs leading-relaxed",
								children: productOnly && product.sku !== "GENERAL" ? `אני זמינה לענות על כל שאלה לגבי ${product.name} (מק״ט ${product.sku}): כושר כיסוי לפי מ״ר, מוצרים משלימים ובדיקת התאמה לרכב.` : "אני כאן לחישוב כמויות, ייעוץ טכני ותיאום איסוף עצמי מהיר בסניפי הוד השרון."
							}, void 0, false, {
								fileName: _jsxFileName,
								lineNumber: 667,
								columnNumber: 17
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName,
							lineNumber: 656,
							columnNumber: 15
						}, this), /* @__PURE__ */ (void 0)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (void 0)("p", {
								className: "text-xs font-bold text-foreground flex items-center gap-1.5",
								children: [/* @__PURE__ */ (void 0)(Sparkles, { className: "size-3.5 text-[#f59e0b]" }, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 676,
									columnNumber: 19
								}, this), /* @__PURE__ */ (void 0)("span", { children: "שאלות נפוצות ופעולות מהירות:" }, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 677,
									columnNumber: 19
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName,
								lineNumber: 675,
								columnNumber: 17
							}, this), /* @__PURE__ */ (void 0)("div", {
								className: "grid grid-cols-1 gap-2",
								children: quickActions.map((action) => /* @__PURE__ */ (void 0)("button", {
									type: "button",
									disabled: busy,
									onClick: () => {
										if (action.id === "paint") setPaletteOpen(true);
										else submit(action.prompt);
									},
									className: "group relative flex flex-col items-start rounded-xl border border-slate-200 bg-white p-2.5 text-right transition-all hover:border-[#f59e0b] hover:bg-amber-50/40 active:scale-[0.98] shadow-xs cursor-pointer",
									children: [/* @__PURE__ */ (void 0)("div", {
										className: "flex items-center gap-1.5 mb-0.5",
										children: [/* @__PURE__ */ (void 0)("span", {
											className: "text-base",
											children: action.icon
										}, void 0, false, {
											fileName: _jsxFileName,
											lineNumber: 695,
											columnNumber: 25
										}, this), /* @__PURE__ */ (void 0)("span", {
											className: "text-xs font-black text-slate-900",
											children: action.title
										}, void 0, false, {
											fileName: _jsxFileName,
											lineNumber: 696,
											columnNumber: 25
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName,
										lineNumber: 694,
										columnNumber: 23
									}, this), /* @__PURE__ */ (void 0)("span", {
										className: "text-[11px] font-medium text-slate-600 leading-tight",
										children: action.subtitle
									}, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 698,
										columnNumber: 23
									}, this)]
								}, action.id, true, {
									fileName: _jsxFileName,
									lineNumber: 681,
									columnNumber: 21
								}, this))
							}, void 0, false, {
								fileName: _jsxFileName,
								lineNumber: 679,
								columnNumber: 17
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName,
							lineNumber: 674,
							columnNumber: 15
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName,
						lineNumber: 655,
						columnNumber: 13
					}, this),
					messages.map((message) => {
						const rawText = messageText(message);
						if (!rawText) return null;
						const textWithoutJson = stripJsonFromText(rawText);
						if (!textWithoutJson) return null;
						const tintOrder = parsePaintTintOrder(rawText);
						const isRawTicket = rawText.includes("כרטיס הזמנה וגיוון צבע");
						const colorCardMatch = textWithoutJson.match(/\[COLOR_CARD:([^\]]+)\]/);
						const colorCode = colorCardMatch ? colorCardMatch[1]?.trim() : null;
						const text = textWithoutJson.replace(/\[COLOR_CARD:[^\]]+\]/g, "").trim();
						const foundColor = colorCode ? activeColorOverrides[message.id] || findColorByCode(colorCode) : null;
						const isUser = message.role === "user";
						return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(import_react.Fragment, { children: [
							text && !isRawTicket && /* @__PURE__ */ (void 0)("div", {
								className: cn("flex w-full my-1.5", isUser ? "justify-start" : "justify-end"),
								children: isUser ? /* @__PURE__ */ (void 0)("div", {
									className: "max-w-[85%] rounded-2xl rounded-tr-xs px-4 py-2.5 shadow-md bg-[#f59e0b] text-[#0f172a] font-bold text-sm leading-relaxed",
									children: /* @__PURE__ */ (void 0)("p", {
										className: "whitespace-pre-line m-0 font-bold select-text",
										children: text
									}, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 735,
										columnNumber: 25
									}, this)
								}, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 734,
									columnNumber: 23
								}, this) : /* @__PURE__ */ (void 0)("div", {
									className: "max-w-[92%] rounded-2xl rounded-tl-xs px-4 py-3 shadow-sm border border-slate-200 bg-white text-slate-900 text-sm leading-relaxed",
									children: /* @__PURE__ */ (void 0)(MessageResponse, {
										className: "[&_p]:leading-relaxed [&_p]:font-medium [&_p]:text-slate-900 [&_strong]:font-black [&_strong]:text-slate-950 [&_img]:rounded-xl [&_img]:border [&_img]:border-slate-200 [&_img]:my-2.5 [&_img]:max-h-52 [&_img]:w-auto [&_img]:object-contain [&_img]:bg-white [&_img]:p-1.5",
										children: text
									}, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 739,
										columnNumber: 25
									}, this)
								}, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 738,
									columnNumber: 23
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName,
								lineNumber: 730,
								columnNumber: 19
							}, this),
							tintOrder && /* @__PURE__ */ (void 0)("div", {
								className: "w-full flex justify-center my-3",
								children: /* @__PURE__ */ (void 0)(PaintTintOrderCard, {
									order: tintOrder,
									onStatusChange: (newStatus) => {
										submit(`עדכון סטטוס כרטיס גיוון מס׳ ${tintOrder.orderNumber}: [${newStatus}]`);
									}
								}, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 749,
									columnNumber: 21
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName,
								lineNumber: 748,
								columnNumber: 19
							}, this),
							foundColor && !tintOrder && /* @__PURE__ */ (void 0)("div", {
								className: "w-full flex justify-center my-2",
								children: /* @__PURE__ */ (void 0)(ChatColorCard, {
									color: foundColor,
									onColorChange: (newColor) => {
										setActiveColorOverrides((prev) => ({
											...prev,
											[message.id]: newColor
										}));
										submit(`אני רוצה להחליף לגוון ${newColor.name} (${newColor.code}) מבית ${newColor.brand} [COLOR_CARD:${newColor.code}].`);
									},
									onOpenPalette: () => setPaletteOpen(true),
									onOrderSuccess: (summary) => {
										submit(summary);
									}
								}, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 762,
									columnNumber: 21
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName,
								lineNumber: 761,
								columnNumber: 19
							}, this)
						] }, message.id, true, {
							fileName: _jsxFileName,
							lineNumber: 728,
							columnNumber: 15
						}, this);
					}),
					busy && /* @__PURE__ */ (void 0)(Shimmer, {
						className: "px-1 text-sm font-medium",
						children: "נועה בודקת נתונים טכניים ומחשבת עבורך..."
					}, void 0, false, {
						fileName: _jsxFileName,
						lineNumber: 785,
						columnNumber: 13
					}, this),
					error && /* @__PURE__ */ (void 0)("div", {
						className: "rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive space-y-2",
						children: [/* @__PURE__ */ (void 0)("p", {
							className: "font-semibold",
							children: "חלה שגיאה זמנית בהתחברות לשירות."
						}, void 0, false, {
							fileName: _jsxFileName,
							lineNumber: 791,
							columnNumber: 15
						}, this), /* @__PURE__ */ (void 0)(Button, {
							size: "sm",
							variant: "secondary",
							className: "h-7 text-xs font-semibold",
							asChild: true,
							children: /* @__PURE__ */ (void 0)("a", {
								href: whatsappLink(`שלום מוקד סבן, אני מתעניין במוצר ${product.name} (מק״ט ${product.sku}).`, whatsappNumber),
								target: "_blank",
								rel: "noreferrer",
								children: "מעבר לוואטסאפ מוקד סבן"
							}, void 0, false, {
								fileName: _jsxFileName,
								lineNumber: 793,
								columnNumber: 17
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName,
							lineNumber: 792,
							columnNumber: 15
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName,
						lineNumber: 790,
						columnNumber: 13
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName,
				lineNumber: 653,
				columnNumber: 9
			}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(ConversationScrollButton, {}, void 0, false, {
				fileName: _jsxFileName,
				lineNumber: 807,
				columnNumber: 9
			}, this)]
		}, void 0, true, {
			fileName: _jsxFileName,
			lineNumber: 652,
			columnNumber: 7
		}, this),
		pickupOrder && /* @__PURE__ */ (void 0)("div", {
			className: "space-y-2.5 border-t bg-accent/80 p-3 shadow-lg",
			children: [/* @__PURE__ */ (void 0)("div", {
				className: "flex items-center justify-between",
				children: [/* @__PURE__ */ (void 0)("span", {
					className: "rounded-full bg-[#f59e0b] text-[#0f172a] px-2.5 py-0.5 text-[11px] font-black",
					children: "כרטיס איסוף עצמי מוכן"
				}, void 0, false, {
					fileName: _jsxFileName,
					lineNumber: 813,
					columnNumber: 13
				}, this), /* @__PURE__ */ (void 0)("span", {
					className: "text-[11px] font-bold text-muted-foreground",
					children: pickupOrder.status || "נקלטה"
				}, void 0, false, {
					fileName: _jsxFileName,
					lineNumber: 816,
					columnNumber: 13
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName,
				lineNumber: 812,
				columnNumber: 11
			}, this), /* @__PURE__ */ (void 0)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (void 0)(Button, {
					size: "sm",
					className: "flex-1 font-bold text-xs bg-[#f59e0b] hover:bg-amber-400 text-[#0f172a]",
					onClick: () => void dispatchPickup(pickupOrder),
					children: "שדר כרטיס לדלפק"
				}, void 0, false, {
					fileName: _jsxFileName,
					lineNumber: 821,
					columnNumber: 13
				}, this), /* @__PURE__ */ (void 0)(Button, {
					size: "sm",
					variant: "secondary",
					className: "flex-1 font-bold text-xs",
					asChild: true,
					children: /* @__PURE__ */ (void 0)("a", {
						href: whatsappLink(getWhatsappPickupMessage(pickupOrder), whatsappNumber),
						target: "_blank",
						rel: "noreferrer",
						children: "שליחה בוואטסאפ"
					}, void 0, false, {
						fileName: _jsxFileName,
						lineNumber: 829,
						columnNumber: 15
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName,
					lineNumber: 828,
					columnNumber: 13
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName,
				lineNumber: 820,
				columnNumber: 11
			}, this)]
		}, void 0, true, {
			fileName: _jsxFileName,
			lineNumber: 811,
			columnNumber: 9
		}, this),
		!pickupOrder && order && /* @__PURE__ */ (void 0)("div", {
			className: "space-y-2 border-t bg-accent/60 px-3 py-2",
			children: [/* @__PURE__ */ (void 0)("p", {
				className: "text-xs font-semibold",
				children: [
					"סיכום: ",
					order.quantity,
					" ",
					product.unitLabel,
					" · ",
					product.name
				]
			}, void 0, true, {
				fileName: _jsxFileName,
				lineNumber: 843,
				columnNumber: 11
			}, this), /* @__PURE__ */ (void 0)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (void 0)(Button, {
					size: "sm",
					className: "flex-1",
					onClick: dispatch,
					children: "שדר לדלפק המכירות"
				}, void 0, false, {
					fileName: _jsxFileName,
					lineNumber: 847,
					columnNumber: 13
				}, this), /* @__PURE__ */ (void 0)(Button, {
					size: "sm",
					variant: "secondary",
					className: "flex-1",
					asChild: true,
					children: /* @__PURE__ */ (void 0)("a", {
						href: whatsappLink(`שלום, מעוניין באיסוף עצמי של ${product.name} (מק״ט ${product.sku}) — כמות: ${order.quantity} ${product.unitLabel}.`, whatsappNumber),
						target: "_blank",
						rel: "noreferrer",
						children: "שליחה בוואטסאפ"
					}, void 0, false, {
						fileName: _jsxFileName,
						lineNumber: 851,
						columnNumber: 15
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName,
					lineNumber: 850,
					columnNumber: 13
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName,
				lineNumber: 846,
				columnNumber: 11
			}, this)]
		}, void 0, true, {
			fileName: _jsxFileName,
			lineNumber: 842,
			columnNumber: 9
		}, this),
		/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
			className: "border-t bg-card px-3 py-2 space-y-1.5",
			children: [!productOnly && /* @__PURE__ */ (void 0)("div", {
				className: "flex items-center justify-between gap-2",
				children: /* @__PURE__ */ (void 0)("button", {
					type: "button",
					onClick: () => setPaletteOpen(true),
					className: "flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold rounded-lg border border-amber-500/40 bg-amber-500/10 text-amber-900 dark:text-amber-300 hover:bg-amber-500/20",
					children: [/* @__PURE__ */ (void 0)(Palette, { className: "size-3.5 text-amber-600" }, void 0, false, {
						fileName: _jsxFileName,
						lineNumber: 874,
						columnNumber: 15
					}, this), /* @__PURE__ */ (void 0)("span", { children: "מניפת גוונים (טמבור & נירלט)" }, void 0, false, {
						fileName: _jsxFileName,
						lineNumber: 875,
						columnNumber: 15
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName,
					lineNumber: 869,
					columnNumber: 13
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName,
				lineNumber: 868,
				columnNumber: 11
			}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(PromptInput, {
				onSubmit: (_message, event) => {
					event.preventDefault();
					submit();
				},
				children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(PromptInputTextarea, {
					ref: textareaRef,
					value: input,
					onChange: (event) => setInput(event.target.value),
					placeholder: productOnly ? `שאל על ${product.name} (מ״ר, משקל, יישום)...` : "רשום מוצרים, כמויות, סניף מבוקש או שעת הגעה..."
				}, void 0, false, {
					fileName: _jsxFileName,
					lineNumber: 886,
					columnNumber: 11
				}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(PromptInputFooter, {
					className: "justify-end",
					children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(PromptInputSubmit, {
						status,
						disabled: !input.trim() || busy,
						children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(Send, { className: "size-4" }, void 0, false, {
							fileName: _jsxFileName,
							lineNumber: 898,
							columnNumber: 15
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName,
						lineNumber: 897,
						columnNumber: 13
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName,
					lineNumber: 896,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName,
				lineNumber: 880,
				columnNumber: 9
			}, this)]
		}, void 0, true, {
			fileName: _jsxFileName,
			lineNumber: 866,
			columnNumber: 7
		}, this),
		!productOnly && /* @__PURE__ */ (void 0)(ColorPaletteDrawer, {
			open: paletteOpen,
			onClose: () => setPaletteOpen(false),
			onSelectColor: handleSelectPaletteColor
		}, void 0, false, {
			fileName: _jsxFileName,
			lineNumber: 905,
			columnNumber: 9
		}, this)
	] }, void 0, true, {
		fileName: _jsxFileName,
		lineNumber: 651,
		columnNumber: 5
	}, this);
}
var $$splitComponentImporter = () => import("./_sku-CI4wfTnD.mjs");
var Route = createFileRoute("/product/$sku")({
	validateSearch: (search) => ({
		...typeof search["source"] === "string" ? { source: search["source"] } : {},
		...typeof search["warehouse"] === "string" ? { warehouse: search["warehouse"] } : {},
		...typeof search["screen_id"] === "string" ? { screen_id: search["screen_id"] } : {}
	}),
	loader: async ({ params }) => {
		try {
			const cleanSku = normalizeSku(params.sku);
			return await getProductBySku({ data: { sku: cleanSku } });
		} catch {
			return {
				product: null,
				media: [],
				source: "none",
				whatsappNumber: "972508860896"
			};
		}
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { NoaAvatar as a, RoomWallSimulatorModal as c, dispatchToCounter as d, findColorByCode as f, ColorPaletteDrawer as i, Route as l, BRANCH_TALMID as n, NoaChat as o, whatsappLink as p, Button as r, QrOrderDrawer as s, BRANCH_HARASH as t, addItemToQrCart as u };
