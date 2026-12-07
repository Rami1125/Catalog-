import {
  doc,
  getDoc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";

import { getFirebaseServices, handleFirestoreError, OperationType } from "./firebaseClient";
import {
  DEFAULT_SIGNAGE_STUDIO_CONFIG,
  mergeSignageStudioConfig,
  saveStoredSignageStudioConfig,
  type SignageStudioConfig,
} from "./signageConfig";

export const SIGNAGE_CONFIG_COLLECTION = "signage_config";
export const SIGNAGE_CONFIG_DOC_ID = "main";
const SIGNAGE_CONFIG_PATH = `${SIGNAGE_CONFIG_COLLECTION}/${SIGNAGE_CONFIG_DOC_ID}`;

function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value !== null && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return value;
}

function parseTimestampIso(raw: unknown): string {
  if (raw instanceof Timestamp) {
    return raw.toDate().toISOString();
  }
  if (raw && typeof raw === "object" && "toDate" in raw && typeof raw.toDate === "function") {
    try {
      return (raw.toDate() as Date).toISOString();
    } catch {
      return new Date().toISOString();
    }
  }
  if (typeof raw === "string" && raw.trim()) {
    return raw;
  }
  return DEFAULT_SIGNAGE_STUDIO_CONFIG.updatedAt;
}

export function fromFirestoreSignageDoc(
  data: Record<string, unknown> | undefined,
): SignageStudioConfig | null {
  if (!data) return null;
  const updatedAt = parseTimestampIso(data["updatedAt"]);
  return mergeSignageStudioConfig({
    ...(data as Partial<SignageStudioConfig>),
    updatedAt,
  });
}

function sanitizeOverridesMap(
  raw: Record<string, string> | undefined,
  maxEntries = 500,
): Record<string, string> {
  if (!raw || typeof raw !== "object") return {};
  const entries = Object.entries(raw)
    .filter(([k, v]) => k.trim().length > 0 && typeof v === "string" && v.trim().length > 0)
    .slice(0, maxEntries);
  return Object.fromEntries(entries);
}

function buildFirestorePayload(config: SignageStudioConfig, updatedByEmail: string) {
  const cleanPromoCards = stripUndefinedDeep(
    (config.promoCards || []).slice(0, 50).map((card) => ({
      ...card,
      linkedSku: card.linkedSku || "",
    })),
  );

  // Strip ephemeral browser blob: URLs before pushing to cloud so TVs never receive broken links
  const cleanVideos = stripUndefinedDeep(
    (config.videos || [])
      .filter((v) => !v.videoSrc.startsWith("blob:"))
      .slice(0, 100)
      .map((v) => ({
        ...v,
        subtitle: v.subtitle || "",
        posterSrc: v.posterSrc || "/saban-builders.jpg",
        branch: v.branch || "סניף החרש 10 & התלמיד 6",
        sourceType: v.sourceType || "local",
        fallbackSrc: v.fallbackSrc || "/videos/saban-builders.mp4",
      })),
  );

  return {
    version: Math.max(1, Math.min(100, Math.round(config.version || 1))),
    updatedByEmail: updatedByEmail.slice(0, 160),
    productDurationSec: Math.max(5, Math.min(120, Number(config.productDurationSec) || 20)),
    videoDurationSec: Math.max(4, Math.min(120, Number(config.videoDurationSec) || 12)),
    videoIntervalSlides: Math.max(1, Math.min(20, Math.round(config.videoIntervalSlides || 3))),
    enableVideoInterludes: Boolean(config.enableVideoInterludes),
    autoplayProductVideo: Boolean(config.autoplayProductVideo),
    videoAudioMuted: Boolean(config.videoAudioMuted),
    enterEffect: (config.enterEffect || "slide-push").slice(0, 40),
    exitEffect: (config.exitEffect || "exit-slide-out").slice(0, 40),
    productOfTheMonth: stripUndefinedDeep({
      ...DEFAULT_SIGNAGE_STUDIO_CONFIG.productOfTheMonth,
      ...(config.productOfTheMonth || {}),
      imageUrl: config.productOfTheMonth?.imageUrl || "",
      videoUrl: config.productOfTheMonth?.videoUrl || "",
    }),
    promoCards: cleanPromoCards,
    productVideoOverrides: sanitizeOverridesMap(config.productVideoOverrides),
    productImageOverrides: sanitizeOverridesMap(config.productImageOverrides),
    videos: cleanVideos,
  };
}

export async function readSignageConfigFromFirestore(): Promise<SignageStudioConfig | null> {
  const services = getFirebaseServices();
  if (!services) return null;

  try {
    const snap = await getDoc(doc(services.db, SIGNAGE_CONFIG_COLLECTION, SIGNAGE_CONFIG_DOC_ID));
    if (!snap.exists()) return null;
    return fromFirestoreSignageDoc(snap.data() as Record<string, unknown>);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, SIGNAGE_CONFIG_PATH);
  }
}

export function subscribeSignageConfig(
  onUpdate: (config: SignageStudioConfig) => void,
  onError?: (err: Error) => void,
): () => void {
  const services = getFirebaseServices();
  if (!services) return () => {};

  const docRef = doc(services.db, SIGNAGE_CONFIG_COLLECTION, SIGNAGE_CONFIG_DOC_ID);
  return onSnapshot(
    docRef,
    (snap) => {
      if (!snap.exists()) return;
      const parsed = fromFirestoreSignageDoc(snap.data() as Record<string, unknown>);
      if (parsed) {
        saveStoredSignageStudioConfig(parsed, parsed.updatedAt);
        onUpdate(parsed);
      }
    },
    (err) => {
      if (onError) {
        onError(err);
      } else {
        try {
          handleFirestoreError(err, OperationType.GET, SIGNAGE_CONFIG_PATH);
        } catch {
          // Do not crash unattended signage screens
        }
      }
    },
  );
}

export async function saveSignageConfigToFirestore(
  config: SignageStudioConfig,
): Promise<{ savedOnline: boolean; config: SignageStudioConfig; reason?: string }> {
  const services = getFirebaseServices();
  if (!services) {
    return { savedOnline: false, config, reason: "no_browser_firebase" };
  }

  const user = services.auth.currentUser;
  if (!user) {
    return { savedOnline: false, config, reason: "auth_required" };
  }

  const docRef = doc(services.db, SIGNAGE_CONFIG_COLLECTION, SIGNAGE_CONFIG_DOC_ID);
  const payload = buildFirestorePayload(config, user.email || "");

  try {
    await runTransaction(services.db, async (tx) => {
      const existingSnap = await tx.get(docRef);
      if (existingSnap.exists()) {
        const existingData = existingSnap.data() as Record<string, unknown>;
        tx.update(docRef, {
          ...payload,
          createdAt: existingData["createdAt"] || serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        tx.set(docRef, {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    });

    const synced = mergeSignageStudioConfig({
      ...config,
      updatedAt: new Date().toISOString(),
    });
    return { savedOnline: true, config: synced };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, SIGNAGE_CONFIG_PATH);
  }
}
