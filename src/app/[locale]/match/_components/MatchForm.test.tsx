import { test, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { t } from "@/i18n/messages/match";
import { relationLabel } from "@/i18n/messages/relations";
import type { PersonOption } from "../_lib/to-person-option";
import { MatchForm } from "./MatchForm";

// 클라이언트 컴포넌트는 URL 접두사로 언어를 읽는다(useLocale → usePathname). 라우터 밖에서
// 그리므로 경로를 /ja 로 못 박아 ja 사전이 실제로 흐르는지 본다.
vi.mock("next/navigation", () => ({
  usePathname: () => "/ja/match",
  useRouter: () => ({ push() {}, replace() {}, refresh() {} }),
}));

const people: PersonOption[] = [
  { id: "1", name: "지우", initial: "지", birthLabel: "1993年6月14日 · 4:30", saved: true },
  { id: "2", name: "민수", initial: "민", birthLabel: "1990年4月5日 · 7:20", saved: false },
];

test("/ja 에서 그리면 입력부·사람 칸·관계 칸이 전부 ja 사전이다", () => {
  const html = renderToStaticMarkup(<MatchForm people={people} defaultSubjectId="1" defaultOpen />);
  const ja = t("ja");
  expect(html).toContain(ja.heading);
  expect(html).toContain(ja.me.title);
  expect(html).toContain(ja.other.placeholder);
  expect(html).toContain(ja.relation.title);
  expect(html).toContain(relationLabel("ja", "lover"));
  expect(html).toContain(ja.cta.pickBoth);
  expect(html).not.toContain(t("ko").heading);
  expect(html).not.toContain(t("ko").relation.title);
});
