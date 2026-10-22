"use client";

import {
  RELATION_TYPES,
  ROLE_MAX_LENGTH,
  type RelationInput,
  type RelationTypeId,
} from "@/lib/matches/relation-types";
import { useLocale } from "@/i18n/client";
import type { Locale } from "@/i18n/locales";
import { t } from "@/i18n/messages/match";
import { relationLabel, roleLabels } from "@/i18n/messages/relations";

const CHIP =
  "rounded-full border-[1.5px] px-4 py-[9px] text-[13.5px] font-semibold transition-colors";
const CHIP_ON = "border-accent bg-accent-50 text-accent";
const CHIP_OFF = "border-slate-200 bg-white text-slate-600 hover:border-slate-300";
const FIELD =
  "w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-slate-400";
const HINT = "text-[12px] text-slate-500 mt-1";

interface Props {
  value: RelationInput;
  onChange: (next: RelationInput) => void;
  /** 역할 칸의 라벨에 쓰는 이름 — "김동진은" */
  subjectName: string;
  counterpartName: string;
}

/** 공백만 넣은 칸은 채운 것이 아니다 — roleText 의 `.trim().min(1)` 과 같은 판정이다. */
const filled = (role: string | null) => (role ?? "").trim().length > 0;

/** 유형을 고르면 역할이 그 유형의 기본값으로 초기화된다 — 어긋난 조합은 API 가 막는다. */
function withType(type: RelationTypeId | null): RelationInput {
  if (type === null) return { type: null, subjectRole: null, counterpartRole: null };
  const roles = RELATION_TYPES[type].roles;
  if (roles === null) return { type, subjectRole: null, counterpartRole: null };
  if (roles === "free") return { type, subjectRole: "", counterpartRole: "" };
  return { type, subjectRole: roles[0], counterpartRole: roles[1] };
}

/**
 * 고정 역할의 표시명. 값(value.subjectRole)은 relation-types 의 한국어 정식이고 저장·전송도
 * 그대로다 — 화면은 그 값이 유형의 몇 번째 자리인지로 언어별 표시명을 찾는다(스펙 §3).
 * 자리를 못 찾으면(있을 수 없지만) 값을 그대로 보여준다.
 */
function shownRole(locale: Locale, type: RelationTypeId, role: string | null): string {
  const roles = RELATION_TYPES[type].roles;
  if (!Array.isArray(roles) || role === null) return role ?? "";
  const idx = roles.indexOf(role);
  return idx === -1 ? role : (roleLabels(locale, type)?.[idx] ?? role);
}

export function RelationPicker({ value, onChange, subjectName, counterpartName }: Props) {
  const locale = useLocale();
  const m = t(locale).relation;
  const roles = value.type === null ? null : RELATION_TYPES[value.type].roles;

  return (
    <section>
      <h2 className="mb-1 text-[15px] font-bold tracking-[-0.01em]">{m.title}</h2>
      <p className="mb-3 text-[13px] text-slate-400">{m.hint}</p>

      <div className="flex flex-wrap gap-2">
        {(Object.keys(RELATION_TYPES) as RelationTypeId[]).map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={value.type === id}
            onClick={() => onChange(withType(value.type === id ? null : id))}
            className={`${CHIP} ${value.type === id ? CHIP_ON : CHIP_OFF}`}
          >
            {relationLabel(locale, id)}
          </button>
        ))}
      </div>

      {Array.isArray(roles) && value.type !== null && (
        <button
          type="button"
          onClick={() =>
            onChange({ ...value, subjectRole: value.counterpartRole, counterpartRole: value.subjectRole })
          }
          className="mt-3 text-sm font-bold text-accent"
        >
          {m.swap(subjectName, shownRole(locale, value.type, value.subjectRole))}
        </button>
      )}

      {/*
        두 칸을 다 채워야 제출이 열린다(MatchForm 의 canSubmit). 어느 칸이 비었는지
        말해 주지 않으면 사용자는 버튼이 왜 안 눌리는지 알 방법이 없다 — 스키마를
        느슨하게 푸는 대신 화면이 남은 일을 가리킨다.
      */}
      {roles === "free" && (
        <div className="mt-3 space-y-2 rounded-2xl border border-slate-200 bg-white p-4">
          <label className="flex items-start gap-3">
            <span className="w-20 shrink-0 pt-2.5 text-[13px] text-gray-500">{m.roleOf(subjectName)}</span>
            <span className="min-w-0 flex-1">
              <input
                className={FIELD}
                maxLength={ROLE_MAX_LENGTH}
                placeholder={m.example.subject}
                aria-invalid={!filled(value.subjectRole)}
                value={value.subjectRole ?? ""}
                onChange={(e) => onChange({ ...value, subjectRole: e.target.value })}
              />
              {!filled(value.subjectRole) && (
                <span className={`block ${HINT}`}>{m.roleHint(subjectName)}</span>
              )}
            </span>
          </label>
          <label className="flex items-start gap-3">
            <span className="w-20 shrink-0 pt-2.5 text-[13px] text-gray-500">
              {m.roleOf(counterpartName)}
            </span>
            <span className="min-w-0 flex-1">
              <input
                className={FIELD}
                maxLength={ROLE_MAX_LENGTH}
                placeholder={m.example.counterpart}
                aria-invalid={!filled(value.counterpartRole)}
                value={value.counterpartRole ?? ""}
                onChange={(e) => onChange({ ...value, counterpartRole: e.target.value })}
              />
              {!filled(value.counterpartRole) && (
                <span className={`block ${HINT}`}>{m.roleHint(counterpartName)}</span>
              )}
            </span>
          </label>
        </div>
      )}
    </section>
  );
}
