//#region node_modules/.nitro/vite/services/ssr/assets/sku-40cqd6ri.js
function normalizeSku(raw) {
	if (raw === null || raw === void 0) return "";
	let str = String(raw);
	try {
		str = decodeURIComponent(str);
	} catch {}
	return str.replace(/[\u200E\u200F\u202A-\u202E]/g, "").trim().replace(/^SKU[_-]?/i, "").replace(/^#/, "").trim();
}
function skusMatch(a, b) {
	const na = normalizeSku(a).toLowerCase();
	const nb = normalizeSku(b).toLowerCase();
	if (!na || !nb) return false;
	if (na === nb) return true;
	if (/^\d+$/.test(na) && /^\d+$/.test(nb)) return na.replace(/^0+/, "") === nb.replace(/^0+/, "");
	return false;
}
function findProduct(products, sku) {
	const target = normalizeSku(sku);
	if (!target) return void 0;
	return products.find((p) => skusMatch(p.sku, target));
}
function stripUrlsAndPrices(text) {
	return text.replace(/https?:\/\/[^\s)]+/gi, "").replace(/\d[\d,.\s]*₪/g, "").replace(/₪/g, "").replace(/מחיר[^|,.]*[|,.]?/gi, "").replace(/[()]/g, " ").replace(/\s+/g, " ").trim();
}
/**
* Extracts a concise, high-impact 1-2 sentence marketing phrase (<=110 chars)
* for 1920x1080 Kiosk slides, preferring content after "מידע טכני:".
*/
function extractKioskMarketingPhrase(product) {
	const candidate = stripUrlsAndPrices((product.techSpec || "").replace(/^.*?מידע טכני\s*:\s*/i, "").trim() || product.marketingPhrase || product.coverageNote || "");
	if (candidate && candidate.length >= 10) {
		if (candidate.length <= 110) return candidate;
		const cut = candidate.slice(0, 108);
		const lastSpace = cut.lastIndexOf(" ");
		return `${(lastSpace > 55 ? cut.slice(0, lastSpace) : cut).trim()}…`;
	}
	const branchLabel = product.branchType === "hatalmid" ? "באולם התלמיד 6" : "במחסן החרש 10";
	return `${product.name} לביצוע מקצועי ועמיד באתר. זמין לאיסוף מהיר ${branchLabel}.`.slice(0, 110);
}
/**
* Builds 3 rotating, product-specific 1-2 sentence marketing slogan cards split into
* staggered visual segments (headline, body, accent) — completely button-free & price-free.
*/
function extractProductMarketingSlogans(product) {
	const branchShort = product.branchType === "hatalmid" ? "סניף התלמיד 6 (מחסן 1)" : "סניף החרש 10 (מחסן 4)";
	const cleanTech = stripUrlsAndPrices(product.techSpec || "");
	const cleanCoverage = stripUrlsAndPrices(product.coverageNote || "");
	const cleanMethod = stripUrlsAndPrices(product.applicationMethod || "");
	const cleanStd = stripUrlsAndPrices(product.standard || "");
	const cleanSlang = stripUrlsAndPrices((product.slangKeywords || "").split("|")[0] || "").split(/[,،]+/).map((s) => s.trim()).filter((s) => s.length >= 3).slice(0, 3).join(" · ");
	const sentence1Body = cleanTech && cleanTech.length >= 12 ? cleanTech.slice(0, 118) : cleanCoverage && cleanCoverage !== product.name ? cleanCoverage.slice(0, 118) : `פתרון ${product.category || "בנייה"} מתקדם לעבודה מדויקת בשטח וגימור אמין לאורך זמן.`;
	const slogan1 = {
		id: `${product.sku}-perf`,
		badge: cleanStd ? `תקן מקצועי · ${cleanStd}` : `${product.category || "מפרט מקצועי"}`,
		headlineSegment: `${product.name} — ביצועים מדויקים בכל יישום.`,
		bodySegment: sentence1Body,
		accentSegment: product.unitWeight ? `אריזת ${product.unitWeight} זמינה מיידית ${branchShort}` : `מפרט מקצועי מוכן להעמסה ב${branchShort}`
	};
	const methodNote = cleanMethod || (product.dryingTime ? `זמן ייבוש ${product.dryingTime}` : "") || (cleanSlang ? `מוכר בשטח כ: ${cleanSlang}` : "");
	const slogan2 = {
		id: `${product.sku}-site`,
		badge: "יתרון קבלנים בשטח",
		headlineSegment: methodNote ? `${methodNote} — עבודה רציפה ללא עיכובים.` : `יציבות חומר גבוהה והיצמדות חזקה לתשתית.`,
		bodySegment: `נבחר על ידי קבלנים ומבצעים לתוצאה נקייה, חסכונית ועמידה בתנאי אקלים מאתגרים.`,
		accentSegment: `אספקה מיידית ב${product.unitLabel} · מק״ט ${product.sku}`
	};
	const companionNames = (product.companions || []).map((c) => c.name).filter(Boolean).slice(0, 2).join(" ו-");
	return [
		slogan1,
		slogan2,
		{
			id: `${product.sku}-system`,
			badge: "שילוב מערכת ואספקה",
			headlineSegment: companionNames ? `לשלמות המערכת מומלץ לשלב עם ${companionNames}.` : `מלאי שוטף ממוחשב וזמינות מלאה לאיסוף מהיר מהמגרש.`,
			bodySegment: `סרוק את ברקוד המוצר לחישוב מדויק לפי מ״ר בתוספת 10% פחת ולהכנה מוקדמת בדלפק.`,
			accentSegment: `${branchShort} · הזמנה מהירה ללא המתנה`
		}
	];
}
function isValidKioskProduct(product) {
	if (!product || product.isActive === false) return false;
	if (!normalizeSku(product.sku) || !product.name?.trim()) return false;
	if (/^\s*(error|undefined|null|#n\/a|#ref!)\s*$/i.test(product.name)) return false;
	const img = (product.image || "").trim();
	if (!img || img.includes("undefined")) return false;
	return true;
}
//#endregion
export { normalizeSku as a, isValidKioskProduct as i, extractProductMarketingSlogans as n, findProduct as r, extractKioskMarketingPhrase as t };
