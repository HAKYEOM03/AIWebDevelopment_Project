export const formatPercent = (rate: number, digits = 1) => `${(rate * 100).toFixed(digits)}%`;

/** 오답률에 따라 막대 색을 다르게 — 눈에 띄게 어려운 문제를 바로 알아보게 */
const barColor = (rate: number) =>
  rate >= 0.5 ? "bg-red-400" : rate >= 0.3 ? "bg-amber-400" : "bg-blue-400";

/** 오답률 막대. compact는 학생 화면용(폭이 좁고 소수점 없음). */
export default function RateBar({ rate, compact = false }: { rate: number; compact?: boolean }) {
  return (
    <div className={`flex items-center gap-2 ${compact ? "min-w-[120px]" : "min-w-[140px]"}`}>
      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full ${barColor(rate)}`} style={{ width: `${Math.min(rate, 1) * 100}%` }} />
      </div>
      <span className={`text-sm font-medium text-gray-700 ${compact ? "w-10" : "w-14"} text-right`}>
        {formatPercent(rate, compact ? 0 : 1)}
      </span>
    </div>
  );
}
