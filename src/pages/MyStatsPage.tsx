import { useCallback, useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import { DevDataNotice, ErrorBox, LoadingText, SummaryCard, YearOptions } from "../components/stats/StatsParts";
import { formatPercent } from "../components/stats/RateBar";
import MyWeakSets from "../components/stats/MyWeakSets";
import MyWeakQuestions from "../components/stats/MyWeakQuestions";
import MySetTable from "../components/stats/MySetTable";
import { useApiData } from "../hooks/useApiData";
import { fetchMyStats, MyQuestionStat } from "../api/stats";

const WEAK_SET_COUNT = 3;
const WEAK_QUESTION_COUNT = 10;

const byWeakness = (a: MyQuestionStat, b: MyQuestionStat) =>
  b.rate - a.rate || b.wrong - a.wrong || b.answers - a.answers;

/** 나의 연습문제 현황 — 내가 푼 기록으로 어느 파트·세트, 몇 번 문제가 가장 약한지 알려준다 (학생 본인 것만). */
export default function MyStatsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [examId, setExamId] = useState<string>(location.state?.examId === "bible" ? "bible" : "english");
  const [year, setYear] = useState<string | undefined>(undefined);

  const load = useCallback(() => fetchMyStats(year, examId), [year, examId]);
  // 세션이 만료됐으면 다시 로그인하게 한다.
  const relogin = useCallback(() => navigate("/login", { replace: true }), [navigate]);
  const { data, error, loading } = useApiData(load, relogin);

  const weakSets = useMemo(() => {
    if (!data) return [];
    return data.bySet
      .filter((s) => s.wrong > 0)
      .sort((a, b) => b.rate - a.rate || b.answers - a.answers)
      .slice(0, WEAK_SET_COUNT);
  }, [data]);

  const weakQuestions = useMemo(() => {
    if (!data) return [];
    return data.questions.filter((q) => q.wrong > 0).sort(byWeakness).slice(0, WEAK_QUESTION_COUNT);
  }, [data]);

  const goPractice = (part: number, set: number) => navigate(`/quiz/${examId}/${part}/${set}`);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-5xl mx-auto px-4 py-10">
        <div className="flex items-end justify-between flex-wrap gap-3 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">나의 연습문제 현황</h1>
            <p className="text-gray-500">내가 푼 기록으로 어느 파트·세트, 몇 번 문제가 가장 약한지 알려드려요.</p>
          </div>

          {data && data.years.length > 1 && (
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <label htmlFor="my-stats-year">연도</label>
              <select
                id="my-stats-year"
                value={year ?? data.year}
                onChange={(e) => setYear(e.target.value)}
                className="border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-700"
              >
                <YearOptions years={data.years} />
              </select>
            </div>
          )}
        </div>

        <div className="flex gap-2 mb-6">{[["english", "영어"], ["bible", "성경"]].map(([id, label]) => <button key={id} onClick={() => setExamId(id)} className={`rounded-full px-5 py-2 text-sm font-bold ${id === examId ? "bg-blue-700 text-white" : "border bg-white text-gray-700"}`}>{label}</button>)}</div>
        {data?.mock && (
          <DevDataNotice>
            <span className="font-bold">개발용 화면입니다.</span> 예시 또는 이 컴퓨터의 시험 기록이며, 실제 서비스 기록이 아니에요.
          </DevDataNotice>
        )}

        {loading && <LoadingText />}

        {!loading && error && <ErrorBox message={error} />}

        {!loading && data && data.totalAnswers === 0 && (
          <div className="bg-white rounded-3xl shadow-sm text-center py-20 px-4">
            <p className="text-gray-500 mb-1">{data.year}년에는 아직 푼 기록이 없어요.</p>
            <p className="text-sm text-gray-400 mb-6">연습문제를 풀고 제출하면 여기에 내 약점이 정리됩니다.</p>
            <button
              onClick={() => navigate("/quiz", { state: { examId } })}
              className="bg-blue-700 text-white px-6 py-3 rounded-full text-sm font-medium hover:bg-blue-800 transition-colors"
            >
              연습문제 풀러 가기
            </button>
          </div>
        )}

        {!loading && data && data.totalAnswers > 0 && (
          <div className="space-y-10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <SummaryCard label="푼 횟수" value={`${data.totalAttempts.toLocaleString()}회`} />
              <SummaryCard label="푼 문항 수" value={data.totalAnswers.toLocaleString()} />
              <SummaryCard label="틀린 문항 수" value={data.totalWrong.toLocaleString()} />
              <SummaryCard label="내 오답률" value={formatPercent(data.totalRate, 0)} />
            </div>

            <MyWeakSets examId={examId} sets={weakSets} onPractice={goPractice} />
            <MyWeakQuestions examId={examId} questions={weakQuestions} topCount={WEAK_QUESTION_COUNT} onPractice={goPractice} />
            <MySetTable examId={examId} sets={data.bySet} />

            <p className="text-xs text-gray-400">
              * 연습문제를 풀고 제출한 기록만 반영됩니다. 이 화면은 로그인한 본인에게만 보이며 다른 학우의 기록은 볼 수 없어요.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
