interface TimeUpScreenProps {
  testLabel: string;
  onRetry: () => void;
  onBackToList: () => void;
  onSubmit?: () => void;
}

/** 시간 초과 시 표시되는 전체 화면 */
export default function TimeUpScreen({
  testLabel,
  onRetry,
  onBackToList,
  onSubmit,
}: TimeUpScreenProps) {
  return (
    <div className="flex-1 flex items-center justify-center px-4">
      <div className="bg-white rounded-3xl shadow-lg p-10 max-w-md w-full text-center">
        <div className="text-6xl mb-5">⏰</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-3">시간 초과!</h2>
        <p className="text-gray-500 mb-2">
          {testLabel} 제한 시간이 종료되었습니다.
        </p>
        <p className="text-red-500 font-semibold mb-8">{onSubmit ? "현재 답안을 제출해 결과를 확인할 수 있습니다." : "재시도 하세요"}</p>

        <div className="flex flex-col gap-3">
          {onSubmit && <button onClick={onSubmit} className="w-full bg-amber-600 text-white py-4 rounded-2xl font-bold">현재 답안 제출 및 결과 확인</button>}
          <button
            onClick={onRetry}
            className="w-full bg-blue-700 text-white py-4 rounded-2xl font-bold hover:bg-blue-800 transition"
          >
            처음부터 다시 풀기
          </button>
          <button
            onClick={onBackToList}
            className="w-full bg-gray-100 text-gray-700 py-4 rounded-2xl font-bold hover:bg-gray-200 transition"
          >
            파트 목록으로
          </button>
        </div>
      </div>
    </div>
  );
}
