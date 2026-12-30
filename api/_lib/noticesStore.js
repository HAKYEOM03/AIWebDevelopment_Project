/**
 * 공지사항 저장소 (DB의 notices 표).
 * examId는 "general"(전체 공지, 총괄관리자만) 또는 시험 id(그 시험 관리자 또는 총괄관리자).
 */
import { query, ensureDatabase } from "./db.js";
import { EXAM_IDS } from "./admins.js";

export const NOTICE_EXAMS = ["general", ...EXAM_IDS];

const kstToday = () =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

const toNotice = (r) => ({
  id: Number(r.Id),
  examId: r.ExamId,
  title: r.Title,
  content: r.Content,
  important: Boolean(r.Important),
  date: r.NoticeDate,
});

/** 최신순 공지 목록 */
export async function listNotices() {
  await ensureDatabase();
  const rows = await query(
    `SELECT "Id"::text AS "Id", "ExamId", "Title", "Content", "Important", "NoticeDate"
     FROM notices ORDER BY "NoticeDate" DESC, "Id" DESC`
  );
  // 없어진 시험의 옛 공지는 보여주지 않는다
  return rows.map(toNotice).filter((n) => NOTICE_EXAMS.includes(n.examId));
}

/** 입력 검사. 문제가 없으면 null, 있으면 오류 문장. */
export function validateNotice({ examId, title, content, important } = {}) {
  if (!NOTICE_EXAMS.includes(examId)) return "공지 대상이 올바르지 않습니다.";
  if (typeof title !== "string" || !title.trim() || title.trim().length > 200) return "제목을 1~200자로 입력하세요.";
  if (content !== undefined && (typeof content !== "string" || content.length > 5000)) return "내용은 5000자까지 쓸 수 있습니다.";
  if (important !== undefined && typeof important !== "boolean") return "중요 표시 값이 올바르지 않습니다.";
  return null;
}

export async function addNotice({ examId, title, content = "", important = false }) {
  await ensureDatabase();
  const rows = await query(
    `INSERT INTO notices ("ExamId", "Title", "Content", "Important", "NoticeDate", "CreatedAt")
     VALUES ($1, $2, $3, $4, $5, now()) RETURNING "Id"::text AS "Id"`,
    [examId, title.trim(), content.trim(), important, kstToday()]
  );
  return Number(rows[0].Id);
}

/** 공지 하나의 대상 시험 (없으면 null) */
export async function findNoticeExam(id) {
  await ensureDatabase();
  const rows = await query(`SELECT "ExamId" FROM notices WHERE "Id" = $1`, [id]);
  return rows.length ? rows[0].ExamId : null;
}

export async function deleteNotice(id) {
  await ensureDatabase();
  await query(`DELETE FROM notices WHERE "Id" = $1`, [id]);
}
