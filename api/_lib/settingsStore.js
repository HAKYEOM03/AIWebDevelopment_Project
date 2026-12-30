/**
 * 관리자 설정 저장소 — 시험 잠금, D-DAY 잠금, 시험 날짜, 소개 내용.
 * DB의 site_settings 표에 "키 하나 = JSON 하나"로 저장한다 (ASP.NET 서버와 같은 표).
 * 관리자가 바꾸면 모든 학생 화면에 똑같이 적용된다.
 */
import { query, ensureDatabase } from "./db.js";

const EXAM_IDS = ["english", "bible"];
export const SETTING_KEYS = ["examLocks", "ddayLocks", "examDates", "introContent"];
const MAX_VALUE_LENGTH = 100_000;

/** 저장된 설정 전부 { examLocks: {...}, ... }. 깨진 값은 건너뛴다. */
export async function readSettings() {
  await ensureDatabase();
  const rows = await query(`SELECT "Key", "ValueJson" FROM site_settings`);
  const settings = {};
  for (const row of rows) {
    try {
      // 예전에 저장된 없어진 시험의 값은 빼고 돌려준다 (그대로 두면 다시 저장할 때 거절된다)
      const value = JSON.parse(row.ValueJson);
      settings[row.Key] = Object.fromEntries(Object.entries(value).filter(([examId]) => EXAM_IDS.includes(examId)));
    } catch {
      // 깨진 값은 무시 — 화면은 기본값을 쓴다
    }
  }
  return settings;
}

/** 설정 하나의 모양을 검사한다. 문제가 없으면 null, 있으면 오류 문장. */
export function validateSetting(key, value) {
  if (!SETTING_KEYS.includes(key)) return "지원하지 않는 설정입니다.";
  if (!value || typeof value !== "object" || Array.isArray(value)) return "설정 값의 형식이 올바르지 않습니다.";
  if (JSON.stringify(value).length > MAX_VALUE_LENGTH) return "설정 값이 너무 큽니다.";

  for (const [examId, item] of Object.entries(value)) {
    if (!EXAM_IDS.includes(examId)) return `알 수 없는 시험입니다: ${examId}`;
    const ok =
      key === "examLocks" || key === "ddayLocks"
        ? typeof item === "boolean"
        : key === "examDates"
          ? typeof item === "string" && !Number.isNaN(Date.parse(item))
          : item !== null && typeof item === "object" && !Array.isArray(item);
    if (!ok) return `${examId}의 값이 올바르지 않습니다.`;
  }
  return null;
}

/** 설정 하나를 통째로 바꾼다 (없으면 새로 만든다). */
export async function writeSetting(key, value) {
  await ensureDatabase();
  await query(
    `INSERT INTO site_settings ("Key", "ValueJson", "UpdatedAt") VALUES ($1, $2, now())
     ON CONFLICT ("Key") DO UPDATE SET "ValueJson" = EXCLUDED."ValueJson", "UpdatedAt" = EXCLUDED."UpdatedAt"`,
    [key, JSON.stringify(value)]
  );
}
