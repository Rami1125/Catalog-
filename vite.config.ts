// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (overridden below to vercel preset), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  vite: {
    server: {
      allowedHosts: true,
    },
    optimizeDeps: {
      include: ["firebase/app", "firebase/auth", "firebase/firestore", "lucide-react", "sonner"],
    },
    plugins: [
      {
        name: "ensure-production-build-jsx",
        apply: "build",
        config(_config, { mode }) {
          if (mode !== "development") {
            process.env["NODE_ENV"] = "production";
            return {
              oxc: {
                jsx: {
                  development: false,
                },
              },
            };
          }
          return undefined;
        },
      },
    ],
  },
  nitro: {
    preset: "vercel",
  },
  tanstackStart: {
    client: { entry: "client" },
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
