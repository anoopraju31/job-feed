import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The end-to-end tests run their own `next dev` (with MSW) next to a normal
  // one. Next.js locks the build directory, so they build into another one.
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    // Browser builds load the real MSW worker; the server bundle keeps the stub,
    // because `msw/browser` has no server build (see src/mocks/workerEntry.ts).
    resolveAlias: {
      "@/mocks/workerEntry": { browser: "./src/mocks/browser.ts" },
    },
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
