import type { ApiErrorBody } from "@/app/api/_lib/respond";
import { addPersonSchema } from "@/lib/maps/input";
import {
  MapPeopleLimitError,
  MAX_MAP_PEOPLE,
  type BirthLite,
  type MapPersonRow,
  type MapRow,
} from "@/lib/maps/store";
import { DEFAULT_LOCALE } from "@/i18n/locales";
import { dayPillarOf, toMapPerson } from "@/app/[locale]/map/_lib/to-map-people";

export interface AddDeps {
  findMap: () => Promise<MapRow | null>;
  add: (mapId: string, person: BirthLite & { name: string }) => Promise<MapPersonRow>;
}

export interface HandlerResult {
  status: number;
  body: ApiErrorBody | { person: unknown } | { ok: true };
}

/**
 * 사람 추가. **로그인을 보지 않는다** — 링크를 가진 누구나 추가할 수 있다는 것이
 * 이 기능의 전부다.
 *
 * 응답에 생년월일을 담지 않는다. 담으면 남의 지도를 연 사람이 거기 있는 모든
 * 사람의 생일을 읽게 된다. 화면이 쓰는 것은 이름·일주·구역뿐이다.
 */
export async function handleAddPerson(raw: unknown, deps: AddDeps): Promise<HandlerResult> {
  const map = await deps.findMap();
  if (!map) return { status: 404, body: { error: "mapNotFound" } };

  const parsed = addPersonSchema.safeParse(raw);
  if (!parsed.success) {
    return { status: 400, body: { error: "checkNameBirth" } };
  }

  const input = {
    name: parsed.data.name,
    year: parsed.data.birth.year,
    month: parsed.data.birth.month,
    day: parsed.data.birth.day,
    calendar: parsed.data.calendar,
    isLeapMonth: parsed.data.isLeapMonth,
  };

  // 스키마는 범위만 본다. 2월 31일이나 없는 윤달은 여기서 걸린다 — 저장한 뒤
  // 화면에서 조용히 사라지는 것보다 지금 거절하는 편이 낫다.
  const centerDay = dayPillarOf(map.center);
  if (!centerDay || !dayPillarOf(input)) {
    return { status: 400, body: { error: "invalidDate" } };
  }

  try {
    // deps.add(store.addMapPerson) 는 이미 있는 사람이면 그 행을 그대로 돌려준다 —
    // 새로 더한 것과 이미 있던 것을 여기서 가르지 않는다. 가르면 201/409 자체가
    // "이 생년월일이 맞다" 는 오라클이 된다(익명 호출자가 이름은 지도에서 이미 봤다).
    const row = await deps.add(map.id, input);
    // 응답의 person 에서 클라이언트(AddPersonModal)가 읽는 것은 id 뿐이다 — 화면은
    // router.refresh() 로 서버 컴포넌트가 그 언어로 다시 만든 목록을 받는다. 그래서
    // 장면명 언어는 여기서 의미가 없고 기본 언어로 둔다. 와이어에 언어가 필요해지면
    // route.ts 의 localeFromHeaders 를 deps 로 내리면 된다.
    const person = toMapPerson(DEFAULT_LOCALE, centerDay, row);
    if (!person) return { status: 400, body: { error: "invalidDate" } };
    return { status: 201, body: { person } };
  } catch (e) {
    if (e instanceof MapPeopleLimitError) return { status: 409, body: { error: "mapPeopleLimit", params: MAX_MAP_PEOPLE } };
    throw e;
  }
}

export interface DeleteDeps {
  findMap: () => Promise<MapRow | null>;
  /** 세션이 없으면 null */
  userId: string | null;
  personId: string;
  remove: (mapId: string, personId: string) => Promise<boolean>;
}

/**
 * 사람 삭제. 소유자만이다 — 누구나 추가할 수 있으니 지울 수 있는 사람이 있어야 한다.
 *
 * 비소유자에게 404 가 아니라 403 을 준다. profiles 의 getProfile 이 404 로 접는
 * 것은 id 를 증가시켜 남의 것을 훑는 것을 막기 위해서인데, 여기서는 요청자가
 * share_id 를 이미 알고 그 지도를 보고 있으므로 존재는 이미 알려진 사실이다.
 */
export async function handleDeletePerson(deps: DeleteDeps): Promise<HandlerResult> {
  const map = await deps.findMap();
  if (!map) return { status: 404, body: { error: "mapNotFound" } };
  if (deps.userId === null || deps.userId !== map.ownerUserId) {
    return { status: 403, body: { error: "mapOwnerOnly" } };
  }

  const removed = await deps.remove(map.id, deps.personId);
  if (!removed) return { status: 404, body: { error: "alreadyDeleted" } };
  return { status: 200, body: { ok: true } };
}
