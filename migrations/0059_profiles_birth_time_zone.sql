-- 출생지의 IANA 타임존. NULL 이면 P2 이전 행 — 읽을 때 birth_country/birth_region_id 로 역산한다
-- (src/lib/profiles/store.ts toProfileRow). 새 행은 createProfile 이 지역 목록에서 풀어서 같이 적는다.
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS birth_time_zone text;
