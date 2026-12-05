import { createStart, createCsrfMiddleware, createMiddleware } from "@tanstack/react-start";

import { renderErrorPage } from "./lib/error-page";

const errorMiddleware = createMiddleware().server(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (error != null && typeof error === "object" && "statusCode" in error) {
      throw error;
    }
    console.error(error);
    return new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
});

function isSameAppOrigin(ctx: { request: Request }): boolean {
  const origin = ctx.request.headers.get("Origin");
  if (!origin) return true;
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const requestHost = new URL(ctx.request.url).host.toLowerCase();
    const forwardedHost = (ctx.request.headers.get("X-Forwarded-Host") || "")
      .split(",")[0]
      ?.trim()
      .toLowerCase();
    const headerHost = (ctx.request.headers.get("Host") || "").toLowerCase();
    return (
      originHost === requestHost ||
      originHost === headerHost ||
      (Boolean(forwardedHost) && originHost === forwardedHost) ||
      originHost === "catalog-seven-rho.vercel.app"
    );
  } catch {
    return false;
  }
}

// Start installs this automatically when src/start.ts is absent; defining the
// file opts out, so re-add it explicitly to keep server functions protected
// from cross-site requests while working cleanly behind proxies and preview iframes.
const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) =>
    ctx.handlerType === "serverFn" && ctx.request.method !== "GET" && ctx.request.method !== "HEAD",
  secFetchSite: (value, ctx) =>
    value === "same-origin" ||
    value === "same-site" ||
    (value === "cross-site" && isSameAppOrigin(ctx)),
  origin: (_value, ctx) => isSameAppOrigin(ctx),
});

export const startInstance = createStart(() => ({
  requestMiddleware: [errorMiddleware, csrfMiddleware],
}));
