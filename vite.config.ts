// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, cloudflare (build-only),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... } }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// Deploying to Vercel as a pure client-side SPA (no Cloudflare Worker, no SSR).
// TanStack Start runs in SPA mode and prerenders an index.html shell that Vercel
// serves for every route via the rewrite rule in vercel.json.
export default defineConfig({
  cloudflare: false,
  tanstackStart: {
    spa: { enabled: true },
    server: { entry: "server" },
  },
});
