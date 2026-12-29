import { useMemo } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import { getQuestions, getTestTimerSeconds, getRetryQuestions } from "../utils/questionHelpers";
import { hasAnswered, isCorrectAnswer } from "../utils/answers";
import { biblePartLabel } from "../data/bible";
import TimeUpScreen from "../components/quiz/TimeUpScreen";
import QuizModeBadge from "../components/quiz/QuizModeBadge";
import QuizTimer from "../components/quiz/QuizTimer";
import QuestionCard from "../components/quiz/QuestionCard";
import QuizControls from "../components/quiz/QuizControls";
import OmrSheet from "../components/quiz/OmrSheet";
import { recordQuizResults } from "../api/stats";
import LockedExamCard from "../components/common/LockedExamCard";
import { useExamData } from "../context/ExamDataContext";
import { useExamSession, ExamMode } from "../hooks/useExamSession";
import { quizExams } from "../data/quizExams";
import { fullTestName, testTimeLimit } from "../utils/examLabels";

interface QuizLocationState {
  retryWrongOnly?: boolean;
  wrongQuestionIds?: number[];
}

export default function QuizPage() {
  const location = useLocation();
  return <QuizAttempt key={location.key} />;
}

function QuizAttempt() {
  const { examId = "english", part = "2", set = "1" } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isExamLocked } = useExamData();
  const locState = (location.state as QuizLocationState) || {};

  // 모드 결정
  const isTestMode = set === "test";
  const mode: ExamMode = locState.retryWrongOnly ? "PRACTICE" : isTestMode ? "TEST" : set === "all" ? "EXAM" : "PRACTICE";
  const hasTimer = mode === "EXAM" || mode === "TEST";

  // 틀린 문제만 다시 풀기
  const isRetryWrongOnly = !!(locState.retryWrongOnly && locState.wrongQuestionIds);

  // 문제 로딩 (랜덤 선별은 최초 1회만 수행 - 리렌더 시 문제가 바뀌지 않도록 useMemo로 고정)
  const questions = useMemo(() => {
    if (isRetryWrongOnly && locState.wrongQuestionIds) {
      return getRetryQuestions(examId, part, set, locState.wrongQuestionIds);
    }
    return getQuestions(examId, part, set);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examId, part, set, isRetryWrongOnly]);

  const session = useExamSession(questions, mode, mode === "TEST" ? getTestTimerSeconds(part, examId) : undefined);
  const { currentIndex, answers, showAnswer, timeLeft } = session;

  // 주소를 직접 입력해서 들어와도 잠긴 시험은 풀 수 없게 한다.
  if (isExamLocked(examId)) {
    const exam = quizExams.find((e) => e.id === examId);
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="px-4 py-20">
          <LockedExamCard
            icon={exam?.icon ?? "🔒"}
            name={exam?.name ?? "졸업 시험"}
            message="문제 준비중입니다."
            buttonLabel="문제 목록으로"
            onButtonClick={() => navigate("/quiz")}
          />
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center text-gray-500">
        데이터를 불러올 수 없습니다.
      </div>
    );
  }

  const testLabel = examId === "bible" ? biblePartLabel(Number(part)) : fullTestName(Number(part)) ?? `Part ${part} Set Test`;

  const handleSubmit = () => {
    const wrongQuestions = questions.filter((q, i) => !isCorrectAnswer(q, answers[i]));

    // 관리자 통계용 기록 — 문제별 정답/오답만 보내고(학번 제외), 실패해도 학생 화면엔 영향 없음.
    // "틀린 문제만 다시 풀기"는 이미 기록된 문제의 반복이라 집계에서 제외한다.
    if (!isRetryWrongOnly) {
      recordQuizResults(
        questions.map((q, i) => ({
          examId,
          part: q.part,
          set: q.set,
          qid: q.id,
          correct: isCorrectAnswer(q, answers[i]),
          mode: isTestMode ? "TEST" : mode === "EXAM" ? "EXAM" : "SET",
        }))
      );
    }

    navigate("/result", {
      state: {
        examId, part, set, questions,
        answers: questions.map((_, i) => answers[i] || null),
        wrongQuestions,
      },
    });
  };

  // 시간 초과
  if (session.timeUp) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Navbar />
        <TimeUpScreen
          testLabel={isTestMode ? testLabel : "시험"}
          onRetry={() => navigate(`/quiz/${examId}/${part}/${set}`)}
          onBackToList={() => navigate("/quiz")}
          onSubmit={examId === "bible" ? handleSubmit : undefined}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />

      <div className="flex-1 flex flex-col md:flex-row max-w-6xl mx-auto w-full px-4 py-8 gap-6">
        {/* 메인 문제 영역 */}
        <div className="flex-1">
          <QuizModeBadge
            isTestMode={isTestMode && !isRetryWrongOnly}
            isRetryWrongOnly={isRetryWrongOnly}
            testLabel={testLabel}
            timeLimit={examId === "bible" ? `${getTestTimerSeconds(part, examId)/60}분` : testTimeLimit(part)}
            questionCount={questions.length}
          />

          <div className="flex justify-between items-center mb-6">
            <div className="text-lg font-bold text-gray-700">
              문제 {currentIndex + 1} / {questions.length}
            </div>
            {hasTimer && <QuizTimer timeLeft={timeLeft} />}
          </div>

          <QuestionCard
            question={questions[currentIndex]}
            selectedAnswer={answers[currentIndex]}
            showAnswer={showAnswer}
            onSelectAnswer={session.selectAnswer}
          />

          <QuizControls
            mode={mode}
            currentIndex={currentIndex}
            totalQuestions={questions.length}
            showAnswer={showAnswer}
            onPrev={session.goToPrev}
            onNext={session.goToNext}
            onShowAnswer={session.revealAnswer}
            onSubmit={() => {
              const remaining = questions.filter((q, i) => !hasAnswered(q, answers[i])).length;
              if (!hasTimer || remaining === 0 || window.confirm(`미응답 또는 미완성 문항이 ${remaining}개 있습니다. 제출할까요?`)) handleSubmit();
            }}
          />
        </div>

        {/* OMR 답안지 */}
        {hasTimer && (
          <OmrSheet
            totalQuestions={questions.length}
            questions={questions}
            currentIndex={currentIndex}
            answers={answers}
            onJump={session.jumpToQuestion}
          />
        )}
      </div>
    </div>
  );
}
