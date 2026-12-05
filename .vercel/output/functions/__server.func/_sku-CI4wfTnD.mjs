import { o as __toESM } from "./_runtime.mjs";
import { v as useNavigate } from "./_libs/@tanstack/react-router+[...].mjs";
import { a as normalizeSku } from "./_ssr/sku-40cqd6ri.mjs";
import { n as getProductBySku } from "./_ssr/lobby.functions-n0O-rwni.mjs";
import { c as require_react } from "./_libs/@ai-sdk/react+[...].mjs";
import { F as Plus, H as Package, K as Minus, N as QrCode, O as Search, S as ShieldCheck, St as Car, T as Share2, X as MapPin, _t as ChevronUp, bt as ChevronDown, d as TriangleAlert, et as Layers, ht as CircleCheck, k as Scale, mt as CirclePlay, ot as ExternalLink, wt as Calculator } from "./_libs/lucide-react.mjs";
import { t as require_jsx_dev_runtime } from "./_libs/react.mjs";
import { t as toast } from "./_libs/sonner.mjs";
import { l as Route, o as NoaChat, s as QrOrderDrawer, u as addItemToQrCart } from "./_sku-DGGZpsqb.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_sku-CI4wfTnD.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_dev_runtime = require_jsx_dev_runtime();
var STANDARD_WASTE_FACTOR = 1.1;
var TECHNICAL_RULES_BY_SKU = {
	"10701": {
		sku: "10701",
		name: "סיקה טופ 107 (ערכה 25 ק״ג)",
		coveragePerUnitM2: 12.5,
		criticalNotes: [
			"כיסוי 12.5 מ״ר לערכה (25 ק״ג) בשתי שכבות צולבות",
			"חובת ביצוע רולקות בטון 5 ס״מ בחיבורי רצפה-קיר לפני מריחת החומר",
			"יש להרטיב את התשתית עד לרוויה לפני יישום השכבה הראשונה"
		],
		mandatoryCompanions: [{
			name: "סיקה לטקס SBR",
			sku: "10702",
			reason: "חובה לשיפור אדהזיה וביצוע רולקות תקניות"
		}, {
			name: "רשת אינטרגלס משוריינת",
			reason: "שריון שכבת האיטום במפגשי רצפה-קיר וסביב צנרת"
		}]
	},
	"19255": {
		sku: "19255",
		name: "דבק קרמיקה סרם 255 (25 ק״ג)",
		coveragePerUnitM2: 3.9,
		criticalNotes: [
			"שק 25 ק״ג מכסה כ-3.9 מ״ר בעובי ממוצע עם מאלג׳ שיניים 8-10 מ״מ",
			"זמן פתוח ליישום: כ-25 דקות. אין למרוח שטח גדול מראש",
			"תקן C2TE מתאים לגרניט פורצלן וריצוף חוץ/פנים"
		],
		mandatoryCompanions: [{
			name: "ספייסרים לפוגות 2-3 מ״מ",
			reason: "חובה לפוגה תקנית למניעת לחצים והתרוממות אריחים"
		}, {
			name: "רובה צמנטית גמישה",
			reason: "איטום ומילוי המישקים לאחר ייבוש הדבק"
		}]
	},
	"15181": {
		sku: "15181",
		name: "טיט לריצוף 181 (שק 25 ק״ג)",
		coveragePerUnitM2: 5,
		criticalNotes: ["כיסוי כ-5 מ״ר לשק בעובי מצע 5 מ״מ", "מתאים לריצוף אריחים על מצע סומסום מהודק או בטון"],
		mandatoryCompanions: [{
			name: "ספייסרים תקניים",
			reason: "פוגות תקניות לפי תקן ישראלי 1555"
		}, {
			name: "רובה גמישה",
			reason: "מילוי פוגות עמיד במים"
		}]
	},
	"14075": {
		sku: "14075",
		name: "טיח גבס MP75 (שק 25 ק״ג)",
		coveragePerUnitM2: 2.5,
		criticalNotes: ["כיסוי כ-2.5 מ״ר לשק בעובי 10 מ״מ", "חובת מריחת פריימר בטונקונטקט על גבי קירות ותקרות בטון חלק לפני הטיח"],
		mandatoryCompanions: [{
			name: "פריימר בטונקונטקט",
			reason: "חובה ליצירת גישור ואחיזה מכנית לבטון יצוק"
		}, {
			name: "פינות טיח מוגנות",
			reason: "יישור וחיזוק פינות קירות ופתחים"
		}]
	},
	"111260": {
		sku: "111260",
		name: "לוח גבס לבן 1.20×2.60 מ׳ (3.12 מ״ר)",
		coveragePerUnitM2: 3.12,
		criticalNotes: [
			"שטח לוח = 3.12 מ״ר (1.20 מ׳ × 2.60 מ׳)",
			"התקנה על גבי ניצבים ומסלולים במרווח מרבי של 60 ס״מ",
			"הברגה כל 20-25 ס״מ עם ברגי גבס שחורים 25 מ״מ"
		],
		mandatoryCompanions: [
			{
				name: "ברגי גבס 25 מ״מ שחורים",
				sku: "76206",
				reason: "חיבור תקני של הלוחות לקונסטרוקציה"
			},
			{
				name: "ניצבים ומסלולים 50/300",
				sku: "9650300",
				reason: "קונסטרוקציית שלד פח מגולוון למחיצות ותקרות"
			},
			{
				name: "שפכטל אמריקאי",
				sku: "35010",
				reason: "שפכטל גמר ומרק לחיבורי לוחות וראשי ברגים"
			}
		]
	},
	"112260": {
		sku: "112260",
		name: "לוח גבס ירוק עמיד לחות 1.20×2.60 מ׳ (3.12 מ״ר)",
		coveragePerUnitM2: 3.12,
		criticalNotes: [
			"שטח לוח = 3.12 מ״ר (1.20 מ׳ × 2.60 מ׳)",
			"מיועד לחדרים רטובים — חדרי רחצה, מטבחים ומרפסות מקורות",
			"חובת איטום מלא בסיקה טופ 107 לפני הדבקת קרמיקה על הלוח"
		],
		mandatoryCompanions: [
			{
				name: "ברגי גבס 25 מ״מ שחורים",
				sku: "76206",
				reason: "חיבור תקני לקונסטרוקציה"
			},
			{
				name: "סרט שריון פיברגלס",
				reason: "מניעת סדקים בחיבורי לוחות באזורי לחות"
			},
			{
				name: "סיקה טופ 107",
				sku: "10701",
				reason: "חובת איטום הלוח הירוק בחדרים רטובים"
			}
		]
	}
};
var TECHNICAL_RULES = Object.assign({
	STANDARD_WASTE_FACTOR,
	CERAM_255_COVERAGE_M2: 3.9,
	SIKA_107_COVERAGE_M2: 12.5,
	MAX_PRIVATE_VEHICLE_KG: 300,
	MAX_VAN_VEHICLE_KG: 700,
	PALLET_CAPACITY_CEMENT: 40,
	PALLET_CAPACITY_PLASTER: 20
}, TECHNICAL_RULES_BY_SKU);
function estimateUnitWeightKg(sku, unitWeightOrProduct, productName) {
	if (typeof unitWeightOrProduct === "number" && Number.isFinite(unitWeightOrProduct)) return unitWeightOrProduct;
	if (typeof unitWeightOrProduct === "object" && unitWeightOrProduct !== null) {
		if (unitWeightOrProduct.unitWeightKg) return unitWeightOrProduct.unitWeightKg;
	}
	if (typeof unitWeightOrProduct === "string") {
		const parsed = Number(unitWeightOrProduct.replace(/[^\d.-]/g, ""));
		if (Number.isFinite(parsed) && parsed > 0) return parsed;
	}
	if (productName) {
		if (productName.includes("בלה") || productName.includes("שק גדול")) return 800;
		if (productName.includes("לוח גבס")) return 27;
	}
	if (!sku) return 25;
	const s = sku.toString().trim();
	if (s === "11501" || s === "11511" || s === "11540" || s === "11551" || s === "11570") return 800;
	if (s === "111260" || s === "112260") return 27;
	if (s === "10002" || s === "10009" || s === "10011" || s === "19255" || s === "10701") return 25;
	if (s === "35010") return 28;
	if (s === "10702") return 5;
	if (s === "9650300" || s === "8650300") return 2.2;
	if (s === "76206") return 1.5;
	return 25;
}
function getCoverageRateM2(product) {
	const rule = TECHNICAL_RULES_BY_SKU[product.sku.trim()];
	if (rule?.coveragePerUnitM2 && rule.coveragePerUnitM2 > 0) return rule.coveragePerUnitM2;
	if (product.coveragePerUnitM2 && product.coveragePerUnitM2 > 1) return product.coveragePerUnitM2;
	const match = `${product.techSpec || ""} ${product.coverageNote || ""}`.match(/(\d+(?:\.\d+)?)\s*מ[״"]?ר/);
	if (match && match[1]) {
		const val = Number(match[1]);
		if (Number.isFinite(val) && val > 0 && val <= 100) return val;
	}
	return 3.5;
}
function checkWeightFeasibility(weightKg, vehicleType = "פרטי", isPalletOrder = false) {
	const v = vehicleType.toLowerCase();
	let maxWeight = TECHNICAL_RULES.MAX_PRIVATE_VEHICLE_KG;
	let recommended = "רכב פרטי / מסחרי קל";
	if (v.includes("טנדר") || v.includes("מסחרית") || v.includes("van") || v.includes("pickup")) {
		maxWeight = TECHNICAL_RULES.MAX_VAN_VEHICLE_KG;
		recommended = "טנדר / מסחרית גדולה";
	} else if (v.includes("משאית") || v.includes("עגלה") || v.includes("נגרר") || v.includes("truck")) {
		maxWeight = 5e3;
		recommended = "משאית / עגלה נגררת (פריקה במלגזה)";
	}
	const approvedCategory = weightKg > 700 || isPalletOrder ? "truck_trailer" : weightKg > 300 ? "pickup_van" : "passenger";
	const categoryLabel = approvedCategory === "truck_trailer" ? "העמסה במלגזה / משאית" : approvedCategory === "pickup_van" ? "טנדר / מסחרית" : "רכב פרטי / מסחרי קל";
	const recommendedVehicleText = approvedCategory === "truck_trailer" ? "משקל כבד או משטח מלא (>700 ק״ג): מחייב העמסה במלגזה ברכב פתוח, נגרר או משאית." : approvedCategory === "pickup_van" ? "משקל בינוני (300-700 ק״ג): מתאים לטנדר או מסחרית גדולה. אינו מורשה ברכב פרטי רגיל." : "משקל קל (עד 300 ק״ג): מורשה ומאושר להעמסה בכל רכב פרטי או מסחרי קל.";
	const feasible = weightKg <= maxWeight && (!isPalletOrder || maxWeight >= 1500);
	const warningMsg = !feasible ? `חריגת משקל של ${(weightKg - maxWeight).toFixed(0)} ק״ג מעבר לכושר הנשיאה המותר לרכב זה (${maxWeight} ק״ג)` : void 0;
	return {
		feasible,
		maxWeightKg: maxWeight,
		recommendedVehicle: recommended,
		approvedCategory,
		categoryLabel,
		recommendedVehicleText,
		...warningMsg ? { warning: warningMsg } : {},
		notes: weightKg <= TECHNICAL_RULES.MAX_PRIVATE_VEHICLE_KG ? "מאושר לכל רכב פרטי / מסחרי קל (עד 300 ק״ג)" : weightKg <= TECHNICAL_RULES.MAX_VAN_VEHICLE_KG ? "מתאים לטנדר / מסחרית גדולה (300 עד 700 ק״ג)" : "דורש טנדר כבד, עגלה נגררת או משאית פתוחה להעמסה עם מלגזה (מעל 700 ק״ג)"
	};
}
var _jsxFileName = "/app/applet/src/routes/product/$sku.tsx?tsr-split=component";
function getVideoEmbedInfo(rawUrl) {
	const url = (rawUrl || "").trim();
	if (!url) return {
		kind: "none",
		src: ""
	};
	const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
	if (ytMatch && ytMatch[1]) return {
		kind: "youtube",
		src: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?rel=0`
	};
	if (/\.mp4($|\?)/i.test(url) || url.includes("/videos/")) return {
		kind: "mp4",
		src: url
	};
	return {
		kind: "none",
		src: ""
	};
}
function ProductSignagePage() {
	const params = Route.useParams();
	const navigate = useNavigate();
	const loaderData = Route.useLoaderData();
	const rawSku = normalizeSku(params.sku);
	const [product, setProduct] = (0, import_react.useState)(loaderData?.product ?? null);
	const [mediaItems, setMediaItems] = (0, import_react.useState)(loaderData?.media ?? []);
	const [whatsappNumber, setWhatsappNumber] = (0, import_react.useState)(loaderData?.whatsappNumber || "972508860896");
	const [isLoading, setIsLoading] = (0, import_react.useState)(!loaderData?.product);
	const [notFound, setNotFound] = (0, import_react.useState)(!loaderData?.product);
	const [qty, setQty] = (0, import_react.useState)(1);
	const [justAdded, setJustAdded] = (0, import_react.useState)(false);
	const [isSpecExpanded, setIsSpecExpanded] = (0, import_react.useState)(true);
	const [imgError, setImgError] = (0, import_react.useState)(false);
	const [skuSearchInput, setSkuSearchInput] = (0, import_react.useState)("");
	const [areaM2Input, setAreaM2Input] = (0, import_react.useState)("20");
	const [vehicleType, setVehicleType] = (0, import_react.useState)("פרטי");
	const loadProduct = async (targetSku) => {
		setIsLoading(true);
		setNotFound(false);
		setImgError(false);
		setQty(1);
		try {
			const res = await getProductBySku({ data: { sku: targetSku } });
			if (res?.media) setMediaItems(res.media);
			if (res?.whatsappNumber) setWhatsappNumber(res.whatsappNumber);
			if (res?.product) {
				setProduct(res.product);
				setNotFound(false);
			} else {
				setProduct(null);
				setNotFound(true);
			}
		} catch (err) {
			console.error("Failed to fetch product by SKU:", err);
			setProduct(null);
			setNotFound(true);
		} finally {
			setIsLoading(false);
		}
	};
	(0, import_react.useEffect)(() => {
		if (loaderData?.product && normalizeSku(loaderData.product.sku) === rawSku) {
			setProduct(loaderData.product);
			setMediaItems(loaderData.media ?? []);
			if (loaderData.whatsappNumber) setWhatsappNumber(loaderData.whatsappNumber);
			setIsLoading(false);
			setNotFound(false);
			setImgError(false);
			return;
		}
		loadProduct(rawSku);
	}, [rawSku]);
	const handleSkuLookup = (e) => {
		e.preventDefault();
		const clean = normalizeSku(skuSearchInput);
		if (!clean) return;
		navigate({
			to: "/product/$sku",
			params: { sku: clean }
		});
		setSkuSearchInput("");
	};
	const handleAddToOrder = (overrideQty) => {
		if (!product) return;
		const count = overrideQty ?? qty;
		addItemToQrCart({
			sku: product.sku,
			name: product.name,
			unitLabel: product.unitLabel || "יח׳",
			...product.preferredWarehouse ? { warehouse: product.preferredWarehouse } : {},
			...product.deposit ? { deposit: product.deposit } : {},
			...typeof product.unitWeightKg === "number" ? { weightKg: product.unitWeightKg } : {},
			...product.image ? { image: product.image } : {}
		}, count);
		setJustAdded(true);
		toast.success(`נוסף להזמנה: ${count} × ${product.name}`, { description: `מק״ט ${product.sku} נשמר ברשימת האיסוף` });
		setTimeout(() => setJustAdded(false), 2200);
	};
	const handleShare = async () => {
		if (!product) return;
		const shareText = `${product.name} (מק״ט ${product.sku}) — ח. סבן חומרי בניין`;
		if (navigator.share) try {
			await navigator.share({
				title: shareText,
				text: shareText,
				url: window.location.href
			});
		} catch {}
		else {
			await navigator.clipboard.writeText(window.location.href);
			toast.info("קישור המוצר הועתק ללוח");
		}
	};
	const depositInfo = (0, import_react.useMemo)(() => {
		const dep = (product?.deposit || product?.palletDeposit || "").trim();
		if (!dep || dep === "ללא") return null;
		const isPallet = dep.includes("60060") || dep.includes("משטח");
		const isBigBag = dep.includes("60002") || dep.includes("בלה");
		return {
			text: dep,
			isPallet,
			isBigBag,
			explanation: isPallet ? "מוצר זה מסופק על משטח עץ תקני (פקדון סבן מק״ט 60060). בהזמנת משטח מלא נרשם פקדון בר-השבה בעת החזרת המשטח." : isBigBag ? "מוצר זה מסופק בשק ענק / בלה (פקדון מק״ט 60002 ביחס 1:1). הפקדון מזוכה במלואו בעת החזרת הבלה לסניף." : "מוצר זה כולל פקדון אריזה בר-השבה בהתאם לתנאי האספקה בסניף."
		};
	}, [product]);
	const calcResult = (0, import_react.useMemo)(() => {
		if (!product) return null;
		const parsedArea = Math.max(0, Number(areaM2Input) || 0);
		const rate = getCoverageRateM2(product);
		const grossArea = parsedArea * STANDARD_WASTE_FACTOR;
		const unitsRequired = parsedArea > 0 ? Math.max(1, Math.ceil(grossArea / rate)) : 1;
		const unitKg = estimateUnitWeightKg(product.sku, product.unitWeightKg, product.name);
		const totalWeightKg = Math.round(unitsRequired * unitKg);
		const isPallet = unitsRequired >= (product.unitsPerPallet || 40) || Boolean(product.requiresPalletDeposit && unitsRequired >= 20);
		const feasibility = checkWeightFeasibility(totalWeightKg, vehicleType, isPallet);
		const rule = TECHNICAL_RULES_BY_SKU[product.sku.trim()];
		return {
			parsedArea,
			rate,
			grossArea: Number(grossArea.toFixed(1)),
			unitsRequired,
			totalWeightKg,
			isPallet,
			feasibility,
			companions: rule?.mandatoryCompanions || product.companions || []
		};
	}, [
		product,
		areaM2Input,
		vehicleType
	]);
	const videoInfo = (0, import_react.useMemo)(() => getVideoEmbedInfo(product?.videoUrl), [product?.videoUrl]);
	const branchLabel = product?.preferredWarehouse || "סניף החרש 10 (מחסן 4)";
	return /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
		dir: "rtl",
		className: "min-h-screen bg-[#f8fafc] text-[#0f172a] flex flex-col pb-32",
		children: [
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("header", {
				className: "sticky top-0 z-30 bg-[#0f172a] text-white border-b border-slate-800 px-4 py-3",
				children: /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
					className: "mx-auto max-w-2xl flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "flex items-center gap-2.5 whitespace-nowrap shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
							className: "inline-flex items-center justify-center rounded-lg bg-[#f59e0b] text-[#0f172a] font-black text-xs px-2.5 py-1",
							children: "סבן"
						}, void 0, false, {
							fileName: _jsxFileName,
							lineNumber: 201,
							columnNumber: 13
						}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", { children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
							className: "text-sm sm:text-base font-bold tracking-tight text-white block leading-none",
							children: "ח. סבן חומרי בניין (1994)"
						}, void 0, false, {
							fileName: _jsxFileName,
							lineNumber: 205,
							columnNumber: 15
						}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", {
							className: "text-[11px] text-slate-400",
							children: "מפרט מדף חכם · סריקת QR"
						}, void 0, false, {
							fileName: _jsxFileName,
							lineNumber: 208,
							columnNumber: 15
						}, this)] }, void 0, true, {
							fileName: _jsxFileName,
							lineNumber: 204,
							columnNumber: 13
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName,
						lineNumber: 200,
						columnNumber: 11
					}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("div", {
						className: "inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-mono font-bold text-[#f59e0b] shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(QrCode, { className: "size-3.5" }, void 0, false, {
							fileName: _jsxFileName,
							lineNumber: 213,
							columnNumber: 13
						}, this), /* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("span", { children: product?.sku || rawSku }, void 0, false, {
							fileName: _jsxFileName,
							lineNumber: 214,
							columnNumber: 13
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName,
						lineNumber: 212,
						columnNumber: 11
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName,
					lineNumber: 199,
					columnNumber: 9
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName,
				lineNumber: 198,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("main", {
				className: "flex-1 mx-auto w-full max-w-2xl px-4 py-5 space-y-5",
				children: [
					isLoading && /* @__PURE__ */ (void 0)("div", {
						className: "rounded-3xl bg-white border border-slate-200 p-10 text-center space-y-3",
						children: [
							/* @__PURE__ */ (void 0)("div", {
								className: "size-14 rounded-2xl bg-slate-100 text-slate-600 flex items-center justify-center mx-auto animate-pulse",
								children: /* @__PURE__ */ (void 0)(Package, { className: "size-7" }, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 222,
									columnNumber: 15
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName,
								lineNumber: 221,
								columnNumber: 13
							}, this),
							/* @__PURE__ */ (void 0)("h2", {
								className: "text-base font-bold text-slate-900",
								children: "טוען מפרט מדף חי..."
							}, void 0, false, {
								fileName: _jsxFileName,
								lineNumber: 224,
								columnNumber: 13
							}, this),
							/* @__PURE__ */ (void 0)("p", {
								className: "text-xs text-slate-500",
								children: "שולף נתונים טכניים ממילון הלוגיסטיקה של ח. סבן"
							}, void 0, false, {
								fileName: _jsxFileName,
								lineNumber: 225,
								columnNumber: 13
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName,
						lineNumber: 220,
						columnNumber: 23
					}, this),
					!isLoading && (notFound || !product) && /* @__PURE__ */ (void 0)("div", {
						className: "rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 text-center space-y-5",
						children: [
							/* @__PURE__ */ (void 0)("div", {
								className: "size-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto border border-amber-200",
								children: /* @__PURE__ */ (void 0)(QrCode, { className: "size-7" }, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 231,
									columnNumber: 15
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName,
								lineNumber: 230,
								columnNumber: 13
							}, this),
							/* @__PURE__ */ (void 0)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (void 0)("h2", {
									className: "text-lg font-bold text-slate-900",
									children: [
										"מק״ט ",
										rawSku || "לא ידוע",
										" לא נמצא במדף"
									]
								}, void 0, true, {
									fileName: _jsxFileName,
									lineNumber: 234,
									columnNumber: 15
								}, this), /* @__PURE__ */ (void 0)("p", {
									className: "text-sm text-slate-500",
									children: "ניתן להקליד מספר מק״ט תקין לבדיקה ישירה בדף זה או לפנות לצ׳אט עם נועה."
								}, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 237,
									columnNumber: 15
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName,
								lineNumber: 233,
								columnNumber: 13
							}, this),
							/* @__PURE__ */ (void 0)("form", {
								onSubmit: handleSkuLookup,
								className: "flex items-center gap-2 max-w-sm mx-auto",
								children: [/* @__PURE__ */ (void 0)("div", {
									className: "relative flex-1",
									children: [/* @__PURE__ */ (void 0)(Search, { className: "size-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" }, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 244,
										columnNumber: 17
									}, this), /* @__PURE__ */ (void 0)("input", {
										type: "text",
										value: skuSearchInput,
										onChange: (e) => setSkuSearchInput(e.target.value),
										placeholder: "הזן מספר מק״ט...",
										className: "w-full h-11 pr-9 pl-3 rounded-xl border border-slate-200 bg-[#f8fafc] text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#047857]"
									}, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 245,
										columnNumber: 17
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName,
									lineNumber: 243,
									columnNumber: 15
								}, this), /* @__PURE__ */ (void 0)("button", {
									type: "submit",
									className: "h-11 px-4 rounded-xl bg-[#0f172a] text-white text-xs font-bold hover:bg-slate-800 whitespace-nowrap cursor-pointer",
									children: "חפש מק״ט"
								}, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 247,
									columnNumber: 15
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName,
								lineNumber: 242,
								columnNumber: 13
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName,
						lineNumber: 229,
						columnNumber: 50
					}, this),
					!isLoading && product && /* @__PURE__ */ (void 0)(import_jsx_dev_runtime.Fragment, { children: [
						/* @__PURE__ */ (void 0)("section", {
							className: "rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-xs",
							children: [/* @__PURE__ */ (void 0)("div", {
								className: "relative aspect-[4/3] bg-white border-b border-slate-100 flex items-center justify-center p-6",
								children: [
									product.image && !imgError ? /* @__PURE__ */ (void 0)("img", {
										src: product.image,
										alt: product.name,
										referrerPolicy: "no-referrer",
										onError: () => setImgError(true),
										className: "max-h-full max-w-full object-contain"
									}, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 257,
										columnNumber: 47
									}, this) : /* @__PURE__ */ (void 0)("div", {
										className: "flex flex-col items-center justify-center text-slate-400 space-y-2",
										children: [/* @__PURE__ */ (void 0)(Package, { className: "size-16 stroke-1" }, void 0, false, {
											fileName: _jsxFileName,
											lineNumber: 258,
											columnNumber: 21
										}, this), /* @__PURE__ */ (void 0)("span", {
											className: "text-xs font-medium text-slate-500",
											children: ["ח. סבן חומרי בניין · מק״ט ", product.sku]
										}, void 0, true, {
											fileName: _jsxFileName,
											lineNumber: 259,
											columnNumber: 21
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName,
										lineNumber: 257,
										columnNumber: 208
									}, this),
									/* @__PURE__ */ (void 0)("div", {
										className: "absolute top-3 right-3 rounded-xl bg-[#0f172a] text-white text-xs font-mono font-bold px-3 py-1.5",
										children: ["מק״ט ", product.sku]
									}, void 0, true, {
										fileName: _jsxFileName,
										lineNumber: 264,
										columnNumber: 17
									}, this),
									/* @__PURE__ */ (void 0)("button", {
										type: "button",
										onClick: handleShare,
										className: "absolute top-3 left-3 size-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors cursor-pointer",
										"aria-label": "שתף מוצר",
										children: /* @__PURE__ */ (void 0)(Share2, { className: "size-4" }, void 0, false, {
											fileName: _jsxFileName,
											lineNumber: 269,
											columnNumber: 19
										}, this)
									}, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 268,
										columnNumber: 17
									}, this),
									/* @__PURE__ */ (void 0)("div", {
										className: "absolute bottom-3 right-3 rounded-xl bg-[#0f172a]/90 text-white text-xs font-semibold px-3 py-1.5 flex items-center gap-1.5",
										children: [/* @__PURE__ */ (void 0)(MapPin, { className: "size-3.5 text-[#f59e0b]" }, void 0, false, {
											fileName: _jsxFileName,
											lineNumber: 273,
											columnNumber: 19
										}, this), /* @__PURE__ */ (void 0)("span", { children: branchLabel }, void 0, false, {
											fileName: _jsxFileName,
											lineNumber: 274,
											columnNumber: 19
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName,
										lineNumber: 272,
										columnNumber: 17
									}, this)
								]
							}, void 0, true, {
								fileName: _jsxFileName,
								lineNumber: 256,
								columnNumber: 15
							}, this), /* @__PURE__ */ (void 0)("div", {
								className: "p-5 sm:p-6 space-y-4",
								children: [
									/* @__PURE__ */ (void 0)("div", {
										className: "space-y-1.5",
										children: [
											/* @__PURE__ */ (void 0)("div", {
												className: "flex items-center gap-2 text-xs text-slate-500",
												children: [/* @__PURE__ */ (void 0)("span", { children: product.category }, void 0, false, {
													fileName: _jsxFileName,
													lineNumber: 281,
													columnNumber: 21
												}, this), product.driver && /* @__PURE__ */ (void 0)(import_jsx_dev_runtime.Fragment, { children: [/* @__PURE__ */ (void 0)("span", {
													"aria-hidden": "true",
													children: "·"
												}, void 0, false, {
													fileName: _jsxFileName,
													lineNumber: 283,
													columnNumber: 25
												}, this), /* @__PURE__ */ (void 0)("span", { children: ["שיבוץ הפצה: ", product.driver] }, void 0, true, {
													fileName: _jsxFileName,
													lineNumber: 284,
													columnNumber: 25
												}, this)] }, void 0, true, {
													fileName: _jsxFileName,
													lineNumber: 282,
													columnNumber: 40
												}, this)]
											}, void 0, true, {
												fileName: _jsxFileName,
												lineNumber: 280,
												columnNumber: 19
											}, this),
											/* @__PURE__ */ (void 0)("h1", {
												className: "text-xl sm:text-2xl font-bold text-[#0f172a] leading-snug text-balance",
												children: product.name
											}, void 0, false, {
												fileName: _jsxFileName,
												lineNumber: 288,
												columnNumber: 19
											}, this),
											product.slangKeywords && /* @__PURE__ */ (void 0)("p", {
												className: "text-sm text-slate-600 leading-relaxed",
												children: [/* @__PURE__ */ (void 0)("span", {
													className: "font-semibold text-slate-700",
													children: "כינויים בשטח: "
												}, void 0, false, {
													fileName: _jsxFileName,
													lineNumber: 293,
													columnNumber: 23
												}, this), product.slangKeywords]
											}, void 0, true, {
												fileName: _jsxFileName,
												lineNumber: 292,
												columnNumber: 45
											}, this)
										]
									}, void 0, true, {
										fileName: _jsxFileName,
										lineNumber: 279,
										columnNumber: 17
									}, this),
									/* @__PURE__ */ (void 0)("div", {
										className: "grid grid-cols-2 gap-3 pt-2",
										children: [/* @__PURE__ */ (void 0)("div", {
											className: "rounded-2xl bg-[#f8fafc] border border-slate-200 p-3.5 space-y-1",
											children: [/* @__PURE__ */ (void 0)("div", {
												className: "flex items-center gap-1.5 text-xs font-semibold text-slate-500",
												children: [/* @__PURE__ */ (void 0)(Scale, { className: "size-3.5 text-slate-400" }, void 0, false, {
													fileName: _jsxFileName,
													lineNumber: 301,
													columnNumber: 23
												}, this), /* @__PURE__ */ (void 0)("span", { children: "יחידת מידה ומשקל" }, void 0, false, {
													fileName: _jsxFileName,
													lineNumber: 302,
													columnNumber: 23
												}, this)]
											}, void 0, true, {
												fileName: _jsxFileName,
												lineNumber: 300,
												columnNumber: 21
											}, this), /* @__PURE__ */ (void 0)("p", {
												className: "text-sm sm:text-base font-bold text-[#0f172a] tabular-nums",
												children: [product.unitLabel, product.unitWeightKg ? ` · ${product.unitWeightKg} ק״ג` : ""]
											}, void 0, true, {
												fileName: _jsxFileName,
												lineNumber: 304,
												columnNumber: 21
											}, this)]
										}, void 0, true, {
											fileName: _jsxFileName,
											lineNumber: 299,
											columnNumber: 19
										}, this), /* @__PURE__ */ (void 0)("div", {
											className: "rounded-2xl bg-[#f8fafc] border border-slate-200 p-3.5 space-y-1",
											children: [/* @__PURE__ */ (void 0)("div", {
												className: "flex items-center gap-1.5 text-xs font-semibold text-slate-500",
												children: [/* @__PURE__ */ (void 0)(Layers, { className: "size-3.5 text-slate-400" }, void 0, false, {
													fileName: _jsxFileName,
													lineNumber: 312,
													columnNumber: 23
												}, this), /* @__PURE__ */ (void 0)("span", { children: "אריזה ופיקדון" }, void 0, false, {
													fileName: _jsxFileName,
													lineNumber: 313,
													columnNumber: 23
												}, this)]
											}, void 0, true, {
												fileName: _jsxFileName,
												lineNumber: 311,
												columnNumber: 21
											}, this), /* @__PURE__ */ (void 0)("p", {
												className: "text-sm sm:text-base font-bold text-[#0f172a]",
												children: depositInfo ? depositInfo.text : "ללא פקדון אריזה"
											}, void 0, false, {
												fileName: _jsxFileName,
												lineNumber: 315,
												columnNumber: 21
											}, this)]
										}, void 0, true, {
											fileName: _jsxFileName,
											lineNumber: 310,
											columnNumber: 19
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName,
										lineNumber: 298,
										columnNumber: 17
									}, this),
									depositInfo && /* @__PURE__ */ (void 0)("div", {
										className: "rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3",
										children: [/* @__PURE__ */ (void 0)(TriangleAlert, { className: "size-5 text-amber-600 shrink-0 mt-0.5" }, void 0, false, {
											fileName: _jsxFileName,
											lineNumber: 322,
											columnNumber: 21
										}, this), /* @__PURE__ */ (void 0)("div", {
											className: "space-y-0.5",
											children: [/* @__PURE__ */ (void 0)("p", {
												className: "text-xs font-bold text-amber-900",
												children: [
													"הערת פקדון אריזה (",
													depositInfo.isPallet ? "מק״ט 60060" : depositInfo.isBigBag ? "מק״ט 60002" : "חוזר",
													")"
												]
											}, void 0, true, {
												fileName: _jsxFileName,
												lineNumber: 324,
												columnNumber: 23
											}, this), /* @__PURE__ */ (void 0)("p", {
												className: "text-xs text-amber-800 leading-relaxed",
												children: depositInfo.explanation
											}, void 0, false, {
												fileName: _jsxFileName,
												lineNumber: 329,
												columnNumber: 23
											}, this)]
										}, void 0, true, {
											fileName: _jsxFileName,
											lineNumber: 323,
											columnNumber: 21
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName,
										lineNumber: 321,
										columnNumber: 33
									}, this),
									/* @__PURE__ */ (void 0)("div", {
										className: "pt-2 space-y-3",
										children: [/* @__PURE__ */ (void 0)("div", {
											className: "flex items-center justify-between gap-3 rounded-2xl bg-[#f8fafc] border border-slate-200 p-2",
											children: [/* @__PURE__ */ (void 0)("span", {
												className: "text-xs font-bold text-slate-600 pr-2",
												children: [
													"כמות (",
													product.unitLabel,
													"):"
												]
											}, void 0, true, {
												fileName: _jsxFileName,
												lineNumber: 337,
												columnNumber: 21
											}, this), /* @__PURE__ */ (void 0)("div", {
												className: "flex items-center gap-2",
												children: [
													/* @__PURE__ */ (void 0)("button", {
														type: "button",
														onClick: () => setQty((q) => Math.max(1, q - 1)),
														className: "size-11 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-800 cursor-pointer",
														"aria-label": "הפחת כמות",
														children: /* @__PURE__ */ (void 0)(Minus, { className: "size-4" }, void 0, false, {
															fileName: _jsxFileName,
															lineNumber: 343,
															columnNumber: 25
														}, this)
													}, void 0, false, {
														fileName: _jsxFileName,
														lineNumber: 342,
														columnNumber: 23
													}, this),
													/* @__PURE__ */ (void 0)("span", {
														className: "w-12 text-center text-lg font-bold text-[#0f172a] tabular-nums",
														children: qty
													}, void 0, false, {
														fileName: _jsxFileName,
														lineNumber: 345,
														columnNumber: 23
													}, this),
													/* @__PURE__ */ (void 0)("button", {
														type: "button",
														onClick: () => setQty((q) => q + 1),
														className: "size-11 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-800 cursor-pointer",
														"aria-label": "הוסף כמות",
														children: /* @__PURE__ */ (void 0)(Plus, { className: "size-4" }, void 0, false, {
															fileName: _jsxFileName,
															lineNumber: 349,
															columnNumber: 25
														}, this)
													}, void 0, false, {
														fileName: _jsxFileName,
														lineNumber: 348,
														columnNumber: 23
													}, this)
												]
											}, void 0, true, {
												fileName: _jsxFileName,
												lineNumber: 341,
												columnNumber: 21
											}, this)]
										}, void 0, true, {
											fileName: _jsxFileName,
											lineNumber: 336,
											columnNumber: 19
										}, this), /* @__PURE__ */ (void 0)("button", {
											type: "button",
											onClick: () => handleAddToOrder(),
											className: "w-full min-h-[52px] rounded-2xl bg-[#047857] hover:bg-emerald-800 text-white font-bold text-base px-5 py-3 flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition-all cursor-pointer",
											children: justAdded ? /* @__PURE__ */ (void 0)(import_jsx_dev_runtime.Fragment, { children: [/* @__PURE__ */ (void 0)(CircleCheck, { className: "size-5" }, void 0, false, {
												fileName: _jsxFileName,
												lineNumber: 356,
												columnNumber: 25
											}, this), /* @__PURE__ */ (void 0)("span", { children: "נוסף לרשימת ההזמנה!" }, void 0, false, {
												fileName: _jsxFileName,
												lineNumber: 357,
												columnNumber: 25
											}, this)] }, void 0, true, {
												fileName: _jsxFileName,
												lineNumber: 355,
												columnNumber: 34
											}, this) : /* @__PURE__ */ (void 0)(import_jsx_dev_runtime.Fragment, { children: [/* @__PURE__ */ (void 0)(Plus, { className: "size-5" }, void 0, false, {
												fileName: _jsxFileName,
												lineNumber: 359,
												columnNumber: 25
											}, this), /* @__PURE__ */ (void 0)("span", { children: [
												"הוסף להזמנה (",
												qty,
												" ",
												product.unitLabel,
												")"
											] }, void 0, true, {
												fileName: _jsxFileName,
												lineNumber: 360,
												columnNumber: 25
											}, this)] }, void 0, true, {
												fileName: _jsxFileName,
												lineNumber: 358,
												columnNumber: 29
											}, this)
										}, void 0, false, {
											fileName: _jsxFileName,
											lineNumber: 354,
											columnNumber: 19
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName,
										lineNumber: 335,
										columnNumber: 17
									}, this)
								]
							}, void 0, true, {
								fileName: _jsxFileName,
								lineNumber: 278,
								columnNumber: 15
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName,
							lineNumber: 255,
							columnNumber: 13
						}, this),
						videoInfo.kind !== "none" && /* @__PURE__ */ (void 0)("section", {
							className: "rounded-3xl bg-white border border-slate-200 overflow-hidden p-4 space-y-3",
							children: [/* @__PURE__ */ (void 0)("div", {
								className: "flex items-center gap-2 text-sm font-bold text-[#0f172a]",
								children: [/* @__PURE__ */ (void 0)(CirclePlay, { className: "size-5 text-[#f59e0b]" }, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 372,
									columnNumber: 19
								}, this), /* @__PURE__ */ (void 0)("span", { children: "סרטון הדרכה ויישום בשטח" }, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 373,
									columnNumber: 19
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName,
								lineNumber: 371,
								columnNumber: 17
							}, this), /* @__PURE__ */ (void 0)("div", {
								className: "aspect-video w-full overflow-hidden rounded-2xl bg-[#0f172a]",
								children: videoInfo.kind === "youtube" ? /* @__PURE__ */ (void 0)("iframe", {
									src: videoInfo.src,
									title: product.name,
									className: "size-full border-0",
									allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture",
									allowFullScreen: true
								}, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 376,
									columnNumber: 51
								}, this) : /* @__PURE__ */ (void 0)("video", {
									src: videoInfo.src,
									controls: true,
									playsInline: true,
									className: "size-full object-contain"
								}, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 376,
									columnNumber: 249
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName,
								lineNumber: 375,
								columnNumber: 17
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName,
							lineNumber: 370,
							columnNumber: 43
						}, this),
						calcResult && /* @__PURE__ */ (void 0)("section", {
							className: "rounded-3xl bg-white border border-slate-200 p-5 space-y-4",
							children: [
								/* @__PURE__ */ (void 0)("div", {
									className: "flex items-center gap-2.5",
									children: [/* @__PURE__ */ (void 0)("span", {
										className: "size-9 rounded-xl bg-amber-50 text-[#f59e0b] flex items-center justify-center border border-amber-200",
										children: /* @__PURE__ */ (void 0)(Calculator, { className: "size-5" }, void 0, false, {
											fileName: _jsxFileName,
											lineNumber: 384,
											columnNumber: 21
										}, this)
									}, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 383,
										columnNumber: 19
									}, this), /* @__PURE__ */ (void 0)("div", { children: [/* @__PURE__ */ (void 0)("h2", {
										className: "text-sm sm:text-base font-bold text-[#0f172a]",
										children: "מחשבון כמויות + 10% פחת ובדיקת רכב"
									}, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 387,
										columnNumber: 21
									}, this), /* @__PURE__ */ (void 0)("p", {
										className: "text-xs text-slate-500",
										children: [
											"מבוסס כושר כיסוי ",
											calcResult.rate,
											" מ״ר ל",
											product.unitLabel
										]
									}, void 0, true, {
										fileName: _jsxFileName,
										lineNumber: 390,
										columnNumber: 21
									}, this)] }, void 0, true, {
										fileName: _jsxFileName,
										lineNumber: 386,
										columnNumber: 19
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName,
									lineNumber: 382,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ (void 0)("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
									children: [/* @__PURE__ */ (void 0)("div", {
										className: "space-y-1.5",
										children: [/* @__PURE__ */ (void 0)("label", {
											htmlFor: "calc-area",
											className: "text-xs font-bold text-slate-700 block",
											children: "שטח עבודה (במ״ר)"
										}, void 0, false, {
											fileName: _jsxFileName,
											lineNumber: 398,
											columnNumber: 21
										}, this), /* @__PURE__ */ (void 0)("input", {
											id: "calc-area",
											type: "number",
											min: "1",
											step: "1",
											value: areaM2Input,
											onChange: (e) => setAreaM2Input(e.target.value),
											className: "w-full h-11 rounded-xl border border-slate-200 bg-[#f8fafc] px-3 text-sm font-bold tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#047857]"
										}, void 0, false, {
											fileName: _jsxFileName,
											lineNumber: 401,
											columnNumber: 21
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName,
										lineNumber: 397,
										columnNumber: 19
									}, this), /* @__PURE__ */ (void 0)("div", {
										className: "space-y-1.5",
										children: [/* @__PURE__ */ (void 0)("span", {
											className: "text-xs font-bold text-slate-700 block",
											children: "סוג רכב לאיסוף עצמי"
										}, void 0, false, {
											fileName: _jsxFileName,
											lineNumber: 405,
											columnNumber: 21
										}, this), /* @__PURE__ */ (void 0)("div", {
											className: "grid grid-cols-3 gap-1.5",
											children: [
												"פרטי",
												"טנדר",
												"משאית"
											].map((v) => /* @__PURE__ */ (void 0)("button", {
												type: "button",
												onClick: () => setVehicleType(v),
												className: `h-11 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${vehicleType === v ? "bg-[#0f172a] text-white border-[#0f172a]" : "bg-[#f8fafc] text-slate-700 border-slate-200 hover:border-slate-300"}`,
												children: v
											}, v, false, {
												fileName: _jsxFileName,
												lineNumber: 409,
												columnNumber: 70
											}, this))
										}, void 0, false, {
											fileName: _jsxFileName,
											lineNumber: 408,
											columnNumber: 21
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName,
										lineNumber: 404,
										columnNumber: 19
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName,
									lineNumber: 396,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ (void 0)("div", {
									className: "rounded-2xl bg-[#f8fafc] border border-slate-200 p-4 space-y-2.5",
									children: [
										/* @__PURE__ */ (void 0)("div", {
											className: "flex flex-wrap items-center justify-between gap-2",
											children: [/* @__PURE__ */ (void 0)("span", {
												className: "text-xs text-slate-600",
												children: [
													"כולל 10% פחת (",
													calcResult.grossArea,
													" מ״ר):"
												]
											}, void 0, true, {
												fileName: _jsxFileName,
												lineNumber: 418,
												columnNumber: 21
											}, this), /* @__PURE__ */ (void 0)("span", {
												className: "text-lg font-black text-[#047857] tabular-nums",
												children: [
													calcResult.unitsRequired,
													" ",
													product.unitLabel
												]
											}, void 0, true, {
												fileName: _jsxFileName,
												lineNumber: 421,
												columnNumber: 21
											}, this)]
										}, void 0, true, {
											fileName: _jsxFileName,
											lineNumber: 417,
											columnNumber: 19
										}, this),
										/* @__PURE__ */ (void 0)("div", {
											className: "flex items-start gap-2 text-xs",
											children: [/* @__PURE__ */ (void 0)(Car, { className: `size-4 shrink-0 mt-0.5 ${calcResult.feasibility.feasible ? "text-[#047857]" : "text-amber-600"}` }, void 0, false, {
												fileName: _jsxFileName,
												lineNumber: 427,
												columnNumber: 21
											}, this), /* @__PURE__ */ (void 0)("div", {
												className: "space-y-0.5",
												children: [/* @__PURE__ */ (void 0)("p", {
													className: "font-bold text-slate-800",
													children: [
														"משקל משוער: ",
														calcResult.totalWeightKg.toLocaleString(),
														" ק״ג ·",
														" ",
														calcResult.feasibility.categoryLabel
													]
												}, void 0, true, {
													fileName: _jsxFileName,
													lineNumber: 429,
													columnNumber: 23
												}, this), /* @__PURE__ */ (void 0)("p", {
													className: "text-slate-600",
													children: calcResult.feasibility.warning || calcResult.feasibility.notes
												}, void 0, false, {
													fileName: _jsxFileName,
													lineNumber: 433,
													columnNumber: 23
												}, this)]
											}, void 0, true, {
												fileName: _jsxFileName,
												lineNumber: 428,
												columnNumber: 21
											}, this)]
										}, void 0, true, {
											fileName: _jsxFileName,
											lineNumber: 426,
											columnNumber: 19
										}, this),
										calcResult.companions.length > 0 && /* @__PURE__ */ (void 0)("div", {
											className: "pt-2 border-t border-slate-200 space-y-1",
											children: [/* @__PURE__ */ (void 0)("p", {
												className: "text-[11px] font-bold text-slate-700",
												children: "מוצרים משלימים נדרשים:"
											}, void 0, false, {
												fileName: _jsxFileName,
												lineNumber: 440,
												columnNumber: 23
											}, this), /* @__PURE__ */ (void 0)("ul", {
												className: "space-y-1 text-xs text-slate-600",
												children: calcResult.companions.map((comp, idx) => /* @__PURE__ */ (void 0)("li", { children: [
													"• ",
													/* @__PURE__ */ (void 0)("strong", { children: comp.name }, void 0, false, {
														fileName: _jsxFileName,
														lineNumber: 443,
														columnNumber: 31
													}, this),
													comp.sku ? ` (מק״ט ${comp.sku})` : "",
													" — ",
													comp.reason
												] }, idx, true, {
													fileName: _jsxFileName,
													lineNumber: 442,
													columnNumber: 67
												}, this))
											}, void 0, false, {
												fileName: _jsxFileName,
												lineNumber: 441,
												columnNumber: 23
											}, this)]
										}, void 0, true, {
											fileName: _jsxFileName,
											lineNumber: 439,
											columnNumber: 56
										}, this),
										/* @__PURE__ */ (void 0)("button", {
											type: "button",
											onClick: () => handleAddToOrder(calcResult.unitsRequired),
											className: "w-full min-h-[44px] rounded-xl bg-[#0f172a] hover:bg-slate-800 text-white text-xs font-bold px-4 py-2.5 cursor-pointer",
											children: [
												"הוסף ",
												calcResult.unitsRequired,
												" ",
												product.unitLabel,
												" לרשימת ההזמנה"
											]
										}, void 0, true, {
											fileName: _jsxFileName,
											lineNumber: 449,
											columnNumber: 19
										}, this)
									]
								}, void 0, true, {
									fileName: _jsxFileName,
									lineNumber: 416,
									columnNumber: 17
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName,
							lineNumber: 381,
							columnNumber: 28
						}, this),
						(product.techSpec || product.manufacturerUrl) && /* @__PURE__ */ (void 0)("section", {
							className: "rounded-3xl bg-white border border-slate-200 overflow-hidden",
							children: [/* @__PURE__ */ (void 0)("button", {
								type: "button",
								onClick: () => setIsSpecExpanded((v) => !v),
								className: "w-full px-5 py-4 flex items-center justify-between gap-3 text-right hover:bg-slate-50 transition-colors cursor-pointer",
								children: [/* @__PURE__ */ (void 0)("div", {
									className: "flex items-center gap-2.5",
									children: [/* @__PURE__ */ (void 0)("span", {
										className: "size-9 rounded-xl bg-emerald-50 text-[#047857] flex items-center justify-center shrink-0",
										children: /* @__PURE__ */ (void 0)(ShieldCheck, { className: "size-5" }, void 0, false, {
											fileName: _jsxFileName,
											lineNumber: 460,
											columnNumber: 23
										}, this)
									}, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 459,
										columnNumber: 21
									}, this), /* @__PURE__ */ (void 0)("div", { children: [/* @__PURE__ */ (void 0)("h2", {
										className: "text-sm sm:text-base font-bold text-[#0f172a]",
										children: "מפרט טכני ותקן ישראלי"
									}, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 463,
										columnNumber: 23
									}, this), /* @__PURE__ */ (void 0)("p", {
										className: "text-xs text-slate-500",
										children: "הנחיות יישום ונתוני יצרן"
									}, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 466,
										columnNumber: 23
									}, this)] }, void 0, true, {
										fileName: _jsxFileName,
										lineNumber: 462,
										columnNumber: 21
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName,
									lineNumber: 458,
									columnNumber: 19
								}, this), isSpecExpanded ? /* @__PURE__ */ (void 0)(ChevronUp, { className: "size-5 text-slate-400 shrink-0" }, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 470,
									columnNumber: 37
								}, this) : /* @__PURE__ */ (void 0)(ChevronDown, { className: "size-5 text-slate-400 shrink-0" }, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 470,
									columnNumber: 96
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName,
								lineNumber: 457,
								columnNumber: 17
							}, this), isSpecExpanded && /* @__PURE__ */ (void 0)("div", {
								className: "px-5 pb-5 pt-1 border-t border-slate-100 space-y-3",
								children: [product.techSpec && /* @__PURE__ */ (void 0)("p", {
									className: "text-sm text-slate-700 leading-relaxed whitespace-pre-line",
									children: product.techSpec
								}, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 474,
									columnNumber: 42
								}, this), product.manufacturerUrl && /* @__PURE__ */ (void 0)("a", {
									href: product.manufacturerUrl,
									target: "_blank",
									rel: "noopener noreferrer",
									className: "inline-flex items-center gap-1.5 text-xs font-bold text-[#047857] hover:underline",
									children: [/* @__PURE__ */ (void 0)("span", { children: "לדף המוצר באתר היצרן" }, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 479,
										columnNumber: 25
									}, this), /* @__PURE__ */ (void 0)(ExternalLink, { className: "size-3.5" }, void 0, false, {
										fileName: _jsxFileName,
										lineNumber: 480,
										columnNumber: 25
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName,
									lineNumber: 478,
									columnNumber: 49
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName,
								lineNumber: 473,
								columnNumber: 36
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName,
							lineNumber: 456,
							columnNumber: 63
						}, this),
						/* @__PURE__ */ (void 0)("section", {
							className: "rounded-3xl bg-white border border-slate-200 p-4 space-y-2.5",
							children: [/* @__PURE__ */ (void 0)("span", {
								className: "text-xs font-bold text-slate-800 block",
								children: "סריקה או מעבר ישיר למק״ט נוסף"
							}, void 0, false, {
								fileName: _jsxFileName,
								lineNumber: 487,
								columnNumber: 15
							}, this), /* @__PURE__ */ (void 0)("form", {
								onSubmit: handleSkuLookup,
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (void 0)("input", {
									type: "text",
									value: skuSearchInput,
									onChange: (e) => setSkuSearchInput(e.target.value),
									placeholder: "הקלד מק״ט לעיון מיידי...",
									className: "flex-1 h-11 rounded-xl border border-slate-200 bg-[#f8fafc] px-3 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#047857]"
								}, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 491,
									columnNumber: 17
								}, this), /* @__PURE__ */ (void 0)("button", {
									type: "submit",
									className: "h-11 px-4 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-white text-xs font-bold whitespace-nowrap cursor-pointer",
									children: "עבור למק״ט"
								}, void 0, false, {
									fileName: _jsxFileName,
									lineNumber: 492,
									columnNumber: 17
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName,
								lineNumber: 490,
								columnNumber: 15
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName,
							lineNumber: 486,
							columnNumber: 13
						}, this)
					] }, void 0, true, {
						fileName: _jsxFileName,
						lineNumber: 253,
						columnNumber: 35
					}, this),
					/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)("footer", {
						className: "pt-2 pb-4 text-center text-xs text-slate-500",
						children: "ח. סבן (1994) בע״מ • סניף החרש 10: 09-7402575 • סניף התלמיד 6: 09-7602010"
					}, void 0, false, {
						fileName: _jsxFileName,
						lineNumber: 499,
						columnNumber: 9
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName,
				lineNumber: 219,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(NoaChat, {
				...product ? { product } : {},
				productOnly: true,
				whatsappNumber,
				screenId: `qr_${rawSku}`
			}, void 0, false, {
				fileName: _jsxFileName,
				lineNumber: 505,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ (0, import_jsx_dev_runtime.jsxDEV)(QrOrderDrawer, {
				mediaItems,
				whatsappNumber
			}, void 0, false, {
				fileName: _jsxFileName,
				lineNumber: 509,
				columnNumber: 7
			}, this)
		]
	}, void 0, true, {
		fileName: _jsxFileName,
		lineNumber: 196,
		columnNumber: 10
	}, this);
}
//#endregion
export { ProductSignagePage as component };
