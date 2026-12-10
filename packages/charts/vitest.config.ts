import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// A zone west of UTC, so date code that slips into UTC shows up as an
// off-by-one day here (and in CI, which runs in UTC). Workers inherit it.
process.env.TZ = "America/Los_Angeles";

// Tests read @kosmeo-ui/react from source, so they need no build of it first.
const react = fileURLToPath(new URL("../react/src/index.ts", import.meta.url));

export default defineConfig({
  resolve: {
    alias: [{ find: /^@kosmeo-ui\/react$/, replacement: react }],
  },
  test: {
    environment: "jsdom",
    pool: "vmThreads",
    include: ["src/tests/**/*.unit.test.{ts,tsx}"],
    setupFiles: ["./vitest.setup.ts"],
    restoreMocks: true,
    typecheck: {
      include: ["src/tests/**/*.test-d.{ts,tsx}"],
      tsconfig: "./tsconfig.spec.json",
    },
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/tests/**", "src/**/index.ts", "src/css.d.ts"],
    },
  },
});
