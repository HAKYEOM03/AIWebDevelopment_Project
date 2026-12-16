/**
 * PUT /api/settings/{key}   body: 그 설정의 값 전체 (JSON)
 * 관리자만 바꿀 수 있다 — 서버가 발급한 관리자 쿠키가 없으면 401.
 * 시험별 관리자가 보내면 담당 시험의 항목만 반영하고, 나머지 시험의 값은 DB에 있던 그대로 둔다.
 * key: examLocks | ddayLocks | examDates | introContent
 */
import { isDatabaseConfigured } from "../_lib/db.js";
import { validateSetting, writeSetting, readSettings } from "../_lib/settingsStore.js";
import { getAdmin } from "../_lib/admins.js";
import { fail, serverError } from "../_lib/http.js";

export default async function handler(req, res) {
  if (req.method !== "PUT") {
    fail(res, 405, "PUT 요청만 지원합니다.");
    return;
  }

  if (!isDatabaseConfigured()) {
    fail(res, 503, "DB가 연결되지 않았습니다.");
    return;
  }

  try {
    const admin = await getAdmin(req);
    if (!admin) {
      fail(res, 401, "관리자 로그인이 필요합니다.");
      return;
    }

    const key = String(req.query?.key ?? "");
    const value = req.body;
    const error = validateSetting(key, value);
    if (error) {
      fail(res, 400, error);
      return;
    }

    let toSave = value;
    if (admin.role !== "super") {
      if (!Object.keys(value).some((examId) => admin.exams.includes(examId))) {
        fail(res, 403, "담당 시험의 설정만 바꿀 수 있습니다.");
        return;
      }
      const current = (await readSettings())[key] ?? {};
      const allowed = Object.fromEntries(Object.entries(value).filter(([examId]) => admin.exams.includes(examId)));
      toSave = { ...current, ...allowed };
    }

    await writeSetting(key, toSave);
    res.status(200).json({ ok: true });
  } catch (err) {
    serverError(res, "api/settings/key", "설정을 저장하는 중 오류가 발생했습니다.", err);
  }
}
