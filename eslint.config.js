import js from "@eslint/js";
import ts from "typescript-eslint";
import vue from "eslint-plugin-vue";
import globals from "globals";

export default [
  js.configs.recommended,
  ...ts.configs.recommended,
  ...vue.configs["flat/essential"],
  { files: ["src/**/*"], languageOptions: { globals: globals.browser } },
  { files: ["tests/web/*.mjs"], languageOptions: { globals: globals.node } },
  {
    files: ["**/*.vue"],
    languageOptions: { parserOptions: { parser: ts.parser } },
  },
];
