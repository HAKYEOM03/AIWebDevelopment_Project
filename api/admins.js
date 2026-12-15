/**
 * 시험별 관리자 관리 — 총괄관리자만 쓸 수 있다.
 *   GET    /api/admins              등록된 관리자 목록
 *   POST   /api/admins              { id, name, exams: ["english", ...] }  추가 (이미 있으면 이름·담당 시험 변경)
 *   DELETE /api/admins?id=교번       삭제
 *   GET    /api/admins?me=1         (모든 관리자) 내 권한 확인 — 화면이 메뉴를 고를 때 쓴다
 * 등록한 사람은 학교 계정(교번/학번)으로 로그인하면 담당 시험의 관리자 화면이 열린다.
 */
import { isDatabaseConfigured } from "./_lib/db.js";
import { getAdmin, listExamAdmins, validateExamAdmin, saveExamAdmin, deleteExamAdmin } from "./_lib/admins.js";

export default async function handler(req, res) {
  if (!["GET", "POST", "DELETE"].includes(req.method)) {
    res.status(405).json({ ok: false, error: "지원하지 않는 요청입니다." });
    return;
  }

  try {
    const admin = await getAdmin(req);
    if (!admin) {
      res.status(401).json({ ok: false, error: "관리자 로그인이 필요합니다." });
      return;
    }

    if (req.method === "GET" && req.query?.me) {
      res.status(200).json({ ok: true, admin: { role: admin.role, name: admin.name, exams: admin.exams } });
      return;
    }

    if (admin.role !== "super") {
      res.status(403).json({ ok: false, error: "총괄관리자만 관리자를 관리할 수 있습니다." });
      return;
    }

    if (!isDatabaseConfigured()) {
      res.status(503).json({ ok: false, error: "DB가 연결되지 않았습니다." });
      return;
    }

    if (req.method === "GET") {
      res.status(200).json({ ok: true, admins: await listExamAdmins() });
      return;
    }

    if (req.method === "POST") {
      const body = req.body ?? {};
      const error = validateExamAdmin(body);
      if (error) {
        res.status(400).json({ ok: false, error });
        return;
      }
      await saveExamAdmin(body);
      res.status(200).json({ ok: true });
      return;
    }

    // DELETE
    const removed = await deleteExamAdmin(String(req.query?.id ?? ""));
    res.status(removed ? 200 : 404).json(removed ? { ok: true } : { ok: false, error: "등록되지 않은 관리자입니다." });
  } catch (err) {
    console.error("[api/admins]", err);
    const debug = process.env.VERCEL_ENV !== "production" ? err.message : undefined;
    res.status(502).json({ ok: false, error: "관리자 정보를 처리하는 중 오류가 발생했습니다.", debug });
  }
}
