/**
 * 공지사항
 *   GET    /api/notices            누구나 — 공지 목록 (최신순)
 *   POST   /api/notices            관리자 — { examId, title, content, important }
 *   DELETE /api/notices?id=번호     관리자 — 삭제
 * 전체 공지("general")는 총괄관리자만, 시험 공지는 그 시험 관리자나 총괄관리자만 쓰고 지울 수 있다.
 * DB가 연결되지 않았으면 503을 주고, 화면은 예전처럼 브라우저에만 저장한다.
 */
import { isDatabaseConfigured } from "./_lib/db.js";
import { getAdmin, canManageExam } from "./_lib/admins.js";
import { listNotices, validateNotice, addNotice, findNoticeExam, deleteNotice } from "./_lib/noticesStore.js";

/** 이 관리자가 해당 대상의 공지를 다룰 수 있는지 */
const canWrite = (admin, examId) => (examId === "general" ? admin.role === "super" : canManageExam(admin, examId));

export default async function handler(req, res) {
  if (!["GET", "POST", "DELETE"].includes(req.method)) {
    res.status(405).json({ ok: false, error: "지원하지 않는 요청입니다." });
    return;
  }

  if (!isDatabaseConfigured()) {
    res.status(503).json({ ok: false, error: "DB가 연결되지 않았습니다." });
    return;
  }

  try {
    if (req.method === "GET") {
      res.setHeader("Cache-Control", "no-store");
      res.status(200).json({ ok: true, notices: await listNotices() });
      return;
    }

    const admin = await getAdmin(req);
    if (!admin) {
      res.status(401).json({ ok: false, error: "관리자 로그인이 필요합니다." });
      return;
    }

    if (req.method === "POST") {
      const body = req.body ?? {};
      const error = validateNotice(body);
      if (error) {
        res.status(400).json({ ok: false, error });
        return;
      }
      if (!canWrite(admin, body.examId)) {
        res.status(403).json({ ok: false, error: "담당 시험의 공지만 쓸 수 있습니다." });
        return;
      }
      res.status(200).json({ ok: true, id: await addNotice(body) });
      return;
    }

    // DELETE
    const id = Number(req.query?.id);
    const examId = Number.isInteger(id) && id > 0 ? await findNoticeExam(id) : null;
    if (!examId) {
      res.status(404).json({ ok: false, error: "없는 공지입니다." });
      return;
    }
    if (!canWrite(admin, examId)) {
      res.status(403).json({ ok: false, error: "담당 시험의 공지만 지울 수 있습니다." });
      return;
    }
    await deleteNotice(id);
    res.status(200).json({ ok: true });
  } catch (err) {
    console.error("[api/notices]", err);
    const debug = process.env.VERCEL_ENV !== "production" ? err.message : undefined;
    res.status(502).json({ ok: false, error: "공지사항을 처리하는 중 오류가 발생했습니다.", debug });
  }
}
