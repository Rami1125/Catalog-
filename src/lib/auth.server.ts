// ============================================================================
// Server-Side Admin Authentication (PIN / Token -> Signed HttpOnly Cookie)
// Environment variables required in Vercel: ADMIN_PIN and/or ADMIN_TOKEN
// ============================================================================

import crypto from "node:crypto";

import firebaseConfig from "../../firebase-applet-config.json";

const ADMIN_COOKIE_NAME = "saban_admin_session";
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

function getConfiguredSecrets(): { pin: string; token: string; signingKey: string } {
  const pin = (process.env["ADMIN_PIN"] || "").trim();
  const token = (process.env["ADMIN_TOKEN"] || "").trim();
  const signingKey = token || pin;
  return { pin, token, signingKey };
}

export function isAdminAuthConfigured(): boolean {
  const { signingKey } = getConfiguredSecrets();
  return signingKey.length >= 4;
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function validateAdminCredential(candidate: string): boolean {
  const cleaned = candidate.trim();
  if (!cleaned) return false;
  const { pin, token } = getConfiguredSecrets();
  if (pin && safeEqual(cleaned, pin)) return true;
  if (token && safeEqual(cleaned, token)) return true;
  return false;
}

export function createAdminSessionToken(): string {
  const { signingKey } = getConfiguredSecrets();
  if (!signingKey) return "";
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const payload = `admin:${expiresAt}`;
  const sig = crypto.createHmac("sha256", signingKey).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export function verifyAdminSessionToken(sessionValue: string | undefined): boolean {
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

  const expectedSig = crypto.createHmac("sha256", signingKey).update(payload).digest("hex");
  return safeEqual(sig, expectedSig);
}

function parseCookies(cookieHeader: string | null): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(";")) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    const key = part.slice(0, eq).trim();
    const val = part.slice(eq + 1).trim();
    if (key) {
      try {
        cookies[key] = decodeURIComponent(val);
      } catch {
        cookies[key] = val;
      }
    }
  }
  return cookies;
}

export function verifyAdminRequest(request: Request): boolean {
  const { token, signingKey } = getConfiguredSecrets();
  if (!signingKey) return false;

  // 1. Authorization: Bearer <ADMIN_TOKEN | ADMIN_PIN | session>
  const authHeader = request.headers.get("authorization") || "";
  if (authHeader.toLowerCase().startsWith("bearer ")) {
    const bearer = authHeader.slice(7).trim();
    if (validateAdminCredential(bearer) || verifyAdminSessionToken(bearer)) {
      return true;
    }
  }

  // 2. X-Admin-Token header
  const headerToken = (request.headers.get("x-admin-token") || "").trim();
  if (
    headerToken &&
    ((token && safeEqual(headerToken, token)) || validateAdminCredential(headerToken))
  ) {
    return true;
  }

  // 3. HttpOnly session cookie
  const cookies = parseCookies(request.headers.get("cookie"));
  return verifyAdminSessionToken(cookies[ADMIN_COOKIE_NAME]);
}

export async function verifyAdminRequestAsync(request: Request): Promise<boolean> {
  if (verifyAdminRequest(request)) {
    return true;
  }

  const authHeader = request.headers.get("authorization") || "";
  if (!authHeader.toLowerCase().startsWith("bearer ")) {
    return false;
  }

  const idToken = authHeader.slice(7).trim();
  const apiKey = (firebaseConfig as { apiKey?: string }).apiKey || "";
  if (!idToken || !apiKey || idToken.length < 40) {
    return false;
  }

  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
        signal: AbortSignal.timeout(4000),
      },
    );
    if (!res.ok) return false;
    const data = (await res.json()) as {
      users?: Array<{ email?: string; emailVerified?: boolean }>;
    };
    const user = data.users?.[0];
    if (!user?.email || !user.emailVerified) return false;
    return user.email.toLowerCase() === "rami.msarwa1@gmail.com";
  } catch {
    return false;
  }
}

export function buildAdminSetCookieHeader(sessionToken: string): string {
  const maxAge = Math.floor(SESSION_TTL_MS / 1000);
  const secure = process.env["NODE_ENV"] === "production" ? "; Secure" : "";
  return `${ADMIN_COOKIE_NAME}=${encodeURIComponent(sessionToken)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

export function buildAdminClearCookieHeader(): string {
  const secure = process.env["NODE_ENV"] === "production" ? "; Secure" : "";
  return `${ADMIN_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
}

export function unauthorizedResponse(message = "נדרשת הזדהות מנהל דלפק"): Response {
  return new Response(JSON.stringify({ success: false, error: message }), {
    status: 401,
    headers: { "Content-Type": "application/json" },
  });
}
