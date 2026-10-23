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
      // 밑줄로 시작하는 인자는 "일부러 안 쓴다" 는 표시다 — 언어 배율 때문에 모든 섹션 스키마가
      // (locale) 팩토리 모양을 맞추는데(P4), 길이 제약이 없는 섹션은 그 인자를 안 읽는다.
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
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
