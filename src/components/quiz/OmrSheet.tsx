import type { Question, UserAnswer } from "../../data/english/types";
import { hasAnswered, displayAnswer } from "../../utils/answers";

interface OmrSheetProps {
  totalQuestions: number;
  currentIndex: number;
  questions: Question[];
  answers: Record<number, UserAnswer>;
  onJump: (index: number) => void;
}

/** EXAM/TEST 모드 전용 OMR 답안지 사이드바 */
export default function OmrSheet({
  totalQuestions,
  questions,
  currentIndex,
  answers,
  onJump,
}: OmrSheetProps) {
  return (
    <div className="w-full md:w-72 bg-white rounded-3xl shadow-sm p-5 overflow-y-auto max-h-[calc(100vh-100px)] shrink-0">
      <h3 className="font-bold text-gray-800 mb-2">OMR 답안지</h3>
      <p className="text-xs text-gray-500 mb-4">{questions.filter((q,i) => hasAnswered(q, answers[i])).length} / {totalQuestions} 응답 완료</p>
      <div className="grid grid-cols-5 gap-2">
        {Array.from({ length: totalQuestions }, (_, idx) => (
          <button
            key={idx}
            title={`${idx + 1}번: ${displayAnswer(answers[idx])}`}
            onClick={() => onJump(idx)}
            className={`min-w-0 h-12 rounded-xl font-bold text-sm flex flex-col items-center justify-center border-2
              ${
                currentIndex === idx
                  ? "border-blue-500 ring-2 ring-blue-200"
                  : "border-gray-200"
              }
              ${
                hasAnswered(questions[idx], answers[idx])
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-gray-600"
              }
            `}
          >
            <span>{idx + 1}</span>
            <span className="text-[10px] font-normal">{questions[idx].blankAnswers ? (hasAnswered(questions[idx], answers[idx]) ? "작성" : "암송") : typeof answers[idx] === "string" ? (questions[idx].sourceNumber !== undefined ? "ABCD".indexOf(answers[idx] as string) + 1 : answers[idx]) : "—"}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
