import { MySetStat } from "../../api/stats";
import { partName } from "../../utils/questionInfo";
import RateBar from "./RateBar";

/** [학생] 파트·세트별 내 기록 표 */
export default function MySetTable({ sets, examId }: { sets: MySetStat[]; examId?: string }) {
  return (
    <section>
      <h2 className="text-xl font-bold text-gray-700 mb-4">파트·세트별 내 기록</h2>
      <div className="bg-white rounded-2xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-gray-400 border-b">
              <th className="px-5 py-3 font-bold">파트</th>
              <th className="px-3 py-3 font-bold">세트</th>
              <th className="px-3 py-3 font-bold text-right whitespace-nowrap">푼 횟수</th>
              <th className="px-3 py-3 font-bold text-right whitespace-nowrap">틀린 문항</th>
              <th className="px-5 py-3 font-bold">오답률</th>
            </tr>
          </thead>
          <tbody>
            {sets.map((s) => (
              <tr key={`${s.part}-${s.set}`} className="border-b last:border-0">
                <td className="px-5 py-3 text-gray-700">
                  Part {s.part}
                  <span className="ml-2 text-xs text-gray-400">{partName(s.part, examId)}</span>
                </td>
                <td className="px-3 py-3 text-gray-500 whitespace-nowrap">Set {s.set}</td>
                <td className="px-3 py-3 text-right text-gray-700">{s.attempts}회</td>
                <td className="px-3 py-3 text-right text-gray-700">{s.wrong}개</td>
                <td className="px-5 py-3"><RateBar rate={s.rate} compact /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
