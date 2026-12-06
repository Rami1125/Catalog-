// ============================================================================
// Google Apps Script: Saban Smart Signage Unified Gateway (Web App API)
// Version: 4.0.0
// Deploy as Web App: Execute as Me, Anyone has access
// ============================================================================

const ACTIVE_SHEET_ID = "1FsLseQrKbIj_AvlE6-dW4J12Gr88P3uaoFVBjEcUjsw";

function doGet(e) {
  try {
    const action = (e && e.parameter && (e.parameter.action || e.parameter.type)) || "ping";
    if (action === "ping") {
      return jsonResponse({
        status: "success",
        message: "Saban Smart Signage Web App Gateway Active",
        sheetId: ACTIVE_SHEET_ID,
        timestamp: new Date().toISOString(),
      });
    }
    return jsonResponse({ status: "error", message: "Unknown GET action: " + action }, 400);
  } catch (err) {
    return jsonResponse({ status: "error", message: err.toString() }, 500);
  }
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ status: "error", message: "Missing POST payload" }, 400);
    }
    const data = JSON.parse(e.postData.contents);
    const action = data.action || data.type;
    const ss = SpreadsheetApp.openById(ACTIVE_SHEET_ID);

    if (action === "append_order") {
      return handleAppendOrder(ss, data.order || data);
    } else if (action === "update_status") {
      return handleUpdateStatus(ss, data.orderId, data.status, data.note);
    } else if (action === "log_chat") {
      return handleLogChat(ss, data.chat || data);
    } else if (action === "upsert_media") {
      return handleUpsertMedia(ss, data);
    } else if (action === "enrich_product_5steps") {
      return handleEnrichProduct5Steps(ss, data);
    } else {
      return jsonResponse({ status: "error", message: "Unsupported action: " + action }, 400);
    }
  } catch (err) {
    return jsonResponse({ status: "error", message: err.toString() }, 500);
  }
}

function handleAppendOrder(ss, order) {
  let sheet = ss.getSheetByName("הזמנות") || ss.getSheetByName("🚚_הזמנות_סידור");
  if (!sheet) {
    sheet = ss.insertSheet("הזמנות");
    sheet.appendRow([
      "חותמת זמן",
      "מזהה הזמנה",
      "טלפון לקוח",
      "שם לקוח",
      "סניף מוצא",
      "יעד / איסוף",
      "פריטים (JSON)",
      "פקדון בלה",
      "פקדון משטח",
      "שיבוץ",
      "סטטוס",
      "קישור / הערה",
    ]);
  }

  const orderId = order.orderId || Utilities.getUuid().slice(0, 8);
  const rowData = [
    new Date(),
    orderId,
    order.clientNumber || "",
    order.clientName || "",
    order.originWarehouse || "סניף החרש 10",
    order.destinationAddress || "איסוף עצמי",
    JSON.stringify(order.items || []),
    Number(order.bigBagDeposits || 0),
    Number(order.palletDeposits || 0),
    order.assignedDriver || "איסוף עצמי",
    order.status || "נקלטה",
    order.wazeLink || order.note || "",
  ];

  sheet.appendRow(rowData);
  return jsonResponse({ status: "success", orderId: orderId, timestamp: new Date().toISOString() });
}

function handleUpdateStatus(ss, orderId, status, note) {
  const sheet = ss.getSheetByName("הזמנות") || ss.getSheetByName("🚚_הזמנות_סידור");
  if (!sheet) return jsonResponse({ status: "error", message: "Orders sheet not found" }, 404);

  const values = sheet.getDataRange().getValues();
  for (let i = 1; i < values.length; i++) {
    if (String(values[i][1]) === String(orderId)) {
      sheet.getRange(i + 1, 11).setValue(status);
      if (note) sheet.getRange(i + 1, 12).setValue(note);
      return jsonResponse({ status: "success", updatedRow: i + 1, status: status });
    }
  }
  return jsonResponse({ status: "error", message: "Order ID not found: " + orderId }, 404);
}

function handleLogChat(ss, chat) {
  let sheet = ss.getSheetByName("לוג_שיחות") || ss.getSheetByName("לוג_מערכת");
  if (!sheet) {
    sheet = ss.insertSheet("לוג_שיחות");
    sheet.appendRow(["חותמת זמן", "מק\"ט", "שם מוצר", "סניף", "שאילתת לקוח", "תשובת נועה", "כמות", "שודר"]);
  }

  sheet.appendRow([
    new Date(),
    chat.sku || "",
    chat.productName || "",
    chat.branch || "",
    chat.question || "",
    chat.answer || "",
    Number(chat.quantity || 0),
    chat.dispatched ? "כן" : "לא",
  ]);

  return jsonResponse({ status: "success", loggedAt: new Date().toISOString() });
}

function handleUpsertMedia(ss, payload) {
  let sheet = ss.getSheetByName("מאגר_מדיה");
  if (!sheet) {
    sheet = ss.insertSheet("מאגר_מדיה");
    sheet.appendRow([
      "קוד_מדיה",
      "סוג_אירוע",
      "שפה",
      "מק\"ט_מקושר",
      "קישור_ישיר_לקובץ",
      "תאריך_התחלה",
      "תאריך_סיום",
      "עדיפות",
      "פעיל",
      "טקסט_ללוגו",
      "הערה",
    ]);
  }

  const sku = String(payload.sku || payload.linkedSku || "").trim();
  const mediaCode = String(payload.mediaCode || (sku ? "SKU_" + sku : "")).trim();
  const directUrl = String(payload.imageUrl || payload.directUrl || payload.videoUrl || "").trim();
  if (!mediaCode && !sku) {
    return jsonResponse({ status: "error", message: "Missing sku or mediaCode" }, 400);
  }

  const values = sheet.getDataRange().getValues();
  let matchedRow = -1;
  for (let i = 1; i < values.length; i++) {
    const rowCode = String(values[i][0] || "").trim();
    const rowSku = String(values[i][3] || "").trim();
    if ((mediaCode && rowCode === mediaCode) || (sku && rowSku === sku)) {
      matchedRow = i + 1;
      break;
    }
  }

  const rowValues = [
    mediaCode || "SKU_" + sku,
    payload.eventType || "מוצר",
    payload.lang || "he",
    sku,
    directUrl,
    payload.startDate || "",
    payload.endDate || "",
    Number(payload.priority || 1),
    payload.active === false ? "FALSE" : "TRUE",
    payload.textLogo || "",
    payload.note || payload.updatedBy || "",
  ];

  if (matchedRow > 0) {
    sheet.getRange(matchedRow, 1, 1, rowValues.length).setValues([rowValues]);
    return jsonResponse({ status: "success", updatedRow: matchedRow, mediaCode: rowValues[0] });
  } else {
    sheet.appendRow(rowValues);
    return jsonResponse({ status: "success", inserted: true, mediaCode: rowValues[0] });
  }
}

function handleEnrichProduct5Steps(ss, payload) {
  const sheet = ss.getSheetByName("מילון_לוגיסט") || ss.getSheetByName("מילון_לוגסטי");
  if (!sheet) {
    return jsonResponse({ status: "error", message: "Sheet מילון_לוגיסט not found" }, 404);
  }

  const targetSku = String(payload.sku || "").trim();
  const enrichedText = String(payload.enrichedText || "").trim();
  const weightKg = Number(payload.weightKg);
  const complementarySkus = Array.isArray(payload.complementarySkus)
    ? payload.complementarySkus.join(", ")
    : "";
  const updatedBy = String(payload.updatedBy || "ראמי מסארווה").trim();

  if (!targetSku || !enrichedText) {
    return jsonResponse({ status: "error", message: "Missing sku or enrichedText" }, 400);
  }

  const values = sheet.getDataRange().getValues();
  let matchedRow = -1;
  for (let i = 1; i < values.length; i++) {
    const rowSku = String(values[i][0] || "").trim();
    if (rowSku === targetSku) {
      matchedRow = i + 1;
      break;
    }
  }

  if (matchedRow === -1) {
    return jsonResponse({ status: "error", message: "SKU not found: " + targetSku }, 404);
  }

  // Column E (5): סלנג ומילות מפתח לנרמול AI | Column G (7): משקל יח' (ק"ג)
  // Column P (16): imageUrl | Column Q (17): videoUrl
  sheet.getRange(matchedRow, 5).setValue(enrichedText);
  if (isFinite(weightKg) && weightKg > 0) {
    sheet.getRange(matchedRow, 7).setValue(weightKg);
  }
  const imageUrl = String(payload.imageUrl || "").trim();
  const videoUrl = String(payload.videoUrl || "").trim();
  if (imageUrl) {
    sheet.getRange(matchedRow, 16).setValue(imageUrl);
  }
  if (videoUrl) {
    sheet.getRange(matchedRow, 17).setValue(videoUrl);
  }

  return jsonResponse({
    status: "success",
    updatedRow: matchedRow,
    sku: targetSku,
    weightKg: isFinite(weightKg) ? weightKg : null,
    complementarySkus: complementarySkus,
    imageUrl: imageUrl || null,
    videoUrl: videoUrl || null,
    updatedBy: updatedBy,
    updatedAt: new Date().toISOString(),
  });
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
