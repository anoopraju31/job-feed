import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: { tsconfigPaths: true },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["./src/test/setup.ts"],
    restoreMocks: true,
    // src/config/env.ts validates this when imported. MSW handlers use the same base.
    env: { NEXT_PUBLIC_API_BASE_URL: "https://api.test" },
  },
});
