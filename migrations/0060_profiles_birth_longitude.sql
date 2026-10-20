-- 출생지 경도(동경 양수, 서경 음수). NULL 이면 보정 없음(그 외 국가) 또는 P2 이전 행.
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS birth_longitude double precision;
