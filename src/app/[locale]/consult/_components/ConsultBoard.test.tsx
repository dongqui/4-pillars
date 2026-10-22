import { test, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { t } from "@/i18n/messages/consult";
import type { PersonOption } from "@/lib/profiles/option";
import { ConsultBoard } from "./ConsultBoard";

// 클라이언트 컴포넌트는 URL 접두사로 언어를 읽는다(useLocale → usePathname). 라우터 밖에서
// 그리므로 경로를 /en 으로 못 박아 en 사전이 실제로 흐르는지 본다.
vi.mock("next/navigation", () => ({
  usePathname: () => "/en/consult",
  useRouter: () => ({ push() {}, replace() {}, refresh() {} }),
}));

const people: PersonOption[] = [
  { id: "1", name: "Jiwoo", initial: "J", birthLabel: "June 14, 1993 · 4:30 AM", saved: true },
];

test("/en 에서 그리면 머리글·이용권 줄·셀렉터 라벨·빈 상태가 전부 en 사전이다", () => {
  const html = renderToStaticMarkup(
    <ConsultBoard profileId="1" people={people} balance={2} isEmpty>
      <ul />
    </ConsultBoard>,
  );
  const en = t("en");
  expect(html).toContain(en.board.title);
  expect(html).toContain(en.board.newButton);
  expect(html).toContain(en.board.perConsult);
  expect(html).toContain(en.board.ticketCount(2));
  expect(html).toContain(en.subject.label);
  expect(html).toContain(en.empty.title);
  expect(html).not.toContain(t("ko").board.title);
  expect(html).not.toContain(t("ko").empty.title);
});
