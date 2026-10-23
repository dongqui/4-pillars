-- 해석 섹션에 언어 축. 원국 키(chart_key)는 사람 사이에서 공유되는데 서술은 언어마다
-- 달라야 한다 — 축이 없으면 일본어 사용자가 한국어 캐시를 맞는다.
-- DEFAULT 'ko' 가 기존 행을 전부 ko 로 메운다(지금까지의 서술은 전부 한국어다).
-- PK 교체(chart_key, locale, section_key)는 0062 가 따로 한다 — 공유 개발 DB 에서
-- 옛 코드의 ON CONFLICT 를 깨뜨리는 문장이라 머지 직전에 적용한다(스펙 §2).
-- CHECK 는 걸지 않는다: 언어 추가가 마이그레이션이 되면 안 된다(relation_type 과 같은 판단).
ALTER TABLE saju_interpretation_sections ADD COLUMN locale text NOT NULL DEFAULT 'ko'
