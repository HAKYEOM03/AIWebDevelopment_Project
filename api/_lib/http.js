/** API 핸들러가 함께 쓰는 응답 도우미 */

/** 실패 응답 */
export function fail(res, status, error) {
  res.status(status).json({ ok: false, error });
}

/**
 * 예상하지 못한 오류(502).
 * 배포(production)가 아닐 때만 실제 원인(debug)을 함께 내려줘서 터미널 로그 없이도 화면에서 볼 수 있게 한다.
 */
export function serverError(res, tag, error, err) {
  console.error(`[${tag}]`, err);
  const debug = process.env.VERCEL_ENV !== "production" ? err.message : undefined;
  res.status(502).json({ ok: false, error, debug });
}

/** ?year=2026 처럼 네 자리 숫자일 때만 그 값을, 아니면 fallback을 쓴다. */
export function yearFrom(req, fallback) {
  const year = String(req.query?.year ?? "");
  return /^\d{4}$/.test(year) ? year : fallback;
}
