/**
 * GET /api/settings
 * 관리자 설정(시험·D-DAY 잠금, 시험 날짜, 소개 내용)을 돌려준다. 화면을 그리는 데 필요한 공개 정보라 누구나 읽을 수 있다.
 * DB가 연결되지 않았으면 503을 주고, 화면은 예전처럼 브라우저에만 저장하는 방식으로 동작한다.
 */
import { isDatabaseConfigured } from "../_lib/db.js";
import { readSettings } from "../_lib/settingsStore.js";
import { fail, serverError } from "../_lib/http.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    fail(res, 405, "GET 요청만 지원합니다.");
    return;
  }

  if (!isDatabaseConfigured()) {
    fail(res, 503, "DB가 연결되지 않았습니다.");
    return;
  }

  try {
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({ ok: true, settings: await readSettings() });
  } catch (err) {
    serverError(res, "api/settings", "설정을 불러오는 중 오류가 발생했습니다.", err);
  }
}
