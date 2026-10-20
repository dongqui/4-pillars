-- 로그인 때의 언어. 메일(P6) 같은 화면 밖 접점이 어느 언어로 말할지 여기서 읽는다.
-- 언어 전환 때 갱신하지 않는다 — 로그인마다 덮어쓰면 그 용도로는 충분하다.
-- 값의 집합은 src/i18n/locales.ts 의 LOCALES 와 같아야 한다.
ALTER TABLE users ADD COLUMN IF NOT EXISTS locale text NOT NULL DEFAULT 'ko' CHECK (locale IN ('ko', 'ja', 'en', 'zh'));
