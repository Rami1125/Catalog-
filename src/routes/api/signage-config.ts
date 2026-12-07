import { createFileRoute } from "@tanstack/react-router";
import type { SignageStudioConfig } from "@/lib/signageConfig";
import { readSignageStudioConfig, writeSignageStudioConfig } from "@/lib/signageConfig.server";

export const Route = createFileRoute("/api/signage-config")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const { config, discoveredVideos, source } = await readSignageStudioConfig();
          return Response.json({
            success: true,
            source,
            config,
            discoveredVideos,
          });
        } catch (err) {
          return Response.json(
            {
              success: false,
              error: err instanceof Error ? err.message : String(err),
            },
            { status: 500 },
          );
        }
      },
      POST: async ({ request }) => {
        try {
          const body = (await request.json().catch(() => ({}))) as {
            config?: Partial<SignageStudioConfig>;
          } & Partial<SignageStudioConfig>;

          const incoming = body.config ? body.config : body;
          const saved = await writeSignageStudioConfig(incoming);

          return Response.json({
            success: true,
            config: saved,
          });
        } catch (err) {
          return Response.json(
            {
              success: false,
              error: err instanceof Error ? err.message : String(err),
            },
            { status: 500 },
          );
        }
      },
    },
  },
});
