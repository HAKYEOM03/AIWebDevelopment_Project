import { forwardRef } from "react";
import { StatsData } from "../../api/stats";
import { getExam, getQuestionBank, partName } from "../../utils/questionInfo";
import RateBar from "./RateBar";

interface QuestionDetailProps {
  examId?: string;
  data: StatsData;
  selected: { part: number; set: number };
  onSelect: (part: number, set: number) => void;
}

const tabClass = (active: boolean, activeClass: string) =>
  `px-3 py-1.5 rounded-full text-xs font-medium ${active ? activeClass : "bg-white border text-gray-600 hover:bg-gray-100"}`;

/** [관리자] 고른 파트·세트의 모든 문제별 현황 */
const QuestionDetail = forwardRef<HTMLElement, QuestionDetailProps>(function QuestionDetail(
  { data, selected, onSelect, examId },
  ref
) {
  const { part, set } = selected;
  const sets = getExam(examId).parts.find((p) => p.part === part)?.sets ?? [1, 2, 3];
  const setStat = data.bySet.find((s) => s.part === part && s.set === set);
  const questions = getQuestionBank(examId)[part]?.[set] ?? [];

  return (
    <section ref={ref} className="scroll-mt-24">
      <h2 className="text-xl font-bold text-gray-700 mb-4">문제별 현황</h2>

      <div className="flex gap-2 flex-wrap mb-3">
        {getExam(examId).parts.map((p) => (
          <button key={p.part} onClick={() => onSelect(p.part, p.sets.includes(set) ? set : p.sets[0])} className={tabClass(part === p.part, "bg-gray-800 text-white")}>
            {examId === "bible" ? p.label : `Part ${p.part}`}
          </button>
        ))}
      </div>
      <div className="flex gap-2 flex-wrap mb-5">
        {sets.map((s) => (
          <button key={s} onClick={() => onSelect(part, s)} className={tabClass(set === s, "bg-blue-700 text-white")}>
            Set {s}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-5 mb-4">
        <div className="font-bold text-gray-800 mb-2">
          Part {part} · Set {set}
          <span className="ml-2 text-sm font-normal text-gray-400">{partName(part, examId)}</span>
        </div>
        <div className="flex gap-x-8 gap-y-1 flex-wrap text-sm text-gray-600">
          <span>
            문제 푼 인원 : <b className="text-gray-800">{setStat ? `${setStat.students}명` : "0명"}</b>
          </span>
          <span>
            인당 평균 푼 횟수 :{" "}
            <b className="text-gray-800">
              {setStat && setStat.students > 0 ? `${setStat.avgAttempts.toFixed(1)}회` : "—"}
            </b>
          </span>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-gray-400 border-b">
              <th className="px-5 py-3 font-bold whitespace-nowrap">번호</th>
              <th className="px-3 py-3 font-bold">문제</th>
              <th className="px-3 py-3 font-bold text-right whitespace-nowrap">푼 인원</th>
              <th className="px-3 py-3 font-bold text-right whitespace-nowrap">틀린 인원</th>
              <th className="px-5 py-3 font-bold whitespace-nowrap">틀린 학우 비율</th>
            </tr>
          </thead>
          <tbody>
            {questions.map((q, index) => {
              const stat = data.questions.find((x) => x.part === part && x.set === set && x.qid === q.id);
              return (
                <tr key={q.id} className="border-b last:border-0">
                  <td className="px-5 py-3 font-bold text-gray-500 whitespace-nowrap">{index + 1}번</td>
                  <td className="px-3 py-3 text-gray-600 max-w-md truncate" title={q.question}>
                    {q.question || "—"}
                  </td>
                  <td className="px-3 py-3 text-right text-gray-700">{stat ? `${stat.students}명` : "—"}</td>
                  <td className="px-3 py-3 text-right text-gray-700">{stat ? `${stat.wrongStudents}명` : "—"}</td>
                  <td className="px-5 py-3">
                    {stat ? <RateBar rate={stat.studentRate} /> : <span className="text-gray-300">기록 없음</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-gray-400 mt-2">
        * "틀린 학우 비율" = 이 문제를 푼 학우 중 한 번이라도 틀린 학우의 비율입니다. (랜덤 테스트로 푼 기록도 문제 단위로 포함)
      </p>
    </section>
  );
});

export default QuestionDetail;
