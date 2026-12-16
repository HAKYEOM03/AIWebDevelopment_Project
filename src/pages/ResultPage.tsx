import { useLocation, useNavigate } from "react-router-dom";
import ScoreCard from "../components/result/ScoreCard";
import ResultActionButtons from "../components/result/ResultActionButtons";
import QuestionResults from "../components/result/QuestionResults";
import { examLabel, partTitle } from "../utils/examLabels";
import { ResultState } from "../utils/resultState";

export default function ResultPage() {
  const { state } = useLocation() as { state: ResultState };
  const navigate = useNavigate();

  if (!state) {
    navigate("/quiz");
    return null;
  }

  const { examId, part, set, questions, answers, wrongQuestions } = state;

  const correct = questions.filter((q, i) => answers[i] === q.answer).length;
  const total = questions.length;
  const score = Math.round((correct / total) * 100);

  const partNum = Number(part);
  const isTestMode = set === "test";
  const setLabel = isTestMode
    ? (partNum === -2 ? "LCRC 랜덤 100문제" : partNum === 0 || partNum === -1 ? "종합 랜덤 100문제" : `랜덤 15문제`)
    : set === "all" ? "전체 문제" : `Set ${set}`;

  const quizPath = `/quiz/${examId}/${part}/${set}`;
  const goNextPart = () => navigate(partNum >= 1 && partNum < 7 ? `/quiz/${examId}/${partNum + 1}/1` : "/quiz");

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-2xl mx-auto">
        {/* 상단 뱃지 */}
        <div className="flex justify-center gap-2 mb-5">
          <span className="bg-blue-600 text-white text-sm font-bold px-5 py-2 rounded-full">
            {examLabel(examId)}
          </span>
          {isTestMode && (
            <span className="bg-purple-600 text-white text-sm font-bold px-5 py-2 rounded-full">
              🎯 Set Test
            </span>
          )}
        </div>

        {/* 제목 */}
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            {isTestMode
              ? (partNum <= 0 ? partTitle(part) : `Part ${part} Set Test`)
              : `Part ${part}: ${partTitle(part)}`}
          </h1>
          <p className="text-sm text-gray-400 mt-1">{setLabel}</p>
        </div>

        {/* 점수 카드 */}
        <div className="mb-6">
          <ScoreCard score={score} correct={correct} total={total} />
        </div>

        {/* 액션 버튼 */}
        <div className="mb-6">
          <ResultActionButtons
            part={part}
            wrongQuestionsCount={wrongQuestions.length}
            onRetry={() => navigate(quizPath)}
            onRetryWrongOnly={() =>
              navigate(quizPath, {
                state: { retryWrongOnly: true, wrongQuestionIds: wrongQuestions.map((q) => q.id) },
              })
            }
            onWrongAnswers={() => navigate("/wrong-answers", { state })}
            onNextPart={goNextPart}
          />
        </div>

        {/* 내 약점 보러가기 — 영어 졸업 시험 기록만 통계에 쌓인다 */}
        {examId === "english" && (
          <div className="mb-6 text-center">
            <button
              onClick={() => navigate("/my-stats")}
              className="text-sm text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-full px-5 py-2.5 font-medium transition-colors"
            >
              📊 나의 연습문제 현황 보기 (가장 약한 문제 확인)
            </button>
          </div>
        )}

        {/* 문항별 결과 */}
        <div>
          <QuestionResults questions={questions} answers={answers} />
        </div>
      </div>
    </div>
  );
}
