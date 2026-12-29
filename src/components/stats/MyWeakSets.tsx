import { MySetStat } from "../../api/stats";
import { partName } from "../../utils/questionInfo";
import RateBar from "./RateBar";

interface MyWeakSetsProps {
  examId?: string;
  sets: MySetStat[];
  onPractice: (part: number, set: number) => void;
}

/** [학생] 가장 약한 파트·세트 */
export default function MyWeakSets({ sets, onPractice, examId }: MyWeakSetsProps) {
  return (
    <section>
      <h2 className="text-xl font-bold text-gray-700 mb-4">가장 약한 파트·세트</h2>
      {sets.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm text-center text-gray-400 py-10">
          틀린 문제가 없어요. 대단해요! 🎉
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {sets.map((s, i) => (
            <div key={`${s.part}-${s.set}`} className="bg-white rounded-2xl shadow-sm p-5 flex flex-col">
              <div className="text-xs font-bold text-red-400 mb-1">약점 {i + 1}위</div>
              <div className="font-bold text-gray-800">Part {s.part} · Set {s.set}</div>
              <div className="text-xs text-gray-400 mb-3">{partName(s.part, examId)}</div>
              <RateBar rate={s.rate} compact />
              <div className="text-xs text-gray-500 mt-2 mb-4">
                {s.answers}문항 중 {s.wrong}문항 틀림
              </div>
              <button
                onClick={() => onPractice(s.part, s.set)}
                className="mt-auto bg-blue-50 text-blue-700 rounded-full py-2 text-sm font-medium hover:bg-blue-100 transition-colors"
              >
                이 세트 다시 풀기
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
