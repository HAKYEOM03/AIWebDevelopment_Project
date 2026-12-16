/** 관리자·학생 통계 화면이 함께 쓰는 작은 부품들 */
import { ReactNode } from "react";

export function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm p-5">
      <div className="text-xs font-bold text-gray-400 mb-1">{label}</div>
      <div className="text-2xl font-bold text-gray-800">{value}</div>
    </div>
  );
}

export function DevDataNotice({ children }: { children: ReactNode }) {
  return (
    <div className="mb-6 bg-yellow-50 border border-yellow-200 text-yellow-800 text-sm rounded-2xl px-5 py-4">
      {children}
    </div>
  );
}

export function LoadingText() {
  return <p className="text-center text-gray-400 py-20">불러오는 중...</p>;
}

export function ErrorBox({ message }: { message: string }) {
  return (
    <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-2xl px-5 py-4">
      {message}
    </div>
  );
}

export function YearOptions({ years }: { years: string[] }) {
  return (
    <>
      {years.map((y) => (
        <option key={y} value={y}>
          {y}년
        </option>
      ))}
    </>
  );
}
