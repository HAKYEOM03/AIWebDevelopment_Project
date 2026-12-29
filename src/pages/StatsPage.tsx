import { useCallback, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import LockedExamCard from "../components/common/LockedExamCard";
import LockBar from "../components/manage/LockBar";
import SettingsStatus from "../components/manage/SettingsStatus";
import { DevDataNotice, ErrorBox, LoadingText, SummaryCard, YearOptions } from "../components/stats/StatsParts";
import { formatPercent } from "../components/stats/RateBar";
import SetStatsTable from "../components/stats/SetStatsTable";
import QuestionDetail from "../components/stats/QuestionDetail";
import TopQuestions, { useTopFilter } from "../components/stats/TopQuestions";
import EmptyExamStats from "../components/stats/EmptyExamStats";
import { useApiData } from "../hooks/useApiData";
import { useExamData } from "../context/ExamDataContext";
import { quizExams } from "../data/quizExams";
import { logoutAdmin, canManageExam } from "../utils/auth";
import { fetchStats } from "../api/stats";

/** 졸업고사 연습문제 현황 — 학생들이 푼 기록을 모아 파트·세트·문제별 통계를 보여준다 (관리자 전용). */
export default function StatsPage() {
  const navigate = useNavigate();
  const detailRef = useRef<HTMLElement>(null);
  // 시험별 관리자는 담당 시험의 탭만 보인다 (서버도 담당 시험의 통계만 내준다).
  const myExams = quizExams.filter((e) => canManageExam(e.id));
  const [examId, setExamId] = useState(myExams[0]?.id ?? "english");
  const [year, setYear] = useState<string | undefined>(undefined);
  const [selected, setSelected] = useState({ part: 1, set: 1 });
  const topFilter = useTopFilter();

  const { isExamLocked, setExamLocked } = useExamData();
  const currentExam = myExams.find((e) => e.id === examId) ?? myExams[0] ?? quizExams[0];
  const locked = isExamLocked(currentExam.id);
  // 과목별로 풀이 기록을 조회한다.
  const hasStats = currentExam.id === "english" || currentExam.id === "bible";
  const showStats = hasStats && !locked;

  // 기록이 쌓이는 시험을 고른 경우에만 서버에 묻는다.
  const load = useCallback(
    () => (hasStats ? fetchStats(year, currentExam.id) : null),
    [year, hasStats, currentExam.id]
  );
  // 서버가 관리자로 인정하지 않으면(세션 만료 등) 다시 로그인하게 한다.
  const relogin = useCallback(() => {
    logoutAdmin();
    navigate("/login", { replace: true });
  }, [navigate]);
  const { data, error, loading } = useApiData(load, relogin);

  const openDetail = (part: number, set: number) => {
    setSelected({ part, set });
    // 선택한 세트의 문제 목록으로 부드럽게 이동
    requestAnimationFrame(() => detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">졸업고사 연습문제 현황</h1>
        <p className="text-gray-500 mb-8">
          학우들이 연습문제를 푼 기록을 모아, 파트·세트별로 몇 명이 풀었고 어떤 문제를 가장 많이 틀리는지 보여줍니다.
        </p>

        {/* 시험 탭 + 연도 선택 */}
        <div className="flex gap-3 mb-8 flex-wrap items-center">
          {myExams.map((exam) => (
            <button
              key={exam.id}
              onClick={() => { setExamId(exam.id); setSelected({ part: 1, set: 1 }); }}
              className={`px-5 py-2 rounded-full font-medium transition-all text-sm ${
                examId === exam.id
                  ? "bg-blue-700 text-white"
                  : "bg-white text-gray-600 border hover:bg-gray-100"
              }`}
            >
              {isExamLocked(exam.id) && "🔒 "}
              {exam.name}
            </button>
          ))}

          <div className="ml-auto flex items-center gap-2 text-sm text-gray-500">
            <label htmlFor="stats-year">연도</label>
            <select
              id="stats-year"
              value={year ?? data?.year ?? ""}
              onChange={(e) => setYear(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 bg-white text-gray-700"
              disabled={!data}
            >
              <YearOptions years={data?.years ?? []} />
            </select>
          </div>
        </div>

        <SettingsStatus />

        <LockBar
          title={currentExam.name}
          locked={locked}
          lockedHint="학생 화면의 소개·문제가 '준비중'으로 막혀 있습니다."
          openHint="학생 화면에 소개·문제가 공개되어 있습니다. 잠그면 '준비중' 안내가 나옵니다."
          onChange={(next) => setExamLocked(currentExam.id, next)}
        />

        {locked && (
          <LockedExamCard
            icon={currentExam.icon}
            name={currentExam.name}
            buttonLabel="해제"
            onButtonClick={() => setExamLocked(currentExam.id, false)}
          />
        )}

        {!locked && !hasStats && <EmptyExamStats exam={currentExam} />}

        {showStats && data?.mock && (
          <DevDataNotice>
            <span className="font-bold">개발용 예시 데이터입니다.</span> 실제 학생 기록이 아니며, DB에 연결되면
            이 표시와 함께 사라지고 실제 기록만 보입니다.
          </DevDataNotice>
        )}

        {showStats && loading && <LoadingText />}

        {showStats && !loading && error && <ErrorBox message={error} />}

        {showStats && !loading && data && data.totalAnswers === 0 && (
          <div className="bg-white rounded-3xl shadow-sm text-center text-gray-400 py-20">
            {data.year}년에는 아직 기록된 풀이가 없습니다.
          </div>
        )}

        {showStats && !loading && data && data.totalAnswers > 0 && (
          <div className="space-y-10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <SummaryCard label="참여한 학우" value={`${data.participants.toLocaleString()}명`} />
              <SummaryCard label="풀이(제출) 횟수" value={`${data.totalAttempts.toLocaleString()}회`} />
              <SummaryCard label="총 풀이 문항 수" value={data.totalAnswers.toLocaleString()} />
              <SummaryCard label="전체 오답률" value={formatPercent(data.totalRate)} />
            </div>

            <SetStatsTable examId={currentExam.id} stats={data.bySet} selected={selected} onSelect={openDetail} />
            <QuestionDetail
              ref={detailRef}
              examId={currentExam.id}
              data={data}
              selected={selected}
              onSelect={(part, set) => setSelected({ part, set })}
            />
            <TopQuestions examId={currentExam.id} questions={data.questions} filter={topFilter} />

            <p className="text-xs text-gray-400">
              * 학번·이름은 기록되지 않습니다. 같은 학우의 기록을 묶기 위한 "학우ID"(학번을 복원할 수 없게 암호화한 값)만 DB에 저장되고, 2년이 지난 기록은 자동으로 삭제됩니다.
              한 번 풀고 제출한 기록만 집계됩니다.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
