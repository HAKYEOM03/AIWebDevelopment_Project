/**
 * PUT /api/settings/{key}   body: 그 설정의 값 전체 (JSON)
 * 관리자만 바꿀 수 있다 — 서버가 발급한 관리자 쿠키가 없으면 401.
 * 시험별 관리자가 보내면 담당 시험의 항목만 반영하고, 나머지 시험의 값은 DB에 있던 그대로 둔다.
 * key: examLocks | ddayLocks | examDates | introContent
 */
import { isDatabaseConfigured } from "../_lib/db.js";
import { validateSetting, writeSetting, readSettings } from "../_lib/settingsStore.js";
import { getAdmin } from "../_lib/admins.js";

export default async function handler(req, res) {
  if (req.method !== "PUT") {
    res.status(405).json({ ok: false, error: "PUT 요청만 지원합니다." });
    return;
  }

  if (!isDatabaseConfigured()) {
    res.status(503).json({ ok: false, error: "DB가 연결되지 않았습니다." });
    return;
  }

  try {
    const admin = await getAdmin(req);
    if (!admin) {
      res.status(401).json({ ok: false, error: "관리자 로그인이 필요합니다." });
      return;
    }

    const key = String(req.query?.key ?? "");
    const value = req.body;
    const error = validateSetting(key, value);
    if (error) {
      res.status(400).json({ ok: false, error });
      return;
    }

    let toSave = value;
    if (admin.role !== "super") {
      if (!Object.keys(value).some((examId) => admin.exams.includes(examId))) {
        res.status(403).json({ ok: false, error: "담당 시험의 설정만 바꿀 수 있습니다." });
        return;
      }
      const current = (await readSettings())[key] ?? {};
      const allowed = Object.fromEntries(Object.entries(value).filter(([examId]) => admin.exams.includes(examId)));
      toSave = { ...current, ...allowed };
    }

    await writeSetting(key, toSave);
    res.status(200).json({ ok: true });
  } catch (err) {
    console.error("[api/settings/key]", err);
    const debug = process.env.VERCEL_ENV !== "production" ? err.message : undefined;
    res.status(502).json({ ok: false, error: "설정을 저장하는 중 오류가 발생했습니다.", debug });
  }
}
