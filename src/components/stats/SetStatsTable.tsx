import { StatsData } from "../../api/stats";
import { getExam } from "../../utils/questionInfo";
import RateBar from "./RateBar";

interface SetStatsTableProps {
  examId?: string;
  stats: StatsData["bySet"];
  selected: { part: number; set: number };
  onSelect: (part: number, set: number) => void;
}

/** [관리자] 파트·세트별 현황 표. 행을 누르면 그 세트를 고른다. */
export default function SetStatsTable({ stats, selected, onSelect, examId }: SetStatsTableProps) {
  return (
    <section>
      <h2 className="text-xl font-bold text-gray-700 mb-1">파트·세트별 현황</h2>
      <p className="text-xs text-gray-400 mb-4">
        푼 인원·인당 평균은 "세트 연습"으로 푼 기록 기준입니다. 행을 누르면 그 세트의 모든 문제를 아래에서 볼 수 있습니다.
      </p>
      <div className="bg-white rounded-2xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-gray-400 border-b">
              <th className="px-5 py-3 font-bold">파트</th>
              <th className="px-3 py-3 font-bold">세트</th>
              <th className="px-3 py-3 font-bold text-right whitespace-nowrap">푼 인원</th>
              <th className="px-3 py-3 font-bold text-right whitespace-nowrap">인당 평균 푼 횟수</th>
              <th className="px-5 py-3 font-bold">오답률</th>
            </tr>
          </thead>
          <tbody>
            {getExam(examId).parts.flatMap((p) =>
              p.sets.map((s) => {
                const stat = stats.find((x) => x.part === p.part && x.set === s);
                return (
                  <tr
                    key={`${p.part}-${s}`}
                    onClick={() => onSelect(p.part, s)}
                    className={`border-b last:border-0 cursor-pointer hover:bg-blue-50/50 ${
                      selected.part === p.part && selected.set === s ? "bg-blue-50/60" : ""
                    }`}
                  >
                    <td className="px-5 py-3 text-gray-700">{p.label}</td>
                    <td className="px-3 py-3 text-gray-500 whitespace-nowrap">Set {s}</td>
                    <td className="px-3 py-3 text-right text-gray-700">{stat ? `${stat.students.toLocaleString()}명` : "—"}</td>
                    <td className="px-3 py-3 text-right text-gray-700">{stat && stat.students > 0 ? `${stat.avgAttempts.toFixed(1)}회` : "—"}</td>
                    <td className="px-5 py-3">{stat ? <RateBar rate={stat.rate} /> : <span className="text-gray-300">기록 없음</span>}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
