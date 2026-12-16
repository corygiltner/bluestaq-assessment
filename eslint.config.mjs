import eslint from "@eslint/js";
import perfectionist from "eslint-plugin-perfectionist";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig(
  globalIgnores(["coverage", "dist", "eslint.config.mjs", "vitest.config.ts"]),

  eslint.configs.recommended,

  {
    extends: [
      tseslint.configs.strictTypeChecked,
      tseslint.configs.stylisticTypeChecked,
    ],
    files: ["**/*.ts"],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "@typescript-eslint/no-shadow": "error",
      "@typescript-eslint/promise-function-async": "error",
      "@typescript-eslint/require-await": "error",
      "@typescript-eslint/restrict-template-expressions": [
        "error",
        { allowNumber: true, allowRegExp: true },
      ],
      "require-await": "off",
    },
  },

  {
    plugins: { perfectionist },
    rules: {
      "perfectionist/sort-exports": ["error", { ignoreCase: false }],
      "perfectionist/sort-imports": [
        "error",
        { ignoreCase: false, newlinesBetween: 0 },
      ],
      "perfectionist/sort-interfaces": ["error", { ignoreCase: false }],
      "perfectionist/sort-named-exports": ["error", { ignoreCase: false }],
      "perfectionist/sort-named-imports": ["error", { ignoreCase: false }],
      "perfectionist/sort-objects": [
        "error",
        { ignoreCase: false, newlinesBetween: 0 },
      ],
    },
  },

  {
    rules: {
      "no-console": "off",
      "object-shorthand": "error",
      "sort-keys": "off",
    },
  },
);
