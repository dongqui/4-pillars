import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Locale } from "@/i18n/locales";
import { t } from "@/i18n/messages/map";
import { getSession } from "@/lib/auth/session";
import { getMapByShareId, listMapPeople } from "@/lib/maps/store";
import { isMapEnabled } from "@/lib/maps/enabled";
import { centerOf, dayPillarOf, toMapPerson } from "../_lib/to-map-people";
import { MapShell } from "../_components/MapShell";

/** locale 은 상위 레이아웃이 이미 검증했다 — 잘못된 값은 거기서 404 다. */
type Params = { params: Promise<{ locale: Locale; share: string }> };

/**
 * 이 라우트가 쓰는 지도 전부. generateMetadata 와 페이지가 같은 것을 봐야 한다 —
 * 따로 읽으면 (1) 요청 하나에 DB 왕복이 두 배가 되고 (2) 두 곳의 판정이 갈려
 * 본문은 404 인데 <title> 에는 주인 이름이 남는 일이 생긴다.
 *
 * cache() 는 한 요청 안에서만 유효하다 — 요청 사이에 지도를 캐싱하지 않는다.
 * locale 이 인자인 것은 장면명이 그 언어로 만들어지기 때문이다(characterView).
 */
const loadMap = cache(async (locale: Locale, shareId: string) => {
  // 꺼져 있으면 없는 지도와 똑같이 다룬다 — 본문은 404, 제목에도 주인 이름이 안 남는다.
  if (!isMapEnabled()) return null;

  const map = await getMapByShareId(shareId);
  if (!map) return null;

  // center 는 두 가지로 쓰인다: (1) 관문 — 중심을 못 세우면 지도가 성립하지
  // 않는다. (2) 상세 시트의 오행 다리 문장이 "내가 무슨 오행인가"를 알아야
  // 해서 element 만 화면으로 내려보낸다. 이름·일주는 여전히 안 내려간다 —
  // 중심 노드는 "나" 를 그린다(SelfCore).
  const center = centerOf(locale, map.center.name, map.center);
  const centerDay = dayPillarOf(map.center);
  // 중심을 못 세우면 지도가 성립하지 않는다. 없는 지도와 똑같이 다룬다 —
  // 제목만 살아남으면 그것이 곧 "이 링크는 실재한다"는 신호가 된다.
  if (!center || !centerDay) return null;

  const rows = await listMapPeople(map.id);
  // 계산되지 않는 사람은 조용히 뺀다 — 한 명 때문에 지도 전체가 500 이 되면 안 된다.
  const people = rows
    .map((row) => toMapPerson(locale, centerDay, row))
    .filter((p): p is NonNullable<typeof p> => p !== null);

  return { map, people, centerElement: center.element };
});

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, share } = await params;
  const m = t(locale).meta;
  const loaded = await loadMap(locale, share);
  if (!loaded) return { title: m.title };

  const { map, people } = loaded;
  return {
    title: m.titleOf(map.center.name),
    description: m.description(people.length),
    // 링크를 아는 사람만 보는 것이 전제다. 검색에 잡히면 그 전제가 깨진다.
    robots: { index: false, follow: false },
  };
}

export default async function MapPage({ params }: Params) {
  const { locale, share } = await params;

  const loaded = await loadMap(locale, share);
  if (!loaded) notFound();

  const { map, people, centerElement } = loaded;
  const session = await getSession();

  return (
    <MapShell
      people={people}
      centerElement={centerElement}
      isOwner={session?.userId === map.ownerUserId}
      shareId={map.shareId}
      loggedIn={session !== null}
    />
  );
}
