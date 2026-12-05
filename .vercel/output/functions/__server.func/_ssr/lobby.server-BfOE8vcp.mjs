import { a as normalizeSku } from "./sku-40cqd6ri.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/rolldown-runtime-D7D4PA-g.js
var __defProp = Object.defineProperty;
var __exportAll = (all, no_symbols) => {
	let target = {};
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!no_symbols) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return target;
};
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/lobby.server-BfOE8vcp.js
/**
* Converts Google Drive sharing / thumbnail / open / uc links into embeddable
* direct image URLs (`https://lh3.googleusercontent.com/d/{FILE_ID}=w1200`),
* while keeping local assets, GitHub raw, and ibb.co links intact.
*/
function normalizeMediaUrl(rawUrl) {
	if (!rawUrl) return "";
	const url = String(rawUrl).trim();
	if (!url) return "";
	if (url.includes("/assets/")) {
		const assetMatch = url.match(/\/assets\/[^\s"'?#]+/);
		if (assetMatch) return assetMatch[0];
	}
	if (url.startsWith("/")) return url;
	if (url.includes("raw.githubusercontent.com") || url.includes("ibb.co")) return url;
	if (url.includes("drive.google.com")) {
		const fileMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
		if (fileMatch && fileMatch[1]) return `https://lh3.googleusercontent.com/d/${fileMatch[1]}=w1200`;
		const idMatch = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
		if (idMatch && idMatch[1]) return `https://lh3.googleusercontent.com/d/${idMatch[1]}=w1200`;
	}
	if (url.startsWith("http://") || url.startsWith("https://")) return url;
	return "";
}
function isMediaFlagActive(raw) {
	if (raw === true || raw === 1) return true;
	if (raw === false || raw === 0 || raw === null || raw === void 0) return false;
	const s = String(raw).trim().toLowerCase();
	return s === "true" || s === "כן" || s === "1" || s === "yes" || s === "active";
}
function parseSheetDate(raw) {
	if (!raw) return null;
	const s = String(raw).trim();
	if (!s) return null;
	const gvizMatch = s.match(/^Date\((\d+),(\d+),(\d+)/);
	if (gvizMatch) {
		const y = Number(gvizMatch[1]);
		const m = Number(gvizMatch[2]);
		const d = Number(gvizMatch[3]);
		const dt = new Date(y, m, d);
		return Number.isNaN(dt.getTime()) ? null : dt;
	}
	const parsed = new Date(s);
	return Number.isNaN(parsed.getTime()) ? null : parsed;
}
function isMediaWithinSchedule(item, now = /* @__PURE__ */ new Date()) {
	if (!item.active) return false;
	const start = parseSheetDate(item.startDate);
	const end = parseSheetDate(item.endDate);
	if (start && now.getTime() < start.getTime()) return false;
	if (end) {
		const endOfDay = new Date(end.getTime());
		endOfDay.setHours(23, 59, 59, 999);
		if (now.getTime() > endOfDay.getTime()) return false;
	}
	return true;
}
function parseTriggers(raw) {
	if (!raw) return [];
	return raw.split(/[,،|;\n]+/).map((t) => t.trim()).filter(Boolean);
}
function resolveProductImageWithMeta(sku, catalogImageUrl, mediaItems) {
	const cleanSku = String(sku || "").trim();
	const activeMedia = mediaItems.filter((m) => isMediaWithinSchedule(m));
	const skuMatch = activeMedia.find((m) => m.linkedSku && m.linkedSku.trim() === cleanSku || m.mediaCode.trim().toUpperCase() === `SKU_${cleanSku.toUpperCase()}`);
	if (skuMatch?.normalizedUrl) return {
		url: skuMatch.normalizedUrl,
		hasRealImage: true
	};
	const normalizedCatalog = normalizeMediaUrl(catalogImageUrl);
	if (normalizedCatalog && normalizedCatalog !== "/assets/product-adhesive-bag.jpg") return {
		url: normalizedCatalog,
		hasRealImage: true
	};
	const welcomeFallback = activeMedia.find((m) => m.mediaCode.trim().toUpperCase() === "WELCOME_CARD");
	if (welcomeFallback?.normalizedUrl) return {
		url: welcomeFallback.normalizedUrl,
		hasRealImage: false
	};
	return {
		url: normalizedCatalog || "/assets/product-adhesive-bag.jpg",
		hasRealImage: false
	};
}
function resolveProductImage(sku, catalogImageUrl, mediaItems) {
	return resolveProductImageWithMeta(sku, catalogImageUrl, mediaItems).url;
}
var PRODUCTS_CATALOG = [
	{
		sku: "11501",
		name: "חול שק גדול (בלה)",
		category: "אגרגטים",
		basePrice: 120,
		unitLabel: "בלה",
		supplier: "ח. סבן מחצבות",
		stockQuantity: 450,
		warehouseLocation: "מגרש חרש 4 - עמדת בלות 1",
		preferredWarehouse: "סניף החרש (מחסן 4 - ראשי)",
		description: "חול ים שטוף תקני לבנייה וטיח",
		unitWeightKg: 800,
		requiresPalletDeposit: false
	},
	{
		sku: "11511",
		name: "סומסום שק גדול (בלה)",
		category: "אגרגטים",
		basePrice: 135,
		unitLabel: "בלה",
		supplier: "ח. סבן מחצבות",
		stockQuantity: 380,
		warehouseLocation: "מגרש חרש 4 - עמדת בלות 2",
		preferredWarehouse: "סניף החרש (מחסן 4 - ראשי)",
		description: "אגרגט סומסום נקי למצע ריצוף וניקוז",
		unitWeightKg: 850,
		requiresPalletDeposit: false
	},
	{
		sku: "11540",
		name: "מצע שק גדול (בלה)",
		category: "אגרגטים",
		basePrice: 110,
		unitLabel: "בלה",
		supplier: "ח. סבן מחצבות",
		stockQuantity: 220,
		warehouseLocation: "מגרש חרש 4 - עמדת בלות 3",
		preferredWarehouse: "סניף החרש (מחסן 4 - ראשי)",
		description: "מצע מהודק מדורג לתשתיות כבישים ומדרכות",
		unitWeightKg: 900,
		requiresPalletDeposit: false
	},
	{
		sku: "11551",
		name: "טיט שק גדול (בלה)",
		category: "אגרגטים",
		basePrice: 140,
		unitLabel: "בלה",
		supplier: "ח. סבן מחצבות",
		stockQuantity: 190,
		warehouseLocation: "מגרש חרש 4 - עמדת בלות 4",
		preferredWarehouse: "סניף החרש (מחסן 4 - ראשי)",
		description: "טיט מוכן איכותי לבנייה וחיפוי בלוקים",
		unitWeightKg: 850,
		requiresPalletDeposit: false
	},
	{
		sku: "11570",
		name: "חמרה שק גדול (בלה)",
		category: "אגרגטים",
		basePrice: 125,
		unitLabel: "בלה",
		supplier: "ח. סבן מחצבות",
		stockQuantity: 150,
		warehouseLocation: "מגרש חרש 4 - עמדת בלות 5",
		preferredWarehouse: "סניף החרש (מחסן 4 - ראשי)",
		description: "אדמת חמרה מנופה לגינון ותשתיות פיתוח",
		unitWeightKg: 750,
		requiresPalletDeposit: false
	},
	{
		sku: "10002",
		name: "מלט אפור 25 ק״ג נשר",
		category: "מליטה ודבקים",
		basePrice: 24.5,
		unitLabel: "שק",
		supplier: "נשר מפעלי מלט ישראליים",
		stockQuantity: 2800,
		warehouseLocation: "מחסן מליטה מקורה 4",
		preferredWarehouse: "סניף החרש (מחסן 4 - ראשי)",
		description: "צמנט פורטלנד איכותי CEM II/B-LL 42.5N",
		unitWeightKg: 25,
		requiresPalletDeposit: true,
		palletCapacity: 40
	},
	{
		sku: "10009",
		name: "מלט לבן 25 ק״ג",
		category: "מליטה ודבקים",
		basePrice: 42,
		unitLabel: "שק",
		supplier: "נשר",
		stockQuantity: 650,
		warehouseLocation: "מחסן מליטה מקורה 4",
		preferredWarehouse: "סניף החרש (מחסן 4 - ראשי)",
		description: "מלט לבן אסתטי לעבודות שחזור ובטון אדריכלי",
		unitWeightKg: 25,
		requiresPalletDeposit: true,
		palletCapacity: 40
	},
	{
		sku: "10011",
		name: "בטון מוכן 25 ק״ג",
		category: "מליטה ודבקים",
		basePrice: 22,
		unitLabel: "שק",
		supplier: "תרמוקיר / סבן",
		stockQuantity: 920,
		warehouseLocation: "מחסן מליטה מקורה 4",
		preferredWarehouse: "סניף החרש (מחסן 4 - ראשי)",
		description: "תערובת בטון יבשה מוכנה (רק להוסיף מים)",
		unitWeightKg: 25,
		requiresPalletDeposit: true,
		palletCapacity: 40
	},
	{
		sku: "19255",
		name: "דבק ריצוף סרם 255 (25 ק״ג)",
		category: "מליטה ודבקים",
		basePrice: 46,
		unitLabel: "שק",
		supplier: "מיסטר פיקס (כרמית)",
		stockQuantity: 740,
		warehouseLocation: "מחסן דבקים 4",
		preferredWarehouse: "סניף החרש (מחסן 4 - ראשי)",
		description: "דבק צמנטי גמיש C2TE-S1 לגרניט פורצלן וריצוף חוץ/פנים",
		unitWeightKg: 25,
		requiresPalletDeposit: true,
		palletCapacity: 40
	},
	{
		sku: "10701",
		name: "איטום צמנטי סיקה טופ 107 (ערכה 25 ק״ג)",
		category: "מליטה ודבקים",
		basePrice: 115,
		unitLabel: "ערכה",
		supplier: "גילאר סיקה ישראל",
		stockQuantity: 410,
		warehouseLocation: "מחסן איטום 4 / מדף 12",
		preferredWarehouse: "סניף החרש (מחסן 4 - ראשי)",
		description: "מערכת איטום דו-רכיבית צמנטית גמישה לבריכות, מרתפים ומקלחות",
		unitWeightKg: 25,
		requiresPalletDeposit: false
	},
	{
		sku: "10702",
		name: "מוסף הדבקה סיקה לטקס SBR (גלון 5 ק״ג)",
		category: "מליטה ודבקים",
		basePrice: 78,
		unitLabel: "גלון",
		supplier: "גילאר סיקה ישראל",
		stockQuantity: 320,
		warehouseLocation: "סניף 1 התלמיד / מדף כימיה",
		preferredWarehouse: "סניף התלמיד (מחסן 1 - גבס וצבע)",
		description: "אמולסיית לטקס לשיפור הידבקות, איטום רולקות וגמישות מליטה",
		unitWeightKg: 5,
		requiresPalletDeposit: false
	},
	{
		sku: "111260",
		name: "לוח גבס לבן 260 (120/260 12.5 מ״מ)",
		category: "גבס ופרופילים",
		basePrice: 38,
		unitLabel: "לוח",
		supplier: "אורבונד / גבס כנף",
		stockQuantity: 1200,
		warehouseLocation: "אולם גבס - סניף התלמיד 6",
		preferredWarehouse: "סניף התלמיד (מחסן 1 - גבס וצבע)",
		description: "לוח גבס סטנדרטי לקירות פנים ומחיצות",
		unitWeightKg: 27,
		requiresPalletDeposit: false
	},
	{
		sku: "112260",
		name: "לוח גבס ירוק 260 עמיד בלחות (120/260)",
		category: "גבס ופרופילים",
		basePrice: 52,
		unitLabel: "לוח",
		supplier: "אורבונד",
		stockQuantity: 850,
		warehouseLocation: "אולם גבס - סניף התלמיד 6",
		preferredWarehouse: "סניף התלמיד (מחסן 1 - גבס וצבע)",
		description: "לוח גבס עמיד רטיבות לחדרי רחצה ומטבחים",
		unitWeightKg: 28,
		requiresPalletDeposit: false
	},
	{
		sku: "9650300",
		name: "ניצב 0.6 50/300 ס״מ",
		category: "גבס ופרופילים",
		basePrice: 19.5,
		unitLabel: "יח׳",
		supplier: "פרופילי סבן",
		stockQuantity: 1800,
		warehouseLocation: "מתחם פרופילים - התלמיד 6",
		preferredWarehouse: "סניף התלמיד (מחסן 1 - גבס וצבע)",
		description: "פרופיל ניצב מגולוון 0.6 מ״מ לקונסטרוקציית גבס",
		unitWeightKg: 2.2,
		requiresPalletDeposit: false
	},
	{
		sku: "8650300",
		name: "מסלול 0.6 50/300 ס״מ",
		category: "גבס ופרופילים",
		basePrice: 18.5,
		unitLabel: "יח׳",
		supplier: "פרופילי סבן",
		stockQuantity: 1400,
		warehouseLocation: "מתחם פרופילים - התלמיד 6",
		preferredWarehouse: "סניף התלמיד (מחסן 1 - גבס וצבע)",
		description: "פרופיל מסלול רצפה/תקרה מגולוון 0.6 מ״מ",
		unitWeightKg: 2,
		requiresPalletDeposit: false
	},
	{
		sku: "35010",
		name: "שפכטל אמריקאי מוכן 28 ק״ג",
		category: "גבס ופרופילים",
		basePrice: 65,
		unitLabel: "פח",
		supplier: "טמבור / נירלט",
		stockQuantity: 520,
		warehouseLocation: "אולם צבעים - התלמיד 6",
		preferredWarehouse: "סניף התלמיד (מחסן 1 - גבס וצבע)",
		description: "מרק שפכטל פרימיום להחלקה מושלמת של לוחות גבס",
		unitWeightKg: 28,
		requiresPalletDeposit: false
	},
	{
		sku: "76206",
		name: "ברגי גבס 25 מ״מ שחורים (קופסה 1000 יח׳)",
		category: "גבס ופרופילים",
		basePrice: 32,
		unitLabel: "קופסה",
		supplier: "סבן פרזול",
		stockQuantity: 620,
		warehouseLocation: "מדפי פרזול התלמיד",
		preferredWarehouse: "סניף התלמיד (מחסן 1 - גבס וצבע)",
		description: "בורג מושחז תקני לחיבור לוחות גבס לקונסטרוקציה",
		unitWeightKg: 1.5,
		requiresPalletDeposit: false
	},
	{
		sku: "18050",
		name: "הובלת מנוף הוד השרון",
		category: "הובלות",
		basePrice: 350,
		unitLabel: "הובלה",
		supplier: "ח. סבן הובלות (מרצדס מנוף)",
		stockQuantity: 99,
		warehouseLocation: "מרכז תפעול החרש 10",
		preferredWarehouse: "סניף החרש 10 (מרכז לוגיסטי והובלות)",
		description: "הובלת משאית מנוף לפריקה בהוד השרון"
	},
	{
		sku: "18055",
		name: "הובלת מנוף כפר סבא - רעננה",
		category: "הובלות",
		basePrice: 420,
		unitLabel: "הובלה",
		supplier: "ח. סבן הובלות (מרצדס מנוף)",
		stockQuantity: 99,
		warehouseLocation: "מרכז תפעול החרש 10",
		preferredWarehouse: "סניף החרש 10 (מרכז לוגיסטי והובלות)",
		description: "הובלת מנוף מרכזית לאזור השרון הקרוב"
	},
	{
		sku: "818050",
		name: "הובלה ללא פריקה (הוד השרון / פלטה)",
		category: "הובלות",
		basePrice: 200,
		unitLabel: "הובלה",
		supplier: "ח. סבן הובלות (איסוזו)",
		stockQuantity: 99,
		warehouseLocation: "מרכז תפעול החרש 10",
		preferredWarehouse: "סניף החרש 10 (מרכז לוגיסטי והובלות)",
		description: "הובלת משאית חלוקה / פלטה ללא מנוף"
	}
];
var lobby_server_exports = /* @__PURE__ */ __exportAll({
	APPS_SCRIPT_ENDPOINT: () => APPS_SCRIPT_ENDPOINT,
	LOGIST_TAB_NAME: () => LOGIST_TAB_NAME,
	MEDIA_TAB_NAME: () => MEDIA_TAB_NAME,
	SABAN_SPREADSHEET_ID: () => SABAN_SPREADSHEET_ID,
	fetchSingleProductBySkuFromSheet: () => fetchSingleProductBySkuFromSheet,
	getConfiguredWhatsappNumber: () => getConfiguredWhatsappNumber,
	getLobbyProductsCached: () => getLobbyProductsCached,
	invalidateLobbyCache: () => invalidateLobbyCache
});
var SABAN_SPREADSHEET_ID = "1FsLseQrKbIj_AvlE6-dW4J12Gr88P3uaoFVBjEcUjsw";
var LOGIST_TAB_NAME = "מילון_לוגיסט";
var MEDIA_TAB_NAME = "מאגר_מדיה";
var ENV_WEBHOOK = process.env["GOOGLE_SHEETS_WEBHOOK_URL"];
var APPS_SCRIPT_ENDPOINT = ENV_WEBHOOK && ENV_WEBHOOK.startsWith("http") ? ENV_WEBHOOK : "https://script.google.com/macros/s/AKfycbxanu62n0on5fxgh2pkFNY-E4x4NwOm9dW6THfvOz11DIIi0kJq2YgvLgg0OAkJJneJ/exec";
function getConfiguredWhatsappNumber() {
	return (process.env["WHATSAPP_ORDER_NUMBER"] || "972508860896").replace(/\D/g, "") || "972508860896";
}
var LOGIST_GVIZ_URL = `https://docs.google.com/spreadsheets/d/${SABAN_SPREADSHEET_ID}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent(LOGIST_TAB_NAME)}`;
var MEDIA_GVIZ_URL = `https://docs.google.com/spreadsheets/d/${SABAN_SPREADSHEET_ID}/gviz/tq?tqx=out:json&sheet=${encodeURIComponent(MEDIA_TAB_NAME)}`;
var CACHE_TTL_MS = 45e3;
var cache = null;
function invalidateLobbyCache() {
	cache = null;
}
function cellText(cell) {
	if (!cell) return "";
	if (cell.v === null || cell.v === void 0) return cell.f ? String(cell.f).trim() : "";
	return String(cell.v).trim();
}
function skuText(cell) {
	if (!cell) return "";
	if (cell.f && String(cell.f).trim()) return normalizeSku(String(cell.f).trim());
	if (cell.v === null || cell.v === void 0) return "";
	return normalizeSku(String(cell.v).trim());
}
function cellNum(cell) {
	if (!cell || cell.v === null || cell.v === void 0) return void 0;
	if (typeof cell.v === "number") return Number.isFinite(cell.v) ? cell.v : void 0;
	const parsed = Number(String(cell.v).replace(/[^\d.-]/g, ""));
	return Number.isFinite(parsed) ? parsed : void 0;
}
function mapWarehouseLabel(raw) {
	const s = (raw || "").trim();
	if (s.includes("1") || s.includes("התלמיד")) return {
		label: "סניף התלמיד 6 (מחסן 1)",
		branchType: "hatalmid"
	};
	return {
		label: "סניף החרש 10 (מחסן 4)",
		branchType: "harash"
	};
}
function parseSlangAndTech(raw) {
	const text = (raw || "").trim();
	if (!text) return {
		slangKeywords: "",
		techSpec: ""
	};
	const urlMatch = text.match(/https?:\/\/[^\s)>"']+/);
	const manufacturerUrl = urlMatch ? urlMatch[0].replace(/[.,;)]+$/, "") : void 0;
	const splitMatch = text.split(/\|\s*(?:מידע טכני|מפרט)\s*:/i);
	const slangKeywords = (splitMatch[0] || "").trim();
	const techRaw = splitMatch.slice(1).join(" | ").trim();
	const coverageMatch = techRaw.match(/כיסוי\s*:\s*([^|]+)/i);
	const appMatch = techRaw.match(/יישום\s*:\s*([^|]+)/i);
	const stdMatch = techRaw.match(/(ת״י\s*[\d\s,/]+|תקן\s*[^\s|,]+)/i);
	const dryMatch = techRaw.match(/(?:ייבוש|התייצבות)\s*:\s*([^|,.]+)/i);
	return {
		slangKeywords,
		techSpec: techRaw,
		...manufacturerUrl ? { manufacturerUrl } : {},
		...coverageMatch?.[1]?.trim() ? { coverageNote: coverageMatch[1].trim() } : {},
		...appMatch?.[1]?.trim() ? { applicationMethod: appMatch[1].trim() } : {},
		...stdMatch?.[1]?.trim() ? { standard: stdMatch[1].trim() } : {},
		...dryMatch?.[1]?.trim() ? { dryingTime: dryMatch[1].trim() } : {}
	};
}
function parseGvizJson(text) {
	const start = text.indexOf("{");
	const end = text.lastIndexOf("}");
	if (start === -1 || end === -1) return null;
	return JSON.parse(text.slice(start, end + 1)).table ?? null;
}
function buildPriceFreeProduct(params) {
	const wh = mapWarehouseLabel(params.warehouseRaw);
	const validRawImg = params.rawImageUrl.startsWith("http") || params.rawImageUrl.startsWith("/") ? params.rawImageUrl : "";
	const imgMeta = resolveProductImageWithMeta(params.sku, validRawImg, params.mediaItems);
	const requiresPalletDeposit = params.deposit.includes("60060") || params.deposit.includes("60002") || params.deposit.includes("משטח");
	return {
		sku: params.sku,
		name: params.name,
		category: params.category || "כללי",
		unitLabel: params.unitLabel || "יחידה",
		brand: "ח. סבן",
		slangKeywords: params.slangKeywords,
		techSpec: params.techSpec,
		...params.manufacturerUrl ? {
			manufacturerUrl: params.manufacturerUrl,
			tdsUrl: params.manufacturerUrl
		} : {},
		deposit: params.deposit,
		...params.deposit !== "ללא" ? { palletDeposit: params.deposit } : {},
		requiresPalletDeposit,
		...typeof params.weightKg === "number" ? {
			unitWeightKg: params.weightKg,
			unitWeight: `${params.weightKg} ק״ג`
		} : { unitWeight: "" },
		preferredWarehouse: wh.label,
		warehouseLocation: wh.label,
		branchType: wh.branchType,
		...params.driver ? { driver: params.driver } : {},
		...params.mediaCode ? { mediaCode: params.mediaCode } : {},
		image: imgMeta.url,
		hasRealImage: imgMeta.hasRealImage,
		...params.videoUrl ? {
			videoUrl: params.videoUrl,
			mediaUrl: params.videoUrl
		} : {},
		marketingPhrase: params.slangKeywords || `${params.name} — אספקה ממחסני ח. סבן`,
		coverageNote: params.coverageNote || params.techSpec || params.slangKeywords || params.name,
		coveragePerUnitM2: 1,
		applicationMethod: params.applicationMethod || "",
		...params.standard ? { standard: params.standard } : {},
		...params.dryingTime ? { dryingTime: params.dryingTime } : {},
		substrates: [],
		companions: [],
		displayDuration: 25,
		isActive: true
	};
}
async function fetchMediaFromGviz() {
	try {
		const res = await fetch(MEDIA_GVIZ_URL, {
			headers: { accept: "text/plain" },
			signal: AbortSignal.timeout(8e3)
		});
		if (!res.ok) return [];
		const table = parseGvizJson(await res.text());
		if (!table?.rows?.length) return [];
		const items = [];
		for (const row of table.rows) {
			const c = row.c || [];
			const mediaCode = cellText(c[0]);
			if (!mediaCode) continue;
			const eventType = cellText(c[1]);
			const lang = cellText(c[2]) || "he";
			const linkedSku = skuText(c[3]);
			const directUrl = cellText(c[4]);
			const startDate = cellText(c[5]) || void 0;
			const endDate = cellText(c[6]) || void 0;
			const priority = cellNum(c[7]) ?? 99;
			const active = isMediaFlagActive(c[8]?.v ?? c[8]?.f ?? false);
			const updatedBy = cellText(c[9]);
			const rawTriggers = cellText(c[10]);
			const normalizedUrl = normalizeMediaUrl(directUrl);
			items.push({
				mediaCode,
				eventType,
				lang,
				linkedSku,
				directUrl,
				normalizedUrl,
				...startDate ? { startDate } : {},
				...endDate ? { endDate } : {},
				priority,
				active,
				updatedBy,
				triggers: parseTriggers(rawTriggers),
				rawTriggers
			});
		}
		return items.filter((item) => isMediaWithinSchedule(item)).sort((a, b) => a.priority - b.priority);
	} catch (err) {
		console.warn("Could not fetch מאגר_מדיה from Google Sheets gviz:", err);
		return [];
	}
}
function mapLogistRowToProduct(row, mediaItems) {
	const c = row.c || [];
	const sku = skuText(c[0]);
	const name = cellText(c[1]);
	if (!sku || !name) return null;
	const category = cellText(c[2]) || "כללי";
	const unitLabel = cellText(c[3]) || "יחידה";
	const slangAndTechRaw = cellText(c[4]);
	const deposit = cellText(c[5]) || cellText(c[13]) || "ללא";
	const weightKg = cellNum(c[6]);
	const rawWarehouse = cellText(c[7]) || cellText(c[12]);
	const driver = cellText(c[8]) || void 0;
	const mediaCode = cellText(c[14]) || void 0;
	const rawImageUrl = cellText(c[15]);
	const rawVideoUrl = cellText(c[16]) || void 0;
	const parsed = parseSlangAndTech(slangAndTechRaw);
	return buildPriceFreeProduct({
		sku,
		name,
		category,
		unitLabel,
		slangKeywords: parsed.slangKeywords,
		techSpec: parsed.techSpec,
		...parsed.manufacturerUrl ? { manufacturerUrl: parsed.manufacturerUrl } : {},
		...parsed.coverageNote ? { coverageNote: parsed.coverageNote } : {},
		...parsed.applicationMethod ? { applicationMethod: parsed.applicationMethod } : {},
		...parsed.standard ? { standard: parsed.standard } : {},
		...parsed.dryingTime ? { dryingTime: parsed.dryingTime } : {},
		deposit,
		...typeof weightKg === "number" ? { weightKg } : {},
		warehouseRaw: rawWarehouse,
		...driver ? { driver } : {},
		...mediaCode ? { mediaCode } : {},
		rawImageUrl,
		...rawVideoUrl ? { videoUrl: rawVideoUrl } : {},
		mediaItems
	});
}
async function fetchProductsFromAppsScript(mediaItems) {
	try {
		const res = await fetch(`${APPS_SCRIPT_ENDPOINT}?action=catalog_json`, {
			redirect: "follow",
			signal: AbortSignal.timeout(4500)
		});
		if (!res.ok) return null;
		const data = await res.json();
		const rawList = Array.isArray(data.products) ? data.products : [];
		if (rawList.length === 0) return null;
		const mapped = [];
		for (const raw of rawList) {
			const sku = normalizeSku(raw["sku"] ?? raw["מק״ט"] ?? "");
			const name = String(raw["name"] ?? raw["שם"] ?? "").trim();
			if (!sku || !name) continue;
			const parsed = parseSlangAndTech(String(raw["slangAndTech"] ?? raw["keywords"] ?? "").trim());
			const deposit = String(raw["deposit"] ?? raw["palletDeposit"] ?? "ללא").trim();
			const rawImage = String(raw["imageUrl"] ?? raw["image"] ?? "").trim();
			const weightKg = Number(raw["weightKg"] ?? raw["unitWeightKg"]) || void 0;
			const driver = raw["driver"] ? String(raw["driver"]) : void 0;
			const mediaCode = raw["mediaCode"] ? String(raw["mediaCode"]) : void 0;
			const videoUrl = raw["videoUrl"] ? String(raw["videoUrl"]) : void 0;
			mapped.push(buildPriceFreeProduct({
				sku,
				name,
				category: String(raw["category"] ?? "כללי").trim(),
				unitLabel: String(raw["unit"] ?? raw["unitLabel"] ?? "יחידה").trim(),
				slangKeywords: String(raw["keywords"] ?? parsed.slangKeywords ?? "").trim(),
				techSpec: String(raw["techSpec"] ?? parsed.techSpec ?? "").trim(),
				...parsed.manufacturerUrl ? { manufacturerUrl: parsed.manufacturerUrl } : {},
				...parsed.coverageNote ? { coverageNote: parsed.coverageNote } : {},
				...parsed.applicationMethod ? { applicationMethod: parsed.applicationMethod } : {},
				...parsed.standard ? { standard: parsed.standard } : {},
				...parsed.dryingTime ? { dryingTime: parsed.dryingTime } : {},
				deposit,
				...typeof weightKg === "number" ? { weightKg } : {},
				warehouseRaw: String(raw["warehouse"] ?? raw["preferredWarehouse"] ?? ""),
				...driver ? { driver } : {},
				...mediaCode ? { mediaCode } : {},
				rawImageUrl: rawImage,
				...videoUrl ? { videoUrl } : {},
				mediaItems
			}));
		}
		return mapped.length > 0 ? mapped : null;
	} catch (err) {
		console.warn("Apps Script catalog_json failed, falling back to GViz:", err);
		return null;
	}
}
async function fetchProductsFromLogistGviz(mediaItems) {
	try {
		const res = await fetch(LOGIST_GVIZ_URL, {
			headers: { accept: "text/plain" },
			signal: AbortSignal.timeout(1e4)
		});
		if (!res.ok) return null;
		const table = parseGvizJson(await res.text());
		if (!table?.rows?.length) return null;
		const products = table.rows.map((row) => mapLogistRowToProduct(row, mediaItems)).filter((p) => p !== null);
		return products.length > 0 ? products : null;
	} catch (err) {
		console.warn("Could not fetch מילון_לוגיסט from Google Sheets gviz:", err);
		return null;
	}
}
async function fetchSingleProductBySkuFromSheet(sku, mediaItems) {
	const cleanSku = normalizeSku(sku);
	if (!cleanSku) return null;
	try {
		const res = await fetch(`${APPS_SCRIPT_ENDPOINT}?action=product_by_sku&sku=${encodeURIComponent(cleanSku)}`, {
			redirect: "follow",
			signal: AbortSignal.timeout(3500)
		});
		if (res.ok) {
			const data = await res.json();
			const raw = data.product || (Array.isArray(data.products) && data.products.length > 0 ? data.products[0] : null);
			if (raw && (raw["sku"] || raw["name"])) {
				const pSku = normalizeSku(raw["sku"] ?? cleanSku);
				const pName = String(raw["name"] ?? "").trim();
				if (pSku && pName) {
					const parsed = parseSlangAndTech(String(raw["slangAndTech"] ?? raw["keywords"] ?? "").trim());
					const deposit = String(raw["deposit"] ?? "ללא").trim();
					const rawImage = String(raw["imageUrl"] ?? raw["image"] ?? "").trim();
					const weightKg = Number(raw["weightKg"]) || void 0;
					const driver = raw["driver"] ? String(raw["driver"]) : void 0;
					const videoUrl = raw["videoUrl"] ? String(raw["videoUrl"]) : void 0;
					return buildPriceFreeProduct({
						sku: pSku,
						name: pName,
						category: String(raw["category"] ?? "כללי").trim(),
						unitLabel: String(raw["unit"] ?? "יחידה").trim(),
						slangKeywords: String(raw["keywords"] ?? parsed.slangKeywords ?? "").trim(),
						techSpec: String(raw["techSpec"] ?? parsed.techSpec ?? "").trim(),
						...parsed.manufacturerUrl ? { manufacturerUrl: parsed.manufacturerUrl } : {},
						...parsed.coverageNote ? { coverageNote: parsed.coverageNote } : {},
						...parsed.applicationMethod ? { applicationMethod: parsed.applicationMethod } : {},
						...parsed.standard ? { standard: parsed.standard } : {},
						...parsed.dryingTime ? { dryingTime: parsed.dryingTime } : {},
						deposit,
						...typeof weightKg === "number" ? { weightKg } : {},
						warehouseRaw: String(raw["warehouse"] ?? ""),
						...driver ? { driver } : {},
						rawImageUrl: rawImage,
						...videoUrl ? { videoUrl } : {},
						mediaItems
					});
				}
			}
		}
	} catch {}
	return null;
}
async function getLobbyProductsCached() {
	const now = Date.now();
	if (cache && now - cache.at < CACHE_TTL_MS && cache.products.length > 0) return cache;
	const media = await fetchMediaFromGviz();
	let source = "apps_script";
	let products = await fetchProductsFromAppsScript(media);
	if (!products || products.length === 0) {
		source = "sheets_gviz";
		products = await fetchProductsFromLogistGviz(media);
	}
	if (!products || products.length === 0) {
		source = "fallback";
		products = PRODUCTS_CATALOG.map((p) => {
			const imgMeta = resolveProductImageWithMeta(p.sku, p.image, media);
			return {
				sku: normalizeSku(p.sku),
				name: p.name,
				category: String(p.category || "כללי"),
				unitLabel: p.unitLabel,
				brand: p.brand || "ח. סבן",
				...p.description ? { description: p.description } : {},
				...p.warehouseLocation ? { warehouseLocation: p.warehouseLocation } : {},
				...p.preferredWarehouse ? { preferredWarehouse: String(p.preferredWarehouse) } : {},
				...p.branchType ? { branchType: p.branchType } : {},
				...typeof p.unitWeightKg === "number" ? { unitWeightKg: p.unitWeightKg } : {},
				...p.unitWeight ? { unitWeight: p.unitWeight } : {},
				...typeof p.requiresPalletDeposit === "boolean" ? { requiresPalletDeposit: p.requiresPalletDeposit } : {},
				...typeof p.palletCapacity === "number" ? { palletCapacity: p.palletCapacity } : {},
				...p.slangKeywords ? { slangKeywords: p.slangKeywords } : {},
				...p.techSpec ? { techSpec: p.techSpec } : {},
				...p.marketingPhrase ? { marketingPhrase: p.marketingPhrase } : {},
				...p.coverageNote ? { coverageNote: p.coverageNote } : {},
				...typeof p.coveragePerUnitM2 === "number" ? { coveragePerUnitM2: p.coveragePerUnitM2 } : {},
				...p.applicationMethod ? { applicationMethod: p.applicationMethod } : {},
				...p.standard ? { standard: p.standard } : {},
				...p.companions ? { companions: p.companions } : {},
				image: imgMeta.url,
				hasRealImage: imgMeta.hasRealImage,
				displayDuration: p.displayDuration || 25,
				isActive: true
			};
		});
	}
	cache = {
		at: now,
		products,
		media,
		source
	};
	return cache;
}
//#endregion
export { resolveProductImage as a, normalizeMediaUrl as i, invalidateLobbyCache as n, __exportAll as o, lobby_server_exports as r, APPS_SCRIPT_ENDPOINT as t };
