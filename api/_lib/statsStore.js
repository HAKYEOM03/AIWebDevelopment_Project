/**
 * 연습문제 풀이 기록(통계) 저장소.
 * 학생이 연습문제를 한 번 풀고 제출하면, "파트·세트별로 한 줄"(푼 문제 번호 + 틀린 문제 번호)을
 * DB(PostgreSQL, practice_records 표)에 쌓는다. 문제 하나마다 한 줄씩 쌓지 않아서 표가 작게 유지된다.
 * 관리자 화면은 이 줄들을 읽어서 파트·세트·문제별 통계를, 학생 화면은 자기 줄만 읽어서 개인 통계를 계산한다.
 *
 * 개인정보: 학번·이름은 저장하지 않는다. "학우ID"는 학번을 서버 비밀키로 일방향 암호화(HMAC)한 값이라
 * DB만 봐서는 누구인지 알 수 없고, 같은 학우의 기록끼리만 묶을 수 있다.
 *
 * 보관 기간: 2년(RETENTION_DAYS)이 지난 기록은 db.js가 하루에 한 번 자동으로 지운다.
 * 개발용 mock: MOCK_STATS=true이면 DB 대신 임시 폴더의 파일에 저장한다 (production에서는 무시됨).
 */
import crypto from "node:crypto";
import { query, ensureDatabase } from "./db.js";
import { COL } from "./statsAggregate.js";
import { loadMock, saveMock } from "./statsMock.js";

const MODES = ["SET", "TEST", "EXAM"];

/** 통계를 기록할 수 있는 시험과 파트·세트 범위. */
const RECORDABLE_EXAMS = { english: { parts: [1, 2, 3, 4, 5, 6, 7], sets: [1, 2, 3] }, bible: { parts: Array.from({ length: 12 }, (_, i) => i + 1), sets: Array.from({ length: 11 }, (_, i) => i + 1) } };
const BIBLE_SECTIONS = [[1,120,20],[121,200,20],[201,290,20],[291,400,20],[801,830,10],[831,840,10],[841,875,10],[401,555,20],[556,595,20],[596,800,20],[876,915,10],[916,950,10]];
const validBibleQuestion = (part, set, qid) => {
  const [start, end, size] = BIBLE_SECTIONS[part-1] ?? [];
  return qid >= start && qid <= end && set === Math.floor((qid-start)/size)+1;
};
const MAX_RESULTS_PER_REQUEST = 300;

export function isMockStats() {
  return process.env.MOCK_STATS === "true" && process.env.VERCEL_ENV !== "production";
}

/* ---------------- 시간 (한국 시간 기준) ---------------- */

function kstTimestamp(date = new Date()) {
  // sv-SE 형식이 "2026-09-17 14:03:22" 모양으로 나온다.
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Seoul",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
    hour12: false,
  }).format(date);
}

export const yearOf = (timestamp) => timestamp.slice(0, 4);
export const currentYear = () => yearOf(kstTimestamp());

/* ---------------- 학우ID (학번을 일방향 암호화) ---------------- */

/**
 * 학번 → 같은 학번이면 항상 같고, 되돌릴 수는 없는 16자리 값.
 * 비밀키(STATS_ID_SECRET, 없으면 SESSION_SECRET)가 바뀌면 이전 기록과 연결이 끊기니 함부로 바꾸지 않는다.
 */
export function studentKey(studentNum) {
  const secret = process.env.STATS_ID_SECRET || process.env.SESSION_SECRET;
  if (!secret) throw new Error("STATS_ID_SECRET 또는 SESSION_SECRET 환경변수가 필요합니다.");
  return crypto.createHmac("sha256", secret).update(`stats-student:${studentNum}`).digest("hex").slice(0, 16);
}

/* ---------------- 입력 검사 → 저장할 행 ---------------- */

/**
 * 브라우저가 보낸 "문제별 결과" 목록을 검사해서, 파트·세트별로 한 줄씩 종합한 행으로 바꾼다.
 * 서버는 클라이언트를 믿지 않고, 허용된 시험/파트/세트/모드와 숫자 범위만 받는다.
 * 한 번의 요청 = 한 번의 풀이(시도)이므로 같은 시도ID를 붙이고, 모드도 하나여야 한다.
 */
export function buildRows(results, studentNum, now = new Date()) {
  if (!Array.isArray(results) || results.length === 0 || results.length > MAX_RESULTS_PER_REQUEST) {
    return { error: "기록할 결과 개수가 올바르지 않습니다." };
  }

  const groups = new Map();
  let mode;
  for (const item of results) {
    const exam = RECORDABLE_EXAMS[item?.examId];
    const part = Number(item?.part);
    const set = Number(item?.set);
    const qid = Number(item?.qid);
    const valid =
      exam &&
      exam.parts.includes(part) &&
      exam.sets.includes(set) &&
      Number.isInteger(qid) && qid >= 1 && qid <= 2000 &&
      (item.examId !== "bible" || validBibleQuestion(part, set, qid)) &&
      typeof item.correct === "boolean" &&
      MODES.includes(item.mode);
    if (!valid) return { error: "올바르지 않은 결과 값이 들어있습니다." };

    mode ??= item.mode;
    if (item.mode !== mode) return { error: "한 번의 풀이에는 하나의 모드만 담을 수 있습니다." };

    const key = `${item.examId}|${part}|${set}`;
    const group = groups.get(key) ?? { examId: item.examId, part, set, asked: new Set(), wrong: new Set() };
    group.asked.add(qid);
    if (!item.correct) group.wrong.add(qid); // 같은 문제가 섞여 들어와도 한 번이라도 틀렸으면 오답
    groups.set(key, group);
  }

  const timestamp = kstTimestamp(now);
  const sid = studentKey(studentNum);
  const attemptId = crypto.randomBytes(5).toString("hex");
  const numeric = (set) => [...set].sort((a, b) => a - b);

  const rows = [...groups.values()].map((g) => {
    const asked = numeric(g.asked);
    const wrong = numeric(g.wrong);
    return [timestamp, g.examId, g.part, g.set, mode, sid, attemptId, asked.length, wrong.length, asked.join(","), wrong.join(",")];
  });
  return { rows, year: yearOf(timestamp), recordedAt: now };
}

/* ---------------- 저장 / 조회 (PostgreSQL) ---------------- */

/** DB 한 행 → 집계 코드가 쓰는 배열 */
const toRow = (r) => [
  r.RecordedAt, r.ExamId, r.Part, r.SetNo, r.Mode, r.StudentKey, r.AttemptId,
  r.AskedCount, r.WrongCount, r.AskedList, r.WrongList,
];

/** 검사를 통과한 행들을 한 번의 INSERT로 저장한다. */
export async function appendResultRows(rows, year, recordedAt = new Date()) {
  if (isMockStats()) {
    const data = loadMock(currentYear());
    (data.years[year] ??= []).push(...rows);
    saveMock(data);
    return;
  }

  await ensureDatabase();

  const params = [];
  const values = rows.map((row) => {
    params.push(
      recordedAt, Number(year), row[COL.exam], row[COL.part], row[COL.set], row[COL.mode], row[COL.sid],
      row[COL.attempt], row[COL.asked], row[COL.wrong], row[COL.askedList], row[COL.wrongList]
    );
    const base = params.length - 12;
    return `(${Array.from({ length: 12 }, (_, i) => `$${base + i + 1}`).join(", ")})`;
  });

  await query(
    `INSERT INTO practice_records
      ("RecordedAt", "Year", "ExamId", "Part", "SetNo", "Mode", "StudentKey", "AttemptId",
       "AskedCount", "WrongCount", "AskedList", "WrongList")
     VALUES ${values.join(", ")}`,
    params
  );
}

/**
 * 해당 연도의 기록 행들. studentKey를 주면 그 학우의 기록만 DB에서 읽는다
 * (학생 화면은 다른 학우의 기록을 아예 읽지 않는다).
 */
export async function readYearRows(year, { studentKey: sid } = {}) {
  if (isMockStats()) {
    const rows = loadMock(currentYear()).years[year] ?? [];
    return sid ? rows.filter((row) => row[COL.sid] === sid) : rows;
  }

  await ensureDatabase();
  const columns = `"RecordedAt", "ExamId", "Part", "SetNo", "Mode", "StudentKey", "AttemptId",
    "AskedCount", "WrongCount", "AskedList", "WrongList"`;
  const rows = sid
    ? await query(`SELECT ${columns} FROM practice_records WHERE "Year" = $1 AND "StudentKey" = $2`, [Number(year), sid])
    : await query(`SELECT ${columns} FROM practice_records WHERE "Year" = $1`, [Number(year)]);
  return rows.map(toRow);
}

/** 기록이 있는 연도 목록 (최신순). 올해는 아직 기록이 없어도 항상 포함한다. */
export async function listYears() {
  let years;
  if (isMockStats()) {
    years = Object.keys(loadMock(currentYear()).years);
  } else {
    await ensureDatabase();
    years = (await query(`SELECT DISTINCT "Year" FROM practice_records`)).map((r) => String(r.Year));
  }
  return [...new Set([...years, currentYear()])].sort().reverse();
}
