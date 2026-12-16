import { Dispatch, SetStateAction } from "react";

interface RequirementsEditorProps {
  items: string[];
  /** 입력 중인 새 준비물 (시험을 바꿔도 남아 있도록 부모가 보관) */
  input: [string, Dispatch<SetStateAction<string>>];
  onChange: (items: string[]) => void;
}

/** 시험 준비물 추가/삭제 */
export default function RequirementsEditor({ items, input, onChange }: RequirementsEditorProps) {
  const [newItem, setNewItem] = input;

  const add = () => {
    const value = newItem.trim();
    if (!value) return;
    onChange([...items, value]);
    setNewItem("");
  };

  return (
    <div>
      <label className="block text-xs font-medium text-gray-500 mb-2">시험 준비물</label>
      <div className="flex flex-wrap gap-2 mb-2">
        {items.map((item, i) => (
          <span
            key={i}
            className="flex items-center gap-1.5 bg-gray-100 text-gray-700 text-xs font-medium px-3 py-1.5 rounded-full"
          >
            {item}
            <button
              onClick={() => onChange(items.filter((_, j) => j !== i))}
              className="text-gray-400 hover:text-red-500"
            >
              ✕
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          placeholder="준비물 입력 후 추가"
          className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
        />
        <button
          onClick={add}
          className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium"
        >
          추가
        </button>
      </div>
    </div>
  );
}
