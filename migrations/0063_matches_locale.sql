-- 궁합 서술의 언어. 만들 때의 요청 언어로 고정되고, 열 때는 이 값으로 생성·표시한다.
-- 시장마다 프로필이 따로 있다고 보므로 같은 궁합을 두 언어로 보는 장면은 없다(스펙 비목표).
-- DEFAULT 'ko' 가 기존 행을 메운다. CHECK 는 걸지 않는다(언어 추가가 마이그레이션이 되면 안 된다).
ALTER TABLE matches ADD COLUMN locale text NOT NULL DEFAULT 'ko'
