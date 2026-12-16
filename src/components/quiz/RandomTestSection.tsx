import { useNavigate } from "react-router-dom";
import { partName } from "../../utils/questionInfo";

/** 사진 묘사(Part 1)가 들어가는 화면(LC 탭, 랜덤 Set Test)에서 공통으로 쓰는 빨간 유의 문구 */
export function ImageCaution({ className = "" }: { className?: string }) {
  return (
    <p className={`text-sm font-medium text-red-500 ${className}`}>
      ** 유의: 사진 묘사(Part 1) 문제의 그림은 이 웹페이지에서 연습용으로 제작한 이미지라서, 실제 시험
      문제지의 그림과 다를 수 있습니다.
    </p>
  );
}

/** 파트별 테스트 묶음 (LC / RC) */
const PART_GROUPS = [
  {
    title: "🎧 LC 문제",
    titleClass: "text-sm font-bold text-blue-600 -mb-1 ml-1",
    parts: [1, 2, 3, 4],
    buttonClass: "bg-purple-600 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-purple-700 transition-colors text-sm",
  },
  {
    title: "📖 RC 문제",
    titleClass: "text-sm font-bold text-emerald-600 -mb-1 ml-1 mt-2",
    parts: [5, 6, 7],
    buttonClass: "bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-emerald-700 transition-colors text-sm",
  },
];

/** 종합 테스트 (part 0: LC, -1: RC, -2: LC+RC) */
const FULL_TESTS = [
  { part: 0, title: "LC 전체 문제 Test", description: "Part 1~4(LC) 전체에서 랜덤 100문제 · 제한시간 100분", button: "🏆 LC 종합 시작", background: "from-purple-600 to-indigo-600", textColor: "text-purple-700" },
  { part: -1, title: "RC 전체 문제 Test", description: "Part 5~7(RC) 전체에서 랜덤 100문제 · 제한시간 100분", button: "🏆 RC 종합 시작", background: "from-emerald-600 to-teal-600", textColor: "text-emerald-700" },
  { part: -2, title: "LCRC 전체 문제 Test", description: "Part 1~7(LC+RC) 전체에서 랜덤 100문제 · 제한시간 120분", button: "🏆 LCRC 종합 시작", background: "from-rose-600 to-orange-500", textColor: "text-rose-700" },
];

interface RandomTestSectionProps {
  examId: string;
  /** true면 이 섹션만 따로 보여주는 탭이라, 위쪽 파트 목록과 띄우던 간격(mt-8)이 필요 없다 */
  standalone?: boolean;
}

/** 랜덤 Set Test 섹션 (Part별 15문제 + 종합 100문제) */
export default function RandomTestSection({ examId, standalone = false }: RandomTestSectionProps) {
  const navigate = useNavigate();
  const startTest = (part: number) => navigate(`/quiz/${examId}/${part}/test`);

  return (
    <div className={standalone ? "" : "mt-8"}>
      <h2 className="text-xl font-bold text-gray-700 mb-4 flex items-center gap-2">
        🎯 랜덤 Set Test
      </h2>
      <p className="text-sm text-gray-400 mb-2">
        각 파트의 Set 1~3 문제를 랜덤으로 출제합니다. 시간 내에 풀어야 합니다!
      </p>
      <ImageCaution className="mb-4" />

      <div className="grid grid-cols-1 gap-4">
        {PART_GROUPS.flatMap((group) => [
          <div key={group.title} className={group.titleClass}>
            {group.title}
          </div>,
          ...group.parts.map((part) => (
            <PartTestCard key={part} part={part} buttonClass={group.buttonClass} onStart={() => startTest(part)} />
          )),
        ])}

        {FULL_TESTS.map((test) => (
          <div
            key={test.part}
            className={`bg-gradient-to-r ${test.background} rounded-2xl shadow-lg p-6 flex items-center justify-between`}
          >
            <div className="text-white">
              <div className="text-lg font-bold">{test.title}</div>
              <div className="text-sm opacity-80 mt-1">{test.description}</div>
            </div>
            <button
              onClick={() => startTest(test.part)}
              className={`bg-white ${test.textColor} px-6 py-3 rounded-xl font-bold hover:bg-gray-100 transition-colors text-sm shrink-0`}
            >
              {test.button}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function PartTestCard({ part, buttonClass, onStart }: { part: number; buttonClass: string; onStart: () => void }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm p-5 flex items-center justify-between">
      <div>
        <div className="font-semibold text-gray-800">
          Part {part} Set Test
        </div>
        <div className="text-xs text-gray-400 mt-1">
          {partName(part)} · 랜덤 15문제 · 제한시간 10분
        </div>
      </div>
      <button onClick={onStart} className={buttonClass}>
        🎯 시작
      </button>
    </div>
  );
}
