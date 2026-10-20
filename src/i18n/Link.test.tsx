import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const p = vi.hoisted(() => ({ value: "/ja/home" }));
vi.mock("next/navigation", () => ({ usePathname: () => p.value }));

import { Link } from "./Link";

describe("Link", () => {
  it("내부 경로에 현재 언어 접두사를 붙인다", () => {
    expect(renderToStaticMarkup(<Link href="/report?profile=3">x</Link>)).toContain(
      'href="/ja/report?profile=3"',
    );
    expect(renderToStaticMarkup(<Link href="/">x</Link>)).toContain('href="/ja"');
  });

  it("api·외부·앵커·다른 접두사는 그대로", () => {
    expect(renderToStaticMarkup(<Link href="/api/auth/login/google">x</Link>)).toContain(
      'href="/api/auth/login/google"',
    );
    expect(renderToStaticMarkup(<Link href="https://x.example/">x</Link>)).toContain(
      'href="https://x.example/"',
    );
    expect(renderToStaticMarkup(<Link href="#top">x</Link>)).toContain('href="#top"');
    expect(renderToStaticMarkup(<Link href="/en/report">x</Link>)).toContain('href="/en/report"');
  });

  it("나머지 prop 을 전달한다", () => {
    expect(
      renderToStaticMarkup(
        <Link href="/home" className="a" aria-current="page">
          x
        </Link>,
      ),
    ).toContain('class="a"');
  });
});
