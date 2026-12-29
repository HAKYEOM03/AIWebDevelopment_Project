import { useLocation, useNavigate } from "react-router-dom";
import ScoreCard from "../components/result/ScoreCard";
import ResultActionButtons from "../components/result/ResultActionButtons";
import QuestionResults from "../components/result/QuestionResults";
import { examLabel, partTitle } from "../utils/examLabels";
import { ResultState } from "../utils/resultState";
import { isCorrectAnswer } from "../utils/answers";
import { biblePartLabel } from "../data/bible";

export default function ResultPage() {
  const { state } = useLocation() as { state: ResultState };
  const navigate = useNavigate();

  if (!state) {
    navigate("/quiz");
    return null;
  }

  const { examId, part, set, questions, answers, wrongQuestions } = state;

  const correct = questions.filter((q, i) => isCorrectAnswer(q, answers[i])).length;
  const total = questions.length;
  const score = Math.round((correct / total) * 100);

  const partNum = Number(part);
  const isTestMode = set === "test";
  const setLabel = examId === "bible" ? (isTestMode ? `랜덤 ${questions.length}문제` : set === "all" ? "전체 문제" : `Set ${set}`) : isTestMode
    ? (partNum === -2 ? "LCRC 랜덤 100문제" : partNum === 0 || partNum === -1 ? "종합 랜덤 100문제" : `랜덤 15문제`)
    : set === "all" ? "전체 문제" : `Set ${set}`;

  const quizPath = `/quiz/${examId}/${part}/${set}`;
  const goNextPart = () => navigate(examId === "bible" ? "/quiz" : partNum >= 1 && partNum < 7 ? `/quiz/${examId}/${partNum + 1}/1` : "/quiz", { state: { examId } });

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
              🎯 {examId === "bible" ? "모의고사 / 랜덤 테스트" : "Set Test"}
            </span>
          )}
        </div>

        {/* 제목 */}
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            {examId === "bible" ? biblePartLabel(partNum) : isTestMode
              ? (partNum <= 0 ? partTitle(part) : `Part ${part} Set Test`)
              : `Part ${part}: ${partTitle(part)}`}
          </h1>
          <p className="text-sm text-gray-400 mt-1">{setLabel}</p>
        </div>

        {/* 점수 카드 */}
        <div className="mb-6">
          <ScoreCard score={score} correct={correct} total={total} />
        </div>
        {examId === "bible" && <div className="grid grid-cols-2 gap-3 mb-6">
          {[true, false].flatMap((old) => [false, true].map((memorization) => {
            const group = questions.map((q, i) => ({ q, answer: answers[i] })).filter(({ q }) => (q.part <= 7) === old && !!q.blankAnswers === memorization);
            if (!group.length) return null;
            const right = group.filter(({ q, answer }) => isCorrectAnswer(q, answer)).length;
            return <div key={`${old}-${memorization}`} className="rounded-2xl bg-white shadow-sm p-4"><p className="text-sm text-gray-500">{old ? "구약" : "신약"} · {memorization ? "암송" : "객관식"}</p><p className="text-xl font-bold text-amber-700 mt-1">{right} / {group.length}</p></div>;
          }))}
        </div>}

        {/* 액션 버튼 */}
        <div className="mb-6">
          <ResultActionButtons
            part={examId === "bible" ? "0" : part}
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

        {/* 해당 시험의 내 학습 통계 */}
        {(examId === "english" || examId === "bible") && (
          <div className="mb-6 text-center">
            <button
              onClick={() => navigate("/my-stats", { state: { examId } })}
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
