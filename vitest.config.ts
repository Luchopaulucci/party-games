import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
    },
  },
  test: {
    environment: "node",
    testTimeout: 20_000,
    hookTimeout: 20_000,
    exclude: ["**/node_modules/**", "**/dist/**", "party-games/**"],
  },
});
