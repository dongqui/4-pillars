import { test, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { t } from "@/i18n/messages/match";
import { roleLabels } from "@/i18n/messages/relations";
import { RelationPicker } from "./RelationPicker";

const noop = () => {};

test("역할이 뒤집힌 비대칭 유형 — 표시는 값의 자리(1)를 따라간다, 0 으로 박으면 부모·자녀가 바뀐다", () => {
  const html = renderToStaticMarkup(
    <RelationPicker
      value={{ type: "parent", subjectRole: "자녀", counterpartRole: "부모" }}
      onChange={noop}
      subjectName="지우"
      counterpartName="민수"
    />,
  );
  const roles = roleLabels("ko", "parent")!;
  expect(html).toContain(t("ko").relation.swap("지우", roles[1]));
  expect(html).not.toContain(t("ko").relation.swap("지우", roles[0]));
});

test("기타 유형은 두 역할 칸과 예시 placeholder 를 그린다", () => {
  const html = renderToStaticMarkup(
    <RelationPicker
      value={{ type: "custom", subjectRole: "", counterpartRole: "" }}
      onChange={noop}
      subjectName="지우"
      counterpartName="민수"
    />,
  );
  const m = t("ko").relation;
  expect(html).toContain(m.roleOf("지우"));
  expect(html).toContain(m.example.subject);
  expect(html).toContain(m.roleHint("민수"));
});
