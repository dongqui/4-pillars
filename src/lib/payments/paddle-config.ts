/**
 * Paddle 설정을 읽는 유일한 곳. 포트원의 config.ts 와 같은 규칙이다:
 * 모든 함수가 env 를 인자로 받고(테스트가 process.env 를 건드리지 않는다),
 * 부재는 예외가 아니라 null 이다(키가 하나도 없어도 typecheck 와 테스트가 통과한다).
 *
 * 클라이언트 토큰을 NEXT_PUBLIC_ 으로 두지 않는 이유도 같다 — 빌드타임 인라인을 피하고,
 * "지금 결제창을 열 수 있는가" 를 서버가 판단한다. 토큰은 주문 생성 응답이 실어 보낸다.
 */

/** Paddle 은 샌드박스와 운영이 계정도 주소도 다르다. API 주소와 Paddle.js 환경을 같이 가른다. */
export type PaddleEnvironment = "sandbox" | "production";

/** 빈 문자열·공백은 미설정으로 친다 — .env 의 `KEY=` 한 줄이 값으로 살아나면 안 된다. */
function read(env: NodeJS.ProcessEnv, name: string): string | null {
  const v = env[name]?.trim();
  return v ? v : null;
}

/**
 * 정확히 두 값만 받는다. 모르는 값을 어느 한쪽으로 접지 않는다 — "live" 같은 오타가
 * 샌드박스로 읽히면 운영 키로 샌드박스를 두드리고, 운영으로 읽히면 그 반대다.
 * 어느 쪽이든 조용히 틀리느니 결제 화면이 잠기는 편이 낫다.
 */
export function getPaddleEnvironment(env: NodeJS.ProcessEnv = process.env): PaddleEnvironment | null {
  const v = read(env, "PADDLE_ENV");
  return v === "sandbox" || v === "production" ? v : null;
}

/** 거래 생성·조회·환불을 부르는 서버 키. 브라우저로 절대 내보내지 않는다. */
export function getPaddleApiKey(env: NodeJS.ProcessEnv = process.env): string | null {
  return read(env, "PADDLE_API_KEY");
}

/** Paddle.js 를 여는 공개 토큰. 결제창을 띄우는 것 말고는 할 수 있는 일이 없다. */
export function getPaddleClientToken(env: NodeJS.ProcessEnv = process.env): string | null {
  return read(env, "PADDLE_CLIENT_TOKEN");
}

export function getPaddleWebhookSecret(env: NodeJS.ProcessEnv = process.env): string | null {
  return read(env, "PADDLE_WEBHOOK_SECRET");
}

/** 대시보드의 상품 하나("이용권"). 가격은 대시보드에 없고 거래마다 실어 보낸다(pricing.ts). */
export function getPaddleProductId(env: NodeJS.ProcessEnv = process.env): string | null {
  return read(env, "PADDLE_PRODUCT_ID");
}

/**
 * Paddle 시장의 결제창을 열어도 되는가. 다섯이 다 있어야 한다.
 *
 * 포트원의 availableMethods 와 같은 판단이다: API 키가 없으면 거래를 못 만들고 확정 조회도
 * 못 한다. 웹훅 시크릿이 없으면 탭을 닫은 결제를 되살릴 유일한 경로가 503 으로 닫힌다 —
 * 돈은 잡혔는데 확정할 길이 없는 상태를 만들 바에는 애초에 열지 않는다.
 */
export function paddleReady(env: NodeJS.ProcessEnv = process.env): boolean {
  return (
    getPaddleEnvironment(env) !== null &&
    getPaddleApiKey(env) !== null &&
    getPaddleClientToken(env) !== null &&
    getPaddleWebhookSecret(env) !== null &&
    getPaddleProductId(env) !== null
  );
}
