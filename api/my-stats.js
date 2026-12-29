/**
 * GET /api/my-stats?year=2026
 * 로그인한 학생 "본인"의 연습문제 통계 — 어느 파트·세트, 몇 번 문제가 가장 약한지 보여주기 위한 데이터.
 * 누구의 기록을 볼지는 요청이 아니라 로그인 세션(쿠키)에서만 정한다 (다른 학우 것은 조회할 수 없다).
 */
import { getStudentNumFromRequest } from "./_lib/session.js";
import { readYearRows, listYears, currentYear, isMockStats, studentKey } from "./_lib/statsStore.js";
import { aggregateForStudent } from "./_lib/statsAggregate.js";
import { fail, serverError, yearFrom } from "./_lib/http.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    fail(res, 405, "GET 요청만 지원합니다.");
    return;
  }

  const studentNum = getStudentNumFromRequest(req);
  if (!studentNum) {
    fail(res, 401, "로그인이 필요합니다.");
    return;
  }

  try {
    const year = yearFrom(req, currentYear());

    // 본인 기록만 DB에서 읽는다 — 다른 학우의 기록은 읽지도 않는다.
    const sid = studentKey(studentNum);
    const [years, rows] = await Promise.all([listYears(), readYearRows(year, { studentKey: sid })]);
    res.status(200).json({ ok: true, year, years, mock: isMockStats(), ...aggregateForStudent(rows, sid, req.query?.exam === "bible" ? "bible" : "english") });
  } catch (err) {
    serverError(res, "api/my-stats", "내 통계를 불러오는 중 오류가 발생했습니다.", err);
  }
}
