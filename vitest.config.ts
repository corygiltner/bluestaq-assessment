import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      { test: { include: ["tests/unit/**/*.test.ts"], name: "unit" } },
      {
        test: {
          include: ["tests/integration/**/*.test.ts"],
          name: "integration",
        },
      },
    ],
  },
});
