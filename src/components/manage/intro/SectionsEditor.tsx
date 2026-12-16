import { InfoSection } from "../../../data/examInfo";

interface SectionsEditorProps {
  sections: InfoSection[];
  onChange: (sections: InfoSection[]) => void;
}

/** 상세 안내 섹션(제목 + 항목들) 추가/수정/삭제 */
export default function SectionsEditor({ sections, onChange }: SectionsEditorProps) {
  const update = (index: number, change: (section: InfoSection) => InfoSection) =>
    onChange(sections.map((s, i) => (i === index ? change(s) : s)));

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="block text-xs font-medium text-gray-500">상세 안내 섹션</label>
        <button
          onClick={() => onChange([...sections, { title: "새 섹션", items: [] }])}
          className="text-xs font-medium text-blue-600 hover:underline"
        >
          + 섹션 추가
        </button>
      </div>

      <div className="space-y-4">
        {sections.map((section, sIndex) => (
          <div key={sIndex} className="border border-gray-100 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <input
                value={section.title}
                onChange={(e) => update(sIndex, (s) => ({ ...s, title: e.target.value }))}
                className="flex-1 border border-gray-200 rounded-lg px-3 py-1.5 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
              <button
                onClick={() => onChange(sections.filter((_, i) => i !== sIndex))}
                className="text-xs text-gray-400 hover:text-red-500 shrink-0"
              >
                섹션 삭제
              </button>
            </div>

            <div className="space-y-2">
              {section.items.map((item, iIndex) => (
                <div key={iIndex} className="flex items-center gap-2">
                  <input
                    value={item}
                    onChange={(e) =>
                      update(sIndex, (s) => ({ ...s, items: s.items.map((it, j) => (j === iIndex ? e.target.value : it)) }))
                    }
                    className="flex-1 border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
                  />
                  <button
                    onClick={() => update(sIndex, (s) => ({ ...s, items: s.items.filter((_, j) => j !== iIndex) }))}
                    className="text-gray-300 hover:text-red-400 text-xs shrink-0"
                  >
                    삭제
                  </button>
                </div>
              ))}
            </div>
            <button
              onClick={() => update(sIndex, (s) => ({ ...s, items: [...s.items, ""] }))}
              className="mt-2 text-xs font-medium text-blue-600 hover:underline"
            >
              + 항목 추가
            </button>
          </div>
        ))}
        {sections.length === 0 && (
          <p className="text-xs text-gray-400 text-center py-4">
            등록된 섹션이 없습니다. "섹션 추가"로 새 안내 섹션을 만들어보세요.
          </p>
        )}
      </div>
    </div>
  );
}
