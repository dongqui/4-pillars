-- 흐름 서술의 언어. 만들 때의 요청 언어로 고정된다 — 한 flow 는 한 언어다(0063 과 같은 판단).
ALTER TABLE flows ADD COLUMN locale text NOT NULL DEFAULT 'ko'
