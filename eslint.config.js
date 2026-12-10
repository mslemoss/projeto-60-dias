import globals from "globals";

// Só regras que pegam erro de verdade (variável inexistente etc.). Sem regras de estilo.
export default [
  { ignores: ["dist/**", "node_modules/**", "apps-script/**", "tests/gas/**"] },
  {
    files: ["src/**/*.js", "tests/**/*.js", "vite.config.js", "vitest.config.js", "tailwind.config.js", "postcss.config.js"],
    languageOptions: { ecmaVersion: 2023, sourceType: "module", globals: { ...globals.browser, ...globals.node } },
    rules: {
      "no-undef": "error",
      "no-unused-vars": ["warn", { args: "none", caughtErrors: "none", varsIgnorePattern: "^_" }],
      "no-dupe-keys": "error",
      "no-unreachable": "error",
      "no-const-assign": "error"
    }
  }
];
