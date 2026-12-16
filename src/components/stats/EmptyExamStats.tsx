import { QuizExam } from "../../data/quizExams";

/** [관리자] 아직 풀이 기록을 저장하지 않는 시험의 빈 표 */
export default function EmptyExamStats({ exam }: { exam: QuizExam }) {
  return (
    <section>
      <h2 className="text-xl font-bold text-gray-700 mb-1">파트·세트별 현황</h2>
      <p className="text-xs text-gray-400 mb-4">
        이 시험은 아직 풀이 기록을 저장하지 않아 통계가 없습니다.
      </p>
      <div className="bg-white rounded-2xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-gray-400 border-b">
              <th className="px-5 py-3 font-bold">파트</th>
              <th className="px-3 py-3 font-bold">세트</th>
              <th className="px-5 py-3 font-bold">오답률</th>
            </tr>
          </thead>
          <tbody>
            {exam.parts.flatMap((p) =>
              p.sets.map((s) => (
                <tr key={`${p.part}-${s}`} className="border-b last:border-0">
                  <td className="px-5 py-3 text-gray-700">{p.label}</td>
                  <td className="px-3 py-3 text-gray-500 whitespace-nowrap">Set {s}</td>
                  <td className="px-5 py-3 text-gray-300">기록 없음</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
