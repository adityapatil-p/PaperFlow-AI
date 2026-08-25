import js from "@eslint/js"
import globals from "globals"

export default [
  {
    ignores: ["node_modules/**", "*.log", "package-lock.json"],
  },
  js.configs.recommended,
  {
    files: ["**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        ...globals.node,
        ...globals.es2022,
      },
    },
  },
]