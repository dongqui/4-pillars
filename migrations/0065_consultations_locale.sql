-- 상담의 언어. 대화 한 건이 한 언어로 시작해 끝난다 — 이어가는 턴은 요청 언어가 아니라
-- 이 값을 읽는다(0063 과 같은 판단).
ALTER TABLE consultations ADD COLUMN locale text NOT NULL DEFAULT 'ko'
