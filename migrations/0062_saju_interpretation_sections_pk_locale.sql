-- 해석 섹션 PK 에 언어 축 — (chart_key, section_key) → (chart_key, locale, section_key).
-- ALTER 한 문장에 두 동작을 담아 파일 하나(Neon HTTP 드라이버는 파일당 문장 하나)로 끝낸다.
--
-- ⚠️ 번호가 0061 과 0063 사이인데 가장 늦게 적용되는 이유: 공유 개발 DB 에서 이 문장이 옛 코드의
-- `ON CONFLICT (chart_key, section_key)` 를 깨뜨린다("일치하는 유니크 제약이 없다"). 그래서
-- 0061·0063~0065(순수 추가형)는 바로 적용하고, 이 파일은 P4 머지 직전에 만들어 적용했다
-- (docs/superpowers/specs/2026-10-22-llm-locale-design.md §2). migrate.mts 는 파일명으로 추적하므로
-- 늦게 들어와도 적용된다.
ALTER TABLE saju_interpretation_sections DROP CONSTRAINT saju_interpretation_sections_pkey, ADD PRIMARY KEY (chart_key, locale, section_key)
