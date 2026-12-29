/**
 * 연습문제 통계(/api/stats, /api/my-stats, /api/stats-record) 호출 전용 모듈.
 * DB 접근은 서버만 하고, 프론트는 우리 서버만 호출한다.
 */
import { isDevTestAdmin } from "../utils/auth";
import { isDevTestStudent } from "./space";
import { demoStats, emptyDemoStats, demoMyStats, emptyDemoMyStats } from "./demoStats";

/* ---------------- 기록 보내기 (학생) ---------------- */

export interface QuizResultRecord {
  examId: string;
  part: number;
  set: number;
  /** 문제 번호(전체에서 유일한 id) */
  qid: number;
  correct: boolean;
  mode: "SET" | "TEST" | "EXAM";
}

/**
 * 한 번 푼 결과를 서버에 보낸다 (문제별 정답/오답, 학번은 보내지 않는다 — 서버가 로그인 세션으로 알고 있다).
 * 통계용 부가 기능이라 실패해도 학생 화면에는 아무 영향이 없도록 결과를 기다리지도, 에러를 띄우지도 않는다.
 */
export function recordQuizResults(results: QuizResultRecord[]): void {
  if (results.length === 0) return;
  try {
    fetch("/api/stats-record", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ results }),
      keepalive: true, // 결과 화면으로 넘어가는 중에도 요청이 끊기지 않게
    }).catch(() => {});
  } catch {
    // 무시
  }
}

/* ---------------- 공통 ---------------- */

export type ApiResult<T> =
  | { status: "ok"; data: T }
  | { status: "unauthorized" }
  | { status: "error"; message: string };

async function getJson<T>(url: string, fallbackError: string): Promise<ApiResult<T>> {
  try {
    const res = await fetch(url);
    if (res.status === 401) return { status: "unauthorized" };

    const body = await res.json();
    if (!res.ok || !body.ok) {
      const detail = body.debug ? ` (원인: ${body.debug})` : "";
      return { status: "error", message: `${body.error || fallbackError}${detail}` };
    }
    return { status: "ok", data: body as T };
  } catch {
    return { status: "error", message: "서버와 통신하지 못했습니다. (npm run dev에서는 API가 없어 vercel dev가 필요합니다.)" };
  }
}

const withYear = (path: string, year?: string) => `${path}${year ? `?year=${encodeURIComponent(year)}` : ""}`;

/* ---------------- 전체 통계 (관리자) ---------------- */

export interface SetStat {
  part: number;
  set: number;
  /** 이 세트를 세트 연습으로 푼 학우 수 */
  students: number;
  /** 세트 연습으로 푼 총 횟수 */
  attempts: number;
  /** 학우 1명당 평균 푼 횟수 */
  avgAttempts: number;
  answers: number;
  wrong: number;
  /** 오답률 0~1 */
  rate: number;
}

export interface QuestionStat {
  part: number;
  set: number;
  qid: number;
  /** 이 문제를 푼 학우 수 */
  students: number;
  /** 그중 한 번이라도 틀린 학우 수 */
  wrongStudents: number;
  /** 틀린 학우 비율 0~1 */
  studentRate: number;
  /** 푼 횟수(학우×시도) / 틀린 횟수 / 횟수 기준 오답률 */
  answers: number;
  wrong: number;
  rate: number;
}

export interface StatsData {
  /** true면 개발용 예시/임시 데이터 — 실제 학생 기록이 아님 */
  mock?: boolean;
  year: string;
  years: string[];
  /** 기록을 남긴 학우 수 */
  participants: number;
  /** 풀이(제출) 횟수 */
  totalAttempts: number;
  totalAnswers: number;
  totalWrong: number;
  totalRate: number;
  bySet: SetStat[];
  questions: QuestionStat[];
}

export async function fetchStats(year?: string, exam = "english"): Promise<ApiResult<StatsData>> {
  // import.meta.env.DEV를 직접 적어야 배포 빌드에서 이 분기(와 데모 데이터 코드)가 통째로 제거된다.
  if (import.meta.env.DEV && isDevTestAdmin()) {
    const demoYear = year ?? String(new Date().getFullYear());
    // 예시 데이터는 .env.local에 VITE_DEV_STATS_DEMO=true를 넣었을 때만 보인다. 기본은 '기록 없음' 화면.
    const demoOn = import.meta.env.VITE_DEV_STATS_DEMO === "true";
    return { status: "ok", data: demoOn && exam === "english" ? demoStats(demoYear) : emptyDemoStats(demoYear) };
  }
  const path = `${withYear("/api/stats", year)}${year ? "&" : "?"}exam=${encodeURIComponent(exam)}`;
  return getJson<StatsData>(path, "통계를 불러오지 못했습니다.");
}

/* ---------------- 내 통계 (학생) ---------------- */

export interface MySetStat {
  part: number;
  set: number;
  /** 세트 연습으로 푼 횟수 */
  attempts: number;
  answers: number;
  wrong: number;
  rate: number;
}

export interface MyQuestionStat {
  part: number;
  set: number;
  qid: number;
  /** 내가 푼 횟수 / 틀린 횟수 / 오답률 */
  answers: number;
  wrong: number;
  rate: number;
}

export interface MyStatsData {
  mock?: boolean;
  year: string;
  years: string[];
  totalAttempts: number;
  totalAnswers: number;
  totalWrong: number;
  totalRate: number;
  bySet: MySetStat[];
  questions: MyQuestionStat[];
}

export async function fetchMyStats(year?: string, exam = "english"): Promise<ApiResult<MyStatsData>> {
  if (import.meta.env.DEV && isDevTestStudent()) {
    const demoYear = year ?? String(new Date().getFullYear());
    const demoOn = import.meta.env.VITE_DEV_STATS_DEMO === "true";
    return { status: "ok", data: demoOn && exam === "english" ? demoMyStats(demoYear) : emptyDemoMyStats(demoYear) };
  }
  return getJson<MyStatsData>(`${withYear("/api/my-stats", year)}${year ? "&" : "?"}exam=${encodeURIComponent(exam)}`, "내 통계를 불러오지 못했습니다.");
}
