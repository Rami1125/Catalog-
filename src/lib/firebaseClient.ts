import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from "firebase/auth";
import { doc, getDocFromServer, getFirestore, type Firestore } from "firebase/firestore";

import firebaseConfig from "../../firebase-applet-config.json";

export const GOOGLE_DRIVE_SCOPES = ["https://www.googleapis.com/auth/drive"];

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: Array<{
      providerId?: string | null;
      email?: string | null;
    }>;
  };
}

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;
let cachedDb: Firestore | null = null;
let connectionTested = false;

// Strictly in-memory OAuth access token cache (never localStorage / sessionStorage)
let isSigningIn = false;
let cachedAccessToken: string | null = null;

function createGoogleProvider(): GoogleAuthProvider {
  const provider = new GoogleAuthProvider();
  for (const scope of GOOGLE_DRIVE_SCOPES) {
    provider.addScope(scope);
  }
  return provider;
}

export function getFirebaseServices(): {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
} | null {
  if (typeof window === "undefined") return null;

  if (!cachedApp) {
    cachedApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  }
  if (!cachedAuth) {
    cachedAuth = getAuth(cachedApp);
  }
  if (!cachedDb) {
    const dbId = (firebaseConfig as { firestoreDatabaseId?: string }).firestoreDatabaseId;
    cachedDb = dbId ? getFirestore(cachedApp, dbId) : getFirestore(cachedApp);
  }

  if (!connectionTested) {
    connectionTested = true;
    void testConnection(cachedDb);
  }

  return { app: cachedApp, auth: cachedAuth, db: cachedDb };
}

async function testConnection(db: Firestore): Promise<void> {
  try {
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error) {
    if (error instanceof Error && error.message.includes("the client is offline")) {
      console.error("Please check your Firebase configuration.");
    }
  }
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const services = getFirebaseServices();
  const currentUser = services?.auth.currentUser ?? null;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid ?? null,
      email: currentUser?.email ?? null,
      emailVerified: currentUser?.emailVerified ?? null,
      isAnonymous: currentUser?.isAnonymous ?? null,
      tenantId: currentUser?.tenantId ?? null,
      providerInfo:
        currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId ?? null,
          email: provider.email ?? null,
        })) || [],
    },
    operationType,
    path,
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function initGoogleWorkspaceAuth(
  onAuthSuccess?: (user: User, hasDriveToken: boolean) => void,
  onAuthSignedOut?: () => void,
): () => void {
  const services = getFirebaseServices();
  if (!services) return () => {};

  return onAuthStateChanged(services.auth, (user) => {
    if (user) {
      onAuthSuccess?.(user, Boolean(cachedAccessToken));
    } else {
      if (!isSigningIn) {
        cachedAccessToken = null;
      }
      onAuthSignedOut?.();
    }
  });
}

export async function googleSignInForDrive(): Promise<{
  user: User;
  accessToken: string;
} | null> {
  const services = getFirebaseServices();
  if (!services) return null;

  try {
    isSigningIn = true;
    const provider = createGoogleProvider();
    const result = await signInWithPopup(services.auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error("לא התקבל אישור גישה ל-Google Drive מחשבון Google.");
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
}

export function getInMemoryDriveAccessToken(): string | null {
  return cachedAccessToken;
}

export function clearInMemoryDriveAccessToken(): void {
  cachedAccessToken = null;
}

export async function getCurrentFirebaseIdToken(): Promise<string | null> {
  const services = getFirebaseServices();
  const user = services?.auth.currentUser;
  if (!user) return null;
  try {
    return await user.getIdToken();
  } catch {
    return null;
  }
}

export async function googleSignOut(): Promise<void> {
  const services = getFirebaseServices();
  cachedAccessToken = null;
  if (services) {
    await signOut(services.auth);
  }
}
