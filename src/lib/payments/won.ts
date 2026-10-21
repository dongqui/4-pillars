/**
 * 1000 → "1,000원". checkout 의 formatKrw(₩ 접두) 와 표기가 다르다 — 랜딩·홈의 가격표가 쓴다.
 * toLocaleString 을 쓰지 않는 이유: 서버·브라우저가 다른 문자열을 낸다.
 * 통화 표기는 언어가 아니라 시장에 붙는 값이라 P5 몫이다 — 그때 통화별로 갈린다.
 */
export function formatWon(won: number): string {
  return `${won.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}원`;
}
