import { defineConfig } from "vitest/config";

// Only for tests. The service reads its secret from the environment.
const env = { JWT_SECRET: "test-secret-of-at-least-32-characters" };

export default defineConfig({
  test: {
    projects: [
      { test: { env, include: ["tests/unit/**/*.test.ts"], name: "unit" } },
      {
        test: {
          env,
          include: ["tests/integration/**/*.test.ts"],
          name: "integration",
        },
      },
    ],
  },
});
