import { useMemo, useState } from "react";
import { QuestionStat } from "../../api/stats";
import { numberInSet, partName, questionText } from "../../utils/questionInfo";
import RateBar from "./RateBar";

type SortKey = "rate" | "wrong";

const TOP_COUNT = 20;
const MIN_STUDENT_OPTIONS = [1, 5, 10];

const byRate = (a: QuestionStat, b: QuestionStat) => b.studentRate - a.studentRate || b.students - a.students;
const byWrong = (a: QuestionStat, b: QuestionStat) => b.wrongStudents - a.wrongStudents || b.studentRate - a.studentRate;

/** 정렬 방식과 최소 인원은 화면에서 고른 값을 유지한다 (부모가 보관) */
export function useTopFilter() {
  const [sortKey, setSortKey] = useState<SortKey>("rate");
  const [minStudents, setMinStudents] = useState(5);
  return { sortKey, setSortKey, minStudents, setMinStudents };
}

interface TopQuestionsProps {
  examId?: string;
  questions: QuestionStat[];
  filter: ReturnType<typeof useTopFilter>;
}

/** [관리자] 가장 많이 틀린 문제 TOP 20 */
export default function TopQuestions({ questions, filter, examId }: TopQuestionsProps) {
  const { sortKey, setSortKey, minStudents, setMinStudents } = filter;

  const top = useMemo(
    () =>
      questions
        .filter((q) => q.students >= minStudents && q.wrongStudents > 0)
        .sort(sortKey === "rate" ? byRate : byWrong)
        .slice(0, TOP_COUNT),
    [questions, sortKey, minStudents]
  );

  return (
    <section>
      <div className="flex items-end justify-between flex-wrap gap-3 mb-4">
        <h2 className="text-xl font-bold text-gray-700">가장 많이 틀린 문제 TOP {TOP_COUNT}</h2>
        <div className="flex items-center gap-3 text-sm text-gray-500 flex-wrap">
          <div className="flex gap-1">
            {(["rate", "wrong"] as SortKey[]).map((key) => (
              <button
                key={key}
                onClick={() => setSortKey(key)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium ${
                  sortKey === key ? "bg-gray-800 text-white" : "bg-white border text-gray-600 hover:bg-gray-100"
                }`}
              >
                {key === "rate" ? "틀린 비율순" : "틀린 인원순"}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2">
            최소 푼 인원
            <select
              value={minStudents}
              onChange={(e) => setMinStudents(Number(e.target.value))}
              className="border border-gray-200 rounded-lg px-2 py-1.5 bg-white text-gray-700"
            >
              {MIN_STUDENT_OPTIONS.map((n) => (
                <option key={n} value={n}>
                  {n}명 이상
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-gray-400 border-b">
              <th className="px-5 py-3 font-bold w-12 whitespace-nowrap">순위</th>
              <th className="px-3 py-3 font-bold">위치</th>
              <th className="px-3 py-3 font-bold">문제</th>
              <th className="px-3 py-3 font-bold text-right whitespace-nowrap">푼 인원</th>
              <th className="px-3 py-3 font-bold text-right whitespace-nowrap">틀린 인원</th>
              <th className="px-5 py-3 font-bold whitespace-nowrap">틀린 학우 비율</th>
            </tr>
          </thead>
          <tbody>
            {top.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-gray-400">
                  조건에 맞는 문제가 없습니다. (최소 푼 인원을 낮춰보세요)
                </td>
              </tr>
            )}
            {top.map((q, i) => {
              const text = questionText(q.part, q.set, q.qid, examId);
              return (
                <tr key={`${q.part}-${q.set}-${q.qid}`} className="border-b last:border-0">
                  <td className="px-5 py-3 font-bold text-gray-500 whitespace-nowrap">{i + 1}</td>
                  <td className="px-3 py-3 text-gray-700 whitespace-nowrap">
                    Part {q.part} · Set {q.set} · {numberInSet(q.part, q.set, q.qid, examId)}번
                    <div className="text-xs text-gray-400">{partName(q.part, examId)}</div>
                  </td>
                  <td className="px-3 py-3 text-gray-600 max-w-xs truncate" title={text}>
                    {text || "—"}
                  </td>
                  <td className="px-3 py-3 text-right text-gray-700">{q.students.toLocaleString()}명</td>
                  <td className="px-3 py-3 text-right text-gray-700">{q.wrongStudents.toLocaleString()}명</td>
                  <td className="px-5 py-3"><RateBar rate={q.studentRate} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
