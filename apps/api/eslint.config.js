import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["dist", "node_modules"] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.{ts,js}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.node,
      parserOptions: {
        project: [".tsconfig.json"],
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_" },
      ],
      "@typescript-eslint/no-unused-expressions": "warn",
      "@typescript-eslint/ban-ts-comment": "warn",
      "no-undef": "warn",
      "prefer-const": "warn",
      "no-useless-escape": "warn",
      "no-useless-catch": "warn",
      "no-case-declarations": "warn",
      "no-empty": "warn",
    },
  },
  {
    /* Jest injects describe/it/expect; without these the suites reported ~280
       no-undef warnings that buried the handful of real ones. */
    files: ['__tests__/**/*.ts', '**/*.test.ts'],
    languageOptions: { globals: globals.jest },
  }
);
