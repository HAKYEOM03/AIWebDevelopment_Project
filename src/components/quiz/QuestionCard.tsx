import { Question, UserAnswer } from "../../data/english/types";
import { displayAnswer, isCorrectAnswer } from "../../utils/answers";
import { biblePartLabel } from "../../data/bible";

const OPTION_LABELS = ["A", "B", "C", "D"];

interface QuestionCardProps {
  question: Question;
  selectedAnswer: UserAnswer | undefined;
  showAnswer: boolean;
  onSelectAnswer: (answer: UserAnswer) => void;
}

/** 문제 표시 카드 (이미지 + 대화지문 + 문제 + 보기) */
export default function QuestionCard({
  question: q,
  selectedAnswer,
  showAnswer,
  onSelectAnswer,
}: QuestionCardProps) {
  const isBible = q.sourceNumber !== undefined;
  const values = Array.isArray(selectedAnswer) ? selectedAnswer : (q.blankAnswers ?? []).map(() => "");
  if (q.blankAnswers) return <div className="bg-white rounded-3xl shadow-sm p-6 mb-5 space-y-4">
    <p className="text-xs font-bold text-amber-700">{biblePartLabel(q.part)} · 원본 {q.sourceNumber}번 · 난이도 {q.difficulty}</p>
    <h2 className="text-lg font-bold text-gray-800">{q.reference} · 빈칸을 채우세요</h2>
    <p className="leading-loose text-gray-800 text-lg whitespace-pre-wrap">{q.question.split('(___)').map((text, index) => <span key={index}>{index > 0 && <input aria-label={`빈칸 ${index}`} autoComplete="off" className="w-32 max-w-full border-b-2 border-amber-400 bg-amber-50 mx-1 px-2 py-1 text-center rounded focus:outline-amber-500 disabled:text-gray-700" value={values[index-1] ?? ""} disabled={showAnswer} onChange={(e) => onSelectAnswer(q.blankAnswers!.map((_, j) => j === index-1 ? e.target.value : values[j] ?? ""))} />}{text}</span>)}</p>
    {showAnswer && <div className={`rounded-xl p-4 text-sm ${isCorrectAnswer(q, selectedAnswer) ? "bg-green-50 text-green-800" : "bg-red-50 text-red-700"}`}><b>{isCorrectAnswer(q, selectedAnswer) ? "정답입니다!" : "정답 확인"}</b><p className="mt-1">정답 · {displayAnswer(q.blankAnswers)}</p></div>}
  </div>;
  return (
    <>
      {/* 파트1 이미지 */}
      {q.imageUrl && (
        <div className="bg-white rounded-3xl shadow-sm overflow-hidden mb-5 flex items-center justify-center p-4">
          <img
            src={q.imageUrl}
            alt="문제 이미지"
            className="max-w-full max-h-80 object-contain rounded-xl"
          />
        </div>
      )}

      {/* 대화 지문 (Part 3/4) */}
      {q.conversation && (
        <div className="bg-gray-100 border border-gray-200 rounded-3xl p-6 mb-5 max-h-96 overflow-y-auto shadow-inner">
          <span className="inline-block bg-gray-700 text-white text-xs px-2.5 py-1 rounded-full font-bold mb-3 tracking-wide">
            {q.part === 4
              ? "TALK"
              : q.part === 3
              ? "CONVERSATION"
              : "READING PASSAGE"}
          </span>
          <p className="text-base text-gray-800 leading-relaxed font-medium whitespace-pre-line">
            {q.conversation}
          </p>
        </div>
      )}

      {/* 문제 */}
      <div className="bg-white rounded-3xl shadow-sm p-6 mb-5">
        {isBible && <p className="text-xs font-bold text-amber-700 mb-3">{biblePartLabel(q.part)} · 원본 {q.sourceNumber}번 · 난이도 {q.difficulty}</p>}
        <p className="text-lg font-semibold text-gray-800 leading-relaxed">
          {q.question}
        </p>
      </div>

      {/* 보기 */}
      <div className="space-y-3 mb-6">
        {q.options.map((opt, idx) => {
          const label = OPTION_LABELS[idx];
          const isSelected = selectedAnswer === label;

          let btnClass = "bg-white border-gray-200 text-gray-800";
          if (showAnswer) {
            if (label === q.answer)
              btnClass = "bg-green-100 border-green-500 text-green-800";
            else if (isSelected)
              btnClass = "bg-red-100 border-red-400 text-red-700";
          } else if (isSelected) {
            btnClass = "bg-blue-600 text-white border-blue-600";
          }

          return (
            <button
              key={idx}
              className={`w-full text-left border-2 rounded-2xl px-5 py-4 font-medium transition-all ${btnClass}`}
              onClick={() => onSelectAnswer(label)}
            >
              <span className="font-bold mr-3">{isBible ? idx + 1 : label}.</span>
              {opt}
            </button>
          );
        })}
      </div>
      {showAnswer && q.explanation && <div className="bg-amber-50 rounded-2xl p-5 mb-5 text-sm text-amber-900 whitespace-pre-wrap"><b>해설</b><p className="mt-2 leading-relaxed">{q.explanation}</p></div>}
    </>
  );
}
