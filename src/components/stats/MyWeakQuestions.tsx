import { MyQuestionStat } from "../../api/stats";
import { numberInSet, partName, questionText } from "../../utils/questionInfo";
import RateBar from "./RateBar";

interface MyWeakQuestionsProps {
  examId?: string;
  questions: MyQuestionStat[];
  topCount: number;
  onPractice: (part: number, set: number) => void;
}

/** [학생] 자주 틀리는 문제 */
export default function MyWeakQuestions({ questions, topCount, onPractice, examId }: MyWeakQuestionsProps) {
  return (
    <section>
      <h2 className="text-xl font-bold text-gray-700 mb-1">내가 자주 틀리는 문제 TOP {topCount}</h2>
      <p className="text-xs text-gray-400 mb-4">여러 번 풀었는데 계속 틀린 문제일수록 위에 나와요.</p>
      <div className="bg-white rounded-2xl shadow-sm divide-y">
        {questions.length === 0 && (
          <div className="text-center text-gray-400 py-10">틀린 문제가 없어요. 대단해요! 🎉</div>
        )}
        {questions.map((q, i) => (
          <div key={`${q.part}-${q.set}-${q.qid}`} className="p-5 flex flex-col md:flex-row md:items-center gap-3">
            <div className="font-bold text-gray-400 w-6 shrink-0">{i + 1}</div>
            <div className="flex-1 min-w-0">
              <div className="font-medium text-gray-800 text-sm">
                Part {q.part} · Set {q.set} · {numberInSet(q.part, q.set, q.qid, examId)}번
                <span className="ml-2 text-xs font-normal text-gray-400">{partName(q.part, examId)}</span>
              </div>
              <div
                className="text-sm text-gray-500 mt-1 overflow-hidden"
                style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}
              >
                {questionText(q.part, q.set, q.qid, examId) || "—"}
              </div>
            </div>
            <div className="md:w-44 shrink-0">
              <RateBar rate={q.rate} compact />
              <div className="text-xs text-gray-400 mt-1">
                {q.answers}번 풀어서 {q.wrong}번 틀림
              </div>
            </div>
            <button
              onClick={() => onPractice(q.part, q.set)}
              className="shrink-0 bg-blue-50 text-blue-700 rounded-full px-4 py-2 text-xs font-medium hover:bg-blue-100 transition-colors"
            >
              이 세트 풀기
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
