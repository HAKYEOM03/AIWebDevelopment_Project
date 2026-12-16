/**
 * POST /api/space
 * 프론트엔드가 직접 학교 API를 호출하지 않고 이 함수를 거치도록 하는 프록시.
 * - API 키는 이 서버(Vercel 함수) 안에서만 사용되고 프론트엔드에는 절대 노출되지 않는다.
 * - subject는 화이트리스트로만 허용한다.
 * - 프론트가 보낸 값을 그대로 학교 API에 전달하지 않고, 필드를 하나씩 직접 조립한다.
 */
import { verifyStudentLogin, fetchGradExamInfo } from "./_lib/bibleApi.js";
import { createSessionCookie, createAdminCookie, getStudentNumFromRequest, isHttpsRequest } from "./_lib/session.js";
import { findExamAdmin } from "./_lib/admins.js";
import { fail, serverError } from "./_lib/http.js";

const ALLOWED_SUBJECTS = ["user", "gradExam"];

export default async function handler(req, res) {
  if (req.method !== "POST") {
    fail(res, 405, "POST 요청만 지원합니다.");
    return;
  }

  const body = req.body || {};
  const { subject } = body;

  if (!ALLOWED_SUBJECTS.includes(subject)) {
    fail(res, 400, "지원하지 않는 요청입니다.");
    return;
  }

  try {
    if (subject === "user") {
      const { studentId, password } = body;
      if (!studentId || !password) {
        fail(res, 400, "학번과 비밀번호를 입력하세요.");
        return;
      }

      const { success, userNum, userStatus } = await verifyStudentLogin(studentId, password);
      if (!success) {
        fail(res, 401, "학번 또는 비밀번호가 올바르지 않습니다.");
        return;
      }

      // 총괄관리자가 이 학교 계정 번호를 시험별 관리자로 등록해 두었으면 관리자 쿠키도 함께 준다.
      const examAdmin = await findExamAdmin(userNum).catch((err) => {
        console.error("[api/space] 관리자 확인 실패", err);
        return null;
      });
      const secure = isHttpsRequest(req);
      const cookies = [createSessionCookie(userNum, secure)];
      if (examAdmin) cookies.push(createAdminCookie(secure, { role: "exam", adminId: examAdmin.id }));
      res.setHeader("Set-Cookie", cookies);

      const admin = examAdmin ? { role: "exam", name: examAdmin.name, exams: examAdmin.exams } : undefined;
      res.status(200).json({ ok: true, studentNum: userNum, userStatus, admin });
      return;
    }

    // subject === "gradExam"
    // 학번은 절대 body에서 받지 않는다 — 로그인 세션(쿠키)에서 검증된 값만 사용한다.
    const studentNum = getStudentNumFromRequest(req);
    if (!studentNum) {
      fail(res, 401, "로그인이 필요합니다.");
      return;
    }

    const data = await fetchGradExamInfo(studentNum);
    res.status(200).json({ ok: true, data });
  } catch (err) {
    serverError(res, "api/space", "학교 API 호출 중 오류가 발생했습니다.", err);
  }
}
