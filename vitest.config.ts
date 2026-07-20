import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["src/__test__/setup.ts"],
    include: ["src/__test__/**/*.test.ts", "src/__test__/**/*.test.tsx"],
  },
});
