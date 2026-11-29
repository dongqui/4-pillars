/**
 * 관계 지도를 켜고 끄는 유일한 자리. 지금은 꺼 두었다(2026-11-29).
 *
 * 꺼져 있으면: 홈·리포트·한 해의 흐름의 입구가 사라지고, /map · /map/[share] 는 404,
 * /api/maps/* 는 404, 문의의 "문제가 생긴 서비스" 목록에서도 지도가 빠진다.
 * 데이터(maps · map_people)는 그대로 둔다 — true 로 돌리면 예전 지도가 그대로 열린다.
 *
 * 상수가 아니라 함수인 이유: 테스트가 켠 상태를 계속 검증할 수 있어야 해서다(vi.mock).
 */
export function isMapEnabled(): boolean {
  return false;
}
