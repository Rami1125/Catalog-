// ============================================================================
// Firestore + Local Cache Sync for Product Enrichment, Relationships & Rollback History
// Named DB via firebaseClient.ts · Admin-scoped RBAC · Strict Quota Discipline
// ============================================================================

import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  type Unsubscribe,
} from "firebase/firestore";
import { getFirebaseServices, handleFirestoreError, OperationType } from "@/lib/firebaseClient";
import { makeRelationshipId } from "@/lib/product-relationships";
import { normalizeSku } from "@/lib/sku";
import type {
  EnrichmentHistoryEntry,
  EnrichmentScoreComponentKey,
  EnrichmentSnapshot,
  EnrichmentWorkflowStatus,
  GroundingSource,
  ProductCloudEnrichmentDoc,
  ProductMediaAndDocs,
  ProductRelationship,
  SalesEngineLayer,
  VerificationStatus,
} from "@/types/enrichment";

const LOCAL_ENRICH_CACHE_KEY = "SABAN_ENRICHMENT_CLOUD_FALLBACK_V1";

export const ENRICHMENT_COLLECTION = "product_enrichment";
export const RELATIONSHIPS_COLLECTION = "product_relationships";
export const HISTORY_COLLECTION = "enrichment_history";

interface LocalFallbackState {
  docsBySku: Record<string, ProductCloudEnrichmentDoc>;
  relationships: Record<string, ProductRelationship>;
  history: EnrichmentHistoryEntry[];
}

export function loadLocalEnrichmentState(): LocalFallbackState {
  if (typeof window === "undefined") {
    return { docsBySku: {}, relationships: {}, history: [] };
  }
  try {
    const raw = window.localStorage.getItem(LOCAL_ENRICH_CACHE_KEY);
    if (!raw) return { docsBySku: {}, relationships: {}, history: [] };
    const parsed = JSON.parse(raw) as Partial<LocalFallbackState>;
    return {
      docsBySku: parsed.docsBySku || {},
      relationships: parsed.relationships || {},
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, 80) : [],
    };
  } catch {
    return { docsBySku: {}, relationships: {}, history: [] };
  }
}

export function persistLocalEnrichmentState(state: LocalFallbackState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      LOCAL_ENRICH_CACHE_KEY,
      JSON.stringify({
        docsBySku: state.docsBySku,
        relationships: state.relationships,
        history: state.history.slice(0, 80),
      }),
    );
  } catch {
    // Ignore storage quota errors
  }
}

function toSafeDocId(raw: string): string {
  const cleaned = normalizeSku(raw).replace(/[^a-zA-Z0-9_-]/g, "_");
  return cleaned.slice(0, 120) || "unknown";
}

function asIsoString(val: unknown): string {
  if (typeof val === "string") return val;
  if (
    val &&
    typeof val === "object" &&
    "toDate" in val &&
    typeof (val as { toDate: () => Date }).toDate === "function"
  ) {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  return "";
}

export function subscribeEnrichmentWorkspace(params: {
  onDocs: (docsBySku: Record<string, ProductCloudEnrichmentDoc>) => void;
  onRelationships: (relsByBaseSku: Record<string, ProductRelationship[]>) => void;
  onHistory: (entries: EnrichmentHistoryEntry[]) => void;
  onError?: (err: string) => void;
}): Unsubscribe {
  const services = getFirebaseServices();
  const user = services?.auth.currentUser;
  if (!services || !user || !user.emailVerified) {
    return () => {};
  }

  const docsUnsub = onSnapshot(
    query(collection(services.db, ENRICHMENT_COLLECTION), limit(450)),
    (snap) => {
      const next: Record<string, ProductCloudEnrichmentDoc> = {};
      for (const d of snap.docs) {
        const data = d.data() as Record<string, unknown>;
        const sku = normalizeSku(data["sku"] || d.id);
        if (!sku) continue;
        const rawMediaAndDocs = (data["mediaAndDocs"] as ProductMediaAndDocs) || {
          imageUrl: "",
          videoUrl: "",
          technicalSheetUrl: "",
          installationGuideUrl: "",
          sourceDomain: "",
          verifiedAt: "",
        };
        next[sku] = {
          sku,
          officialName: String(data["officialName"] || ""),
          manufacturer: String(data["manufacturer"] || ""),
          ...(rawMediaAndDocs.commercialAltName
            ? { commercialAltName: String(rawMediaAndDocs.commercialAltName) }
            : {}),
          ...(rawMediaAndDocs.officialProductPageUrl
            ? { officialProductPageUrl: String(rawMediaAndDocs.officialProductPageUrl) }
            : {}),
          mediaAndDocs: rawMediaAndDocs,
          verificationStatus: (data["verificationStatus"] as VerificationStatus) || "UNVERIFIED",
          workflowStatus: (data["workflowStatus"] as EnrichmentWorkflowStatus) || "DRAFT",
          notApplicableFields: Array.isArray(data["notApplicableFields"])
            ? (data["notApplicableFields"] as EnrichmentScoreComponentKey[])
            : [],
          ...(rawMediaAndDocs.notApplicableJustifications
            ? {
                notApplicableJustifications: rawMediaAndDocs.notApplicableJustifications,
              }
            : {}),
          ...(rawMediaAndDocs.fieldAuditRecords
            ? { fieldAuditRecords: rawMediaAndDocs.fieldAuditRecords }
            : {}),
          weightKg: Number(data["weightKg"]) || 0,
          enrichedText: String(data["enrichedText"] || ""),
          groundingSources: Array.isArray(data["groundingSources"])
            ? (data["groundingSources"] as GroundingSource[])
            : [],
          ...(data["salesEngine"] ? { salesEngine: data["salesEngine"] as SalesEngineLayer } : {}),
          lastVerifiedAt: String(data["lastVerifiedAt"] || ""),
          updatedAt: asIsoString(data["updatedAt"]),
          updatedByUid: String(data["updatedByUid"] || ""),
          updatedByEmail: String(data["updatedByEmail"] || ""),
        };
      }
      params.onDocs(next);
    },
    (err) => {
      params.onError?.(err.message);
    },
  );

  const relsUnsub = onSnapshot(
    query(collection(services.db, RELATIONSHIPS_COLLECTION), limit(500)),
    (snap) => {
      const grouped: Record<string, ProductRelationship[]> = {};
      for (const d of snap.docs) {
        const data = d.data() as Record<string, unknown>;
        const baseSku = normalizeSku(data["base_sku"]);
        const relSku = normalizeSku(data["related_sku"]);
        if (!baseSku || !relSku) continue;
        const rel: ProductRelationship = {
          id: d.id,
          base_sku: baseSku,
          related_sku: relSku,
          related_name: String(data["related_name"] || ""),
          relationship_type:
            (data["relationship_type"] as ProductRelationship["relationship_type"]) ||
            "COMPLEMENTARY",
          relationship_reason: String(data["relationship_reason"] || ""),
          application_condition: String(data["application_condition"] || ""),
          manufacturer_source: String(data["manufacturer_source"] || ""),
          technical_document_source: String(data["technical_document_source"] || ""),
          confidence_score: Number(data["confidence_score"]) || 0,
          verification_status: (data["verification_status"] as VerificationStatus) || "UNVERIFIED",
          last_verified_at: String(data["last_verified_at"] || ""),
        };
        const arr = grouped[baseSku] || [];
        arr.push(rel);
        grouped[baseSku] = arr;
      }
      params.onRelationships(grouped);
    },
    (err) => {
      params.onError?.(err.message);
    },
  );

  const histUnsub = onSnapshot(
    query(collection(services.db, HISTORY_COLLECTION), orderBy("createdAt", "desc"), limit(60)),
    (snap) => {
      const items: EnrichmentHistoryEntry[] = [];
      for (const d of snap.docs) {
        const data = d.data() as Record<string, unknown>;
        items.push({
          id: d.id,
          sku: normalizeSku(data["sku"]),
          action: (data["action"] as EnrichmentHistoryEntry["action"]) || "save",
          actorUid: String(data["actorUid"] || ""),
          actorEmail: String(data["actorEmail"] || ""),
          actorName: String(data["actorName"] || ""),
          note: String(data["note"] || ""),
          previousSnapshot: data["previousSnapshot"] as EnrichmentSnapshot,
          newSnapshot: data["newSnapshot"] as EnrichmentSnapshot,
          createdAt: asIsoString(data["createdAt"]) || new Date().toISOString(),
        });
      }
      params.onHistory(items);
    },
    (err) => {
      params.onError?.(err.message);
    },
  );

  return () => {
    docsUnsub();
    relsUnsub();
    histUnsub();
  };
}

export async function saveProductEnrichmentToCloud(params: {
  docData: ProductCloudEnrichmentDoc;
  existingDoc?: ProductCloudEnrichmentDoc;
  relationships: ProductRelationship[];
  previousSnapshot: EnrichmentSnapshot;
  action: "save" | "approve" | "reject" | "rollback";
  actorName: string;
  note?: string;
  forceOverwriteVerified?: boolean;
}): Promise<{ syncedToFirestore: boolean; historyEntry: EnrichmentHistoryEntry }> {
  const {
    docData,
    existingDoc,
    relationships,
    previousSnapshot,
    action,
    actorName,
    note = "",
    forceOverwriteVerified = false,
  } = params;

  // Guard: Never overwrite VERIFIED state with UNVERIFIED automatically
  const safeDoc: ProductCloudEnrichmentDoc =
    !forceOverwriteVerified &&
    existingDoc?.verificationStatus === "VERIFIED" &&
    docData.verificationStatus === "UNVERIFIED"
      ? {
          ...docData,
          verificationStatus: existingDoc.verificationStatus,
          lastVerifiedAt: existingDoc.lastVerifiedAt,
        }
      : docData;

  const docId = toSafeDocId(safeDoc.sku);
  const nowIso = new Date().toISOString();
  const services = getFirebaseServices();
  const user = services?.auth.currentUser;

  const newSnapshot: EnrichmentSnapshot = {
    weightKg: safeDoc.weightKg,
    enrichedText: safeDoc.enrichedText,
    imageUrl: safeDoc.mediaAndDocs.imageUrl,
    videoUrl: safeDoc.mediaAndDocs.videoUrl,
    technicalSheetUrl: safeDoc.mediaAndDocs.technicalSheetUrl,
    installationGuideUrl: safeDoc.mediaAndDocs.installationGuideUrl,
    manufacturer: safeDoc.manufacturer,
    sourceDomain: safeDoc.mediaAndDocs.sourceDomain,
    verificationStatus: safeDoc.verificationStatus,
    workflowStatus: safeDoc.workflowStatus,
    notApplicableFields: safeDoc.notApplicableFields,
    complementarySkus: relationships.map((r) => r.related_sku),
    relationships,
    ...(safeDoc.salesEngine ? { salesEngine: safeDoc.salesEngine } : {}),
  };

  const historyId = `${docId}_${Date.now().toString(36)}`;
  const historyEntry: EnrichmentHistoryEntry = {
    id: historyId,
    sku: safeDoc.sku,
    action,
    actorUid: user?.uid || "pin-admin",
    actorEmail: user?.email || "admin@h-saban.local",
    actorName: actorName || "ראמי מסארווה",
    note,
    previousSnapshot,
    newSnapshot,
    createdAt: nowIso,
  };

  // Always update local fallback cache synchronously
  const local = loadLocalEnrichmentState();
  local.docsBySku[safeDoc.sku] = {
    ...safeDoc,
    updatedAt: nowIso,
    updatedByUid: user?.uid || "pin-admin",
    updatedByEmail: user?.email || "admin@h-saban.local",
  };
  for (const rel of relationships) {
    const relId = toSafeDocId(makeRelationshipId(rel.base_sku, rel.related_sku));
    local.relationships[relId] = { ...rel, id: relId };
  }
  local.history = [historyEntry, ...local.history].slice(0, 80);
  persistLocalEnrichmentState(local);

  if (!services || !user || !user.emailVerified) {
    return { syncedToFirestore: false, historyEntry };
  }

  // Write main enrichment document (preserving immutable createdAt on update)
  try {
    const enrichRef = doc(services.db, ENRICHMENT_COLLECTION, docId);
    const existingSnap = await getDoc(enrichRef);
    const existingCreatedAt = existingSnap.exists()
      ? (existingSnap.data()?.["createdAt"] ?? serverTimestamp())
      : serverTimestamp();
    await setDoc(
      enrichRef,
      {
        sku: safeDoc.sku,
        officialName: safeDoc.officialName.slice(0, 240),
        manufacturer: safeDoc.manufacturer.slice(0, 120),
        mediaAndDocs: {
          imageUrl: safeDoc.mediaAndDocs.imageUrl.slice(0, 1000),
          videoUrl: safeDoc.mediaAndDocs.videoUrl.slice(0, 1000),
          technicalSheetUrl: safeDoc.mediaAndDocs.technicalSheetUrl.slice(0, 1000),
          installationGuideUrl: safeDoc.mediaAndDocs.installationGuideUrl.slice(0, 1000),
          sourceDomain: safeDoc.mediaAndDocs.sourceDomain.slice(0, 160),
          verifiedAt: safeDoc.mediaAndDocs.verifiedAt.slice(0, 64),
          ...(safeDoc.officialProductPageUrl || safeDoc.mediaAndDocs.officialProductPageUrl
            ? {
                officialProductPageUrl: (
                  safeDoc.officialProductPageUrl ||
                  safeDoc.mediaAndDocs.officialProductPageUrl ||
                  ""
                ).slice(0, 1000),
              }
            : {}),
          ...(safeDoc.commercialAltName || safeDoc.mediaAndDocs.commercialAltName
            ? {
                commercialAltName: (
                  safeDoc.commercialAltName ||
                  safeDoc.mediaAndDocs.commercialAltName ||
                  ""
                ).slice(0, 200),
              }
            : {}),
          ...(safeDoc.notApplicableJustifications ||
          safeDoc.mediaAndDocs.notApplicableJustifications
            ? {
                notApplicableJustifications:
                  safeDoc.notApplicableJustifications ||
                  safeDoc.mediaAndDocs.notApplicableJustifications,
              }
            : {}),
          ...(safeDoc.fieldAuditRecords || safeDoc.mediaAndDocs.fieldAuditRecords
            ? {
                fieldAuditRecords:
                  safeDoc.fieldAuditRecords || safeDoc.mediaAndDocs.fieldAuditRecords,
              }
            : {}),
        },
        verificationStatus: safeDoc.verificationStatus,
        workflowStatus: safeDoc.workflowStatus,
        notApplicableFields: safeDoc.notApplicableFields.slice(0, 12),
        weightKg: safeDoc.weightKg,
        enrichedText: safeDoc.enrichedText.slice(0, 8000),
        groundingSources: safeDoc.groundingSources.slice(0, 12),
        ...(safeDoc.salesEngine ? { salesEngine: safeDoc.salesEngine } : {}),
        lastVerifiedAt: safeDoc.lastVerifiedAt.slice(0, 64),
        updatedByUid: user.uid,
        updatedByEmail: (user.email || "").slice(0, 160),
        createdAt: existingCreatedAt,
        updatedAt: serverTimestamp(),
      },
      { merge: false },
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${ENRICHMENT_COLLECTION}/${docId}`);
  }

  // Write verified/updated relationships (preserving immutable createdAt on update)
  for (const rel of relationships) {
    const relId = toSafeDocId(makeRelationshipId(rel.base_sku, rel.related_sku));
    try {
      const relRef = doc(services.db, RELATIONSHIPS_COLLECTION, relId);
      const relSnap = await getDoc(relRef);
      const relCreatedAt = relSnap.exists()
        ? (relSnap.data()?.["createdAt"] ?? serverTimestamp())
        : serverTimestamp();
      await setDoc(
        relRef,
        {
          base_sku: normalizeSku(rel.base_sku),
          related_sku: normalizeSku(rel.related_sku),
          related_name: rel.related_name.slice(0, 240),
          relationship_type: rel.relationship_type,
          relationship_reason: rel.relationship_reason.slice(0, 400),
          application_condition: rel.application_condition.slice(0, 400),
          manufacturer_source: rel.manufacturer_source.slice(0, 200),
          technical_document_source: rel.technical_document_source.slice(0, 1000),
          confidence_score: Math.max(0, Math.min(100, Math.round(rel.confidence_score))),
          verification_status: rel.verification_status,
          last_verified_at: rel.last_verified_at.slice(0, 64),
          updatedByUid: user.uid,
          createdAt: relCreatedAt,
          updatedAt: serverTimestamp(),
        },
        { merge: false },
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `${RELATIONSHIPS_COLLECTION}/${relId}`);
    }
  }

  // Append immutable history entry
  try {
    await setDoc(doc(services.db, HISTORY_COLLECTION, historyId), {
      sku: historyEntry.sku,
      action: historyEntry.action,
      actorUid: user.uid,
      actorEmail: (user.email || "").slice(0, 160),
      actorName: historyEntry.actorName.slice(0, 120),
      note: historyEntry.note.slice(0, 400),
      previousSnapshot: historyEntry.previousSnapshot,
      newSnapshot: historyEntry.newSnapshot,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `${HISTORY_COLLECTION}/${historyId}`);
  }

  return { syncedToFirestore: true, historyEntry };
}

export async function removeRelationshipFromCloud(
  baseSku: string,
  relatedSku: string,
): Promise<void> {
  const relId = toSafeDocId(makeRelationshipId(baseSku, relatedSku));
  const local = loadLocalEnrichmentState();
  delete local.relationships[relId];
  persistLocalEnrichmentState(local);

  const services = getFirebaseServices();
  const user = services?.auth.currentUser;
  if (!services || !user || !user.emailVerified) return;

  try {
    await deleteDoc(doc(services.db, RELATIONSHIPS_COLLECTION, relId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${RELATIONSHIPS_COLLECTION}/${relId}`);
  }
}
