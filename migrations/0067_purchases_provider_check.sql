-- migrations/0067_purchases_provider_check.sql
-- P5 Paddle 결제. 결제 한 건이 어느 제공자로 받은 것인지 — 확정은 이 값으로 조회할 곳을 고르고,
-- 환불은 이 값으로 돈을 돌려줄 곳을 고른다.
--
-- 'tosspayments' 는 지금 쓰지 않는다. 2026-09-06 포트원으로 돌아오기 전의 옛 행 2건을 보존하려고
-- 허용값에 남긴다. 앱의 Provider 타입(src/lib/payments/market.ts)에는 없어서, 그 행은 확정·환불
-- 경로에서 "모르는 제공자" 로 막다른 쪽에 접힌다.
--
-- 추가형이다: 2026-11-17 운영 DB 는 'portone' 19행 · 'tosspayments' 2행이고 NULL 은 없다.
--
-- ⚠️ 적용은 P5 머지 직전에 한다(0066 과 같이).
ALTER TABLE purchases
  ADD CONSTRAINT purchases_provider_check CHECK (provider IN ('tosspayments', 'portone', 'paddle'))
