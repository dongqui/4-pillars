import { test, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { t } from "@/i18n/messages/landing";
import { Hero } from "./Hero";

const ko = t("ko").hero;

test("비로그인은 퍼널로 보내고, 인사 문구를 띄우지 않는다", () => {
  const html = renderToStaticMarkup(<Hero locale="ko" displayName={null} />);
  expect(html).toContain('href="/ko/funnel?step=name"');
  expect(html).toContain(ko.ctaNew);
  expect(html).not.toContain(ko.welcomeBack("지우"));
});

test("로그인은 홈으로 보내고 이름으로 맞이한다", () => {
  const html = renderToStaticMarkup(<Hero locale="ko" displayName="지우" />);
  expect(html).toContain('href="/ko/home"');
  expect(html).toContain(ko.ctaMine);
  expect(html).toContain("지우님, 다시 오셨네요");
  // 로그인 상태의 CTA 는 하나다 — 퍼널로 보내던 보조 버튼("다른 사람 사주 보기")은
  // ad6df54 에서 걷혔다. 없다는 것을 적어 두지 않으면 다시 들어와도 아무도 모른다.
  expect(html).not.toContain('href="/ko/funnel?step=name"');
});

test("가격을 문자열로 박지 않는다 — 이용권 한 장 값에서 나온다", () => {
  const html = renderToStaticMarkup(<Hero locale="ko" displayName={null} />);
  expect(html).toContain(ko.perTicket("1,000원"));
  expect(html).toContain("내 캐릭터는");
});

test("언어가 바뀌면 사전이 실제로 갈린다 — ja 히어로에 한국어 제목이 없다", () => {
  const html = renderToStaticMarkup(<Hero locale="ja" displayName={null} />);
  expect(html).toContain(t("ja").hero.ctaNew);
  expect(html).not.toContain(ko.ctaNew);
});
