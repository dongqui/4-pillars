-- migrations/0066_purchases_currency_check.sql
-- P5 Paddle 결제(docs/superpowers/specs/2026-11-06-paddle-payments-design.md §6).
--
-- 원화만 받던 purchases 가 엔·달러도 받는다. 금액(amount)은 통화 최소 단위의 정수라
-- 통화가 틀리면 숫자의 뜻이 바뀐다(700엔 ≠ 700원) — 앱의 Currency 타입과 같은 닫힌 집합으로 묶는다.
--
-- 추가형이다: 2026-11-17 운영 DB 의 21행은 전부 'KRW' 고, 지금 main 의 코드도 'KRW' 만 쓴다.
-- 통화를 추가할 때는 src/lib/payments/currency.ts 의 CURRENCIES 와 이 제약을 같이 넓힌다.
--
-- ⚠️ 적용은 P5 머지 직전에 한다(운영 순서: 마이그레이션 → 푸시). 새 코드는 이 제약 없이도 동작한다.
ALTER TABLE purchases
  ADD CONSTRAINT purchases_currency_check CHECK (currency IN ('KRW', 'JPY', 'USD'))
