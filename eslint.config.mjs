import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // 내부 링크는 언어 접두사를 달고 나가야 한다. next/link 를 직접 쓰면 /ja 사용자가
    // 한 번 클릭에 한국어로 떨어진다. 래퍼(src/i18n/Link.tsx)만 예외다.
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/i18n/Link.tsx"],
    rules: {
      "no-restricted-imports": [
        "error",
        { paths: [{ name: "next/link", message: "@/i18n/Link 를 쓴다 — 언어 접두사를 붙인다." }] },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Design prototypes (HTML/JS mockups from design tooling), not app code.
    "design/**",
  ]),
]);

export default eslintConfig;
