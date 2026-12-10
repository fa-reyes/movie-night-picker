import js from "@eslint/js";
import globals from "globals";

export default [
    { ignores: ["dist/", "node_modules/"] },
    js.configs.recommended,
    {
        files: ["src/**/*.js"],
        languageOptions: {
            ecmaVersion: "latest",
            sourceType: "module",
            globals: globals.browser
        },
        rules: {
            "no-console": "error",
            "no-unused-vars": "error",
            "no-use-before-define": ["error", { functions: false }],
            "prefer-const": "error",
            eqeqeq: "error"
        }
    },
    {
        files: ["vite.config.js", "eslint.config.mjs"],
        languageOptions: {
            sourceType: "module",
            globals: globals.node
        }
    }
];