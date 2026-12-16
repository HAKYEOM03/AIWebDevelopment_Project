/**
 * 내 컴퓨터 개발용 API 서버 — api/ 폴더(JavaScript)의 기능을 http://localhost:5080 에서 실행한다.
 *
 *   node scripts/local-api.mjs      (터미널 1)
 *   npm run dev                     (터미널 2, .env.local에 API_PROXY_TARGET=http://localhost:5080)
 *
 * ASP.NET 서버(server/ExamServer)를 실행할 수 없을 때 화면에서 로그인 → 풀이 저장 → 통계를 확인하기 위한 것이다.
 * ASP.NET 서버나 DB를 검증해 주지는 않는다.
 *
 * - 로그인: 테스트 계정(api/_lib/bibleApi.js의 가짜 학생)은 가짜 응답을 쓰고,
 *   그 외 학번은 실제 학교 API로 확인한다 (.env.local의 BIBLE_API_KEY, BIBLE_API_URL 필요).
 * - 관리자: 이 개발 서버에서는 ASP.NET 개발 서버와 같은 테스트 관리자(admintest)를 쓴다.
 *   (이 파일은 내 컴퓨터에서만 실행되며 배포되는 api/ 의 관리자 설정에는 영향이 없다.)
 * - 풀이 기록은 항상 .local-data/stats.json 파일에 저장한다.
 * - 이 컴퓨터 안에서만 접속할 수 있다 (localhost).
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 5080;
const MAX_BODY_BYTES = 100_000;

const envFile = path.join(root, ".env.local");
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);

const dataDir = path.join(root, ".local-data");
fs.mkdirSync(dataDir, { recursive: true });

Object.assign(process.env, {
  VERCEL_ENV: "development",
  MOCK_BIBLE_API: "hybrid", // 테스트 계정만 가짜 응답, 나머지는 실제 학교 API
  MOCK_STATS: "true",
  MOCK_STATS_DEMO: "false", // 예시 데이터 없이, 실제로 푼 기록만 쌓는다
  MOCK_STATS_FILE: path.join(dataDir, "stats.json"),
  ADMIN_ID: "admintest",
  ADMIN_PASSWORD: "admintest",
});

if (!process.env.SESSION_SECRET) {
  console.error("[local-api] .env.local에 SESSION_SECRET이 필요합니다.");
  process.exit(1);
}
if (!process.env.BIBLE_API_KEY) {
  console.warn("[local-api] BIBLE_API_KEY가 없어 테스트 계정만 로그인할 수 있습니다.");
}

const NAMES = ["admin-login", "space", "me", "logout", "stats-record", "stats", "my-stats", "notices", "admins", "settings/index"];
const routes = new Map();
const loadHandler = async (file) => (await import(pathToFileURL(path.join(root, "api", file)).href)).default;
for (const name of NAMES) {
  routes.set(`/api/${name.replace(/\/index$/, "")}`, await loadHandler(`${name}.js`));
}
const settingsKeyHandler = await loadHandler("settings/[key].js"); // PUT /api/settings/<설정 이름>

/** 공지·설정·관리자 목록은 DB(DATABASE_URL)가 있어야 한다. 없으면 이 API들은 503으로 답하고 화면은 브라우저 저장을 쓴다. */
const hasDatabase = Boolean(process.env.DATABASE_URL || process.env.POSTGRES_URL);

function sendJson(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(body));
}

async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new Error("too large");
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : undefined;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const settingKey = /^\/api\/settings\/([^/]+)$/.exec(url.pathname)?.[1];
  const handler = settingKey ? settingsKeyHandler : routes.get(url.pathname);
  if (!handler) {
    sendJson(res, 404, { ok: false, error: "없는 API 주소입니다." });
    return;
  }

  try {
    req.body = await readBody(req);
  } catch {
    sendJson(res, 400, { ok: false, error: "요청 형식이 올바르지 않습니다." });
    return;
  }
  req.query = Object.fromEntries(url.searchParams);
  if (settingKey) req.query.key = decodeURIComponent(settingKey);

  // api/ 함수들은 Vercel 방식(res.status().json())으로 작성돼 있어 같은 모양을 만들어 준다.
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (body) => sendJson(res, res.statusCode, body);

  try {
    await handler(req, res);
  } catch (error) {
    console.error(`[local-api] ${url.pathname}`, error);
    if (!res.writableEnded) sendJson(res, 500, { ok: false, error: "서버 오류가 발생했습니다." });
  }
  console.log(`[local-api] ${req.method} ${url.pathname} → ${res.statusCode}`);
});

server.listen(PORT, "localhost", () => {
  const schoolApi = process.env.BIBLE_API_URL || "기본 주소";
  console.log(`[local-api] http://localhost:${PORT} 에서 실행 중`);
  console.log(`[local-api] 테스트 계정은 가짜 응답, 그 외 학번은 학교 API(${schoolApi}), 통계 저장 위치: .local-data/stats.json`);
  console.log(`[local-api] 공지·설정·관리자 목록: ${hasDatabase ? "DB(DATABASE_URL)에 저장" : "DB 없음 → 브라우저에 저장 (DATABASE_URL을 넣으면 DB 사용)"}`);
});
