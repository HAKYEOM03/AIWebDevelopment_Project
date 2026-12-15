/**
 * 관리자 권한.
 * - 총괄관리자: 환경변수 ADMIN_ID / ADMIN_PASSWORD 계정. 모든 시험 + 관리자 추가·삭제.
 * - 시험별 관리자: 총괄관리자가 학교 계정 번호(교번/학번)를 담당 시험과 함께 등록한 사람.
 *   학교 계정으로 로그인하면 담당 시험의 잠금·D-DAY·날짜·소개·공지·통계만 다룰 수 있다.
 * 권한은 화면에서 버튼을 숨기는 것과 별개로 서버가 매 요청마다 확인한다.
 */
import { query, ensureDatabase, isDatabaseConfigured } from "./db.js";
import { readAdminSession } from "./session.js";

export const EXAM_IDS = ["english", "bible", "computer"];
const ID_PATTERN = /^[A-Za-z0-9_-]{3,20}$/;

const parseExams = (text) =>
  String(text ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter((s) => EXAM_IDS.includes(s));

const SUPER_ADMIN = Object.freeze({ role: "super", id: "super", name: "총괄관리자", exams: EXAM_IDS });

/** 등록된 시험별 관리자 한 명 (없으면 null) */
export async function findExamAdmin(id) {
  if (!isDatabaseConfigured() || !id) return null;
  await ensureDatabase();
  const rows = await query(`SELECT "Id", "Name", "Exams" FROM admin_users WHERE "Id" = $1`, [String(id)]);
  if (rows.length === 0) return null;
  const exams = parseExams(rows[0].Exams);
  return exams.length ? { role: "exam", id: rows[0].Id, name: rows[0].Name, exams } : null;
}

/**
 * 요청한 사람이 관리자면 { role, id, name, exams }, 아니면 null.
 * 시험별 관리자는 쿠키가 아니라 DB를 기준으로 판단한다 — 총괄관리자가 권한을 바꾸거나 지우면 바로 적용된다.
 */
export async function getAdmin(req) {
  const session = readAdminSession(req);
  if (!session) return null;
  if (session.role === "super") return SUPER_ADMIN;
  return findExamAdmin(session.adminId);
}

export const canManageExam = (admin, examId) => Boolean(admin) && admin.exams.includes(examId);

/* ---------------- 관리자 목록 (총괄관리자 전용) ---------------- */

export async function listExamAdmins() {
  await ensureDatabase();
  const rows = await query(`SELECT "Id", "Name", "Exams", "CreatedAt" FROM admin_users ORDER BY "CreatedAt"`);
  return rows.map((r) => ({ id: r.Id, name: r.Name, exams: parseExams(r.Exams), createdAt: r.CreatedAt }));
}

/** 입력 검사. 문제가 없으면 null, 있으면 오류 문장. */
export function validateExamAdmin({ id, name, exams } = {}) {
  if (typeof id !== "string" || !ID_PATTERN.test(id.trim())) return "학교 계정 번호는 영문·숫자 3~20자로 입력하세요.";
  if (typeof name !== "string" || !name.trim() || name.trim().length > 50) return "이름(메모)을 1~50자로 입력하세요.";
  if (!Array.isArray(exams) || exams.length === 0 || exams.some((e) => !EXAM_IDS.includes(e)))
    return "담당 시험을 하나 이상 고르세요.";
  return null;
}

/** 추가하거나, 이미 있으면 이름·담당 시험을 바꾼다. */
export async function saveExamAdmin({ id, name, exams }) {
  await ensureDatabase();
  const examText = EXAM_IDS.filter((e) => exams.includes(e)).join(",");
  await query(
    `INSERT INTO admin_users ("Id", "Name", "Exams", "CreatedAt") VALUES ($1, $2, $3, now())
     ON CONFLICT ("Id") DO UPDATE SET "Name" = EXCLUDED."Name", "Exams" = EXCLUDED."Exams"`,
    [id.trim(), name.trim(), examText]
  );
}

export async function deleteExamAdmin(id) {
  await ensureDatabase();
  const rows = await query(`DELETE FROM admin_users WHERE "Id" = $1 RETURNING "Id"`, [String(id)]);
  return rows.length > 0;
}
