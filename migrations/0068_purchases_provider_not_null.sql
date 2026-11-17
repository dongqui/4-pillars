-- migrations/0068_purchases_provider_not_null.sql
-- P5 Paddle 결제. provider 는 0007 에서 NULL 허용으로 열렸지만 주문 생성(createPendingPurchase)은
-- 처음부터 값을 박아 왔다. 제공자가 둘이 된 지금, 제공자 없는 행은 조회할 곳도 환불을 걸 곳도 없다 —
-- 0067 의 CHECK 는 NULL 을 통과시키므로 여기서 따로 막는다.
--
-- 추가형이다: 2026-11-17 운영 DB 에 NULL 인 행이 없고, purchases 에 INSERT 하는 곳은
-- createPendingPurchase 하나다.
--
-- ⚠️ 적용은 P5 머지 직전에 한다(0066 과 같이).
ALTER TABLE purchases ALTER COLUMN provider SET NOT NULL
