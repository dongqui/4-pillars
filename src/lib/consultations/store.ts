import { sql as neonSql, type SqlClient } from "@/lib/db";
import { localeOrDefault, type Locale } from "@/i18n/locales";

// 재수출 — 테스트가 가짜 클라이언트를 만들 때 쓴다.
export type { SqlClient };

const sql = neonSql as unknown as SqlClient;

export interface ConsultationRow {
  id: string;
  userId: string;
  /** 프로필이 지워졌으면 null. 이미 나눈 대화는 남는다 */
  profileId: string | null;
  status: "open" | "closed";
  turnsUsed: number;
  turnLimit: number;
  title: string | null;
  /** 이 상담에 이용권이 실제로 쓰였는지. 행의 존재만으로는 결제됐다는 뜻이 아니다 */
  ticketSpent: boolean;
  /** 대화의 언어. 열 때 고정되고 이어가는 턴은 요청 언어가 아니라 이 값을 쓴다 */
  locale: Locale;
  createdAt: string;
  closedAt: string | null;
}

export interface MessageRow {
  id: string;
  role: "user" | "counselor";
  bubbles: string[];
  /** counselor 만 갖는다. 마지막 턴에는 빈 배열 */
  suggestions: string[] | null;
  crisis: boolean;
  /**
   * 이 답이 사용자에게 되물어 답을 요구했는가. counselor 행만 갖는다.
   *
   * null 은 "아니다"가 아니라 **모른다**다 — asks_user 컬럼(0044)이 생기기 전에
   * 쌓인 행이다. 다음 턴의 되묻기 억제는 그때만 물음표 짐작으로 물러선다
   * (prompt.ts 의 askedLastTurn).
   */
  asksUser: boolean | null;
  turnNo: number;
  createdAt: string;
}

/** 목록 한 줄. 마지막 상담사 말풍선 한 개를 미리보기로 함께 읽는다 */
export interface ConsultationListItem extends ConsultationRow {
  lastBubble: string | null;
}

/**
 * jsonb 컬럼을 string[] 로 읽는다. 드라이버가 파싱해 주는 경우와 문자열로 주는
 * 경우가 둘 다 있어 양쪽을 받는다. 모양이 다르면 빈 배열로 떨어뜨린다 —
 * 화면에 깨진 값을 흘려보내느니 없는 게 낫다.
 */
function toStringArray(v: unknown): string[] {
  const raw = typeof v === "string" ? safeParse(v) : v;
  if (!Array.isArray(raw)) return [];
  return raw.filter((x): x is string => typeof x === "string");
}

function safeParse(s: string): unknown {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
}

export function toConsultationRow(r: Record<string, unknown>): ConsultationRow {
  return {
    id: String(r.id),
    userId: String(r.user_id),
    profileId: r.profile_id === null || r.profile_id === undefined ? null : String(r.profile_id),
    // 모르는 값은 closed 로 본다. 열린 것으로 잘못 보면 한도 검사를 통과해
    // 차감 없는 턴이 열린다 — 안전한 쪽으로 넘어진다.
    status: r.status === "open" ? "open" : "closed",
    turnsUsed: Number(r.turns_used),
    turnLimit: Number(r.turn_limit),
    title: typeof r.title === "string" ? r.title : null,
    ticketSpent: r.ticket_spent === true,
    locale: localeOrDefault(r.locale),
    createdAt: String(r.created_at),
    closedAt: r.closed_at === null || r.closed_at === undefined ? null : String(r.closed_at),
  };
}

export function toMessageRow(r: Record<string, unknown>): MessageRow {
  const suggestions = r.suggestions;
  return {
    id: String(r.id),
    role: r.role === "user" ? "user" : "counselor",
    bubbles: toStringArray(r.bubbles),
    suggestions:
      suggestions === null || suggestions === undefined ? null : toStringArray(suggestions),
    crisis: r.crisis === true,
    // 여기서 `=== true` 로 접으면 안 된다 — 모르는 것(null)과 아니라는 것(false)이
    // 다른 자리다. 접으면 옛 행 전부가 "되묻지 않았다" 가 되어 짐작이 안 돈다.
    asksUser: typeof r.asks_user === "boolean" ? r.asks_user : null,
    turnNo: Number(r.turn_no),
    createdAt: String(r.created_at),
  };
}

export interface CreateConsultationInput {
  userId: string;
  profileId: string | null;
  turnLimit: number;
  locale: Locale;
}

export async function createConsultation(
  input: CreateConsultationInput,
  client: SqlClient = sql,
): Promise<ConsultationRow> {
  const rows = await client`
    INSERT INTO consultations (user_id, profile_id, turn_limit, locale)
    VALUES (${input.userId}::bigint, ${input.profileId}::bigint, ${input.turnLimit}, ${input.locale})
    RETURNING *
  `;
  return toConsultationRow(rows[0]);
}

/** user_id 로 함께 거른다 — id 만으로는 남의 상담을 조회할 수 없다 */
export async function getConsultation(
  userId: string,
  id: string,
  client: SqlClient = sql,
): Promise<ConsultationRow | null> {
  const rows = await client`
    SELECT * FROM consultations
    WHERE user_id = ${userId}::bigint AND id = ${id}::bigint
  `;
  return rows[0] ? toConsultationRow(rows[0]) : null;
}

/** 차감이 실제로 성사된 뒤(또는 환불이 성사된 뒤) 그 사실을 행에 새긴다 */
export async function setTicketSpent(
  id: string,
  spent: boolean,
  client: SqlClient = sql,
): Promise<void> {
  await client`
    UPDATE consultations SET ticket_spent = ${spent} WHERE id = ${id}::bigint
  `;
}

/**
 * 한 프로필의 상담 목록.
 *
 * profileId 를 받는 이유: 예전에는 user_id 로만 걸러, 홈에서 사람을 바꿔도 계정의
 * 모든 상담이 한 줄에 섰다. 상담은 그 사람의 원국을 근거로 하는 대화라 사람이
 * 바뀌면 목록도 바뀌어야 한다.
 *
 * user_id 조건을 빼지 않는다 — profile_id 는 NULL 일 수 있고(옛 행, 그리고 0012 의
 * ON DELETE SET NULL 이 돈 행) 조건이 하나면 그 틈으로 남의 행이 섞인다. 두 조건을
 * 다 걸면 NULL 인 행은 어느 목록에도 서지 않는다.
 */
export async function listConsultations(
  userId: string,
  profileId: string,
  client: SqlClient = sql,
): Promise<ConsultationListItem[]> {
  const rows = await client`
    SELECT c.*, (
      SELECT m.bubbles FROM consultation_messages m
      WHERE m.consultation_id = c.id AND m.role = 'counselor'
      ORDER BY m.id DESC LIMIT 1
    ) AS last_bubbles
    FROM consultations c
    WHERE c.user_id = ${userId}::bigint
      AND c.profile_id = ${profileId}::bigint
      -- 이용권이 안 쓰였고 한 턴도 안 나눈 행은 아무도 값을 치르지 않았고 아무도
      -- 쓰지 않은 죽은 행이다. "아직 시작하지 않은 상담"으로 보여주면 클릭해도
      -- ConsultationClosedError 만 돌아오는 막다른 길로 사용자를 보내는 셈이다.
      AND NOT (c.ticket_spent = false AND c.turns_used = 0)
    ORDER BY (c.status = 'open') DESC, c.created_at DESC
  `;
  return rows.map((r) => ({
    ...toConsultationRow(r),
    lastBubble: toStringArray(r.last_bubbles)[0] ?? null,
  }));
}

export async function listMessages(
  consultationId: string,
  client: SqlClient = sql,
): Promise<MessageRow[]> {
  const rows = await client`
    SELECT * FROM consultation_messages
    WHERE consultation_id = ${consultationId}::bigint
    ORDER BY id
  `;
  return rows.map(toMessageRow);
}

export interface AppendMessageInput {
  consultationId: string;
  role: "user" | "counselor";
  bubbles: string[];
  suggestions?: string[] | null;
  crisis?: boolean;
  /** counselor 행에만 준다. user 행은 null 로 남는다 */
  asksUser?: boolean | null;
  turnNo: number;
}

export async function appendMessage(
  input: AppendMessageInput,
  client: SqlClient = sql,
): Promise<MessageRow> {
  // jsonb 는 문자열로 바인딩한다 — 배열을 그대로 넘기면 드라이버가 postgres
  // 배열로 보내 jsonb 컬럼과 타입이 어긋난다.
  const suggestions =
    input.suggestions === undefined || input.suggestions === null
      ? null
      : JSON.stringify(input.suggestions);

  const rows = await client`
    INSERT INTO consultation_messages
      (consultation_id, role, bubbles, suggestions, crisis, asks_user, turn_no)
    VALUES (
      ${input.consultationId}::bigint,
      ${input.role},
      ${JSON.stringify(input.bubbles)}::jsonb,
      ${suggestions}::jsonb,
      ${input.crisis ?? false},
      ${input.asksUser ?? null},
      ${input.turnNo}
    )
    RETURNING *
  `;
  return toMessageRow(rows[0]);
}

export interface CommitTurnInput {
  id: string;
  /**
   * 이 턴을 시작할 때 읽었던 turns_used. Neon HTTP 드라이버는 트랜잭션도
   * SELECT ... FOR UPDATE 도 못 쓰므로, 이 값이 지금 행의 turns_used 와 같을
   * 때만 UPDATE 가 걸리게 해 낙관적 동시성을 한 문장 안에서 흉내낸다 — 두 요청이
   * 같은 값을 읽고 동시에 LLM 을 부르면 먼저 커밋한 쪽만 반영되고, 나중 쪽은
   * WHERE 절에서 걸러져 아무 행도 바뀌지 않는다.
   */
  expectedTurnsUsed: number;
  turnsUsed: number;
  status: "open" | "closed";
  /** 첫 턴에만 값이 있다. null 이면 기존 제목을 유지한다 */
  title: string | null;
  tokensIn: number;
  tokensOut: number;
}

/**
 * 턴 수·상태·제목·토큰을 한 번에 올린다. 닫는 턴이면 closed_at 도 채운다.
 * expectedTurnsUsed 와 현재 turns_used 가 다르면(동시 요청에 밀렸으면) 아무 행도
 * 바뀌지 않고 null 을 돌려준다 — 호출자가 이를 밀린 요청으로 처리한다.
 *
 * status 를 SET 절과 closed_at CASE 절에서 각각 새로 보간하면 바인딩이 하나 더
 * 늘어난다. CTE(v)에 담아 FROM v 로 조인하면 status 를 한 번만 바인딩하고
 * SET status, CASE 양쪽에서 v.status 를 재사용할 수 있다.
 */
export async function commitTurn(
  input: CommitTurnInput,
  client: SqlClient = sql,
): Promise<ConsultationRow | null> {
  const rows = await client`
    WITH v AS (
      SELECT
        ${input.turnsUsed}::int AS turns_used,
        ${input.status}::text AS status,
        ${input.title}::text AS title,
        ${input.tokensIn}::bigint AS tokens_in,
        ${input.tokensOut}::bigint AS tokens_out
    )
    UPDATE consultations SET
      turns_used = v.turns_used,
      status     = v.status,
      title      = COALESCE(v.title, consultations.title),
      tokens_in  = consultations.tokens_in + v.tokens_in,
      tokens_out = consultations.tokens_out + v.tokens_out,
      closed_at  = CASE WHEN v.status = 'closed' THEN now() ELSE consultations.closed_at END
    FROM v
    WHERE consultations.id = ${input.id}::bigint
      AND consultations.turns_used = ${input.expectedTurnsUsed}::int
      AND consultations.status = 'open'
    RETURNING consultations.*
  `;
  return rows[0] ? toConsultationRow(rows[0]) : null;
}
