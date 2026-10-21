import type { Locale } from "@/i18n/locales";
import { t } from "@/i18n/messages/common";
import type { UserProfile } from "./users";

/**
 * 헤더·내비에 찍을 표시 이름. 어떤 입력이 와도 빈 문자열을 돌려주지 않는다.
 * 소셜 제공자가 이름을 안 주거나 공백만 주는 경우의 폴백("회원")은 언어를 따른다.
 */
export function resolveDisplayName(
  user: Pick<UserProfile, "displayName"> | null,
  locale: Locale,
): string {
  return user?.displayName?.trim() || t(locale).member;
}

/** 아바타에 넣을 첫 글자. 서로게이트 페어(이모지)를 반 토막 내지 않으려고 전개한다. */
export function displayInitial(displayName: string): string {
  return [...displayName][0] ?? "?";
}
