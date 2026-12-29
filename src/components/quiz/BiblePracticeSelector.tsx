import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { bibleSections, bibleQuestionBank } from "../../data/bible";

export default function BiblePracticeSelector() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<"구약" | "신약" | "모의고사">("구약");
  const [open, setOpen] = useState<number | null>(null);
  const start = (part: number, set: string | number) => navigate(`/quiz/bible/${part}/${set}`);
  return <section>
    <div className="flex flex-wrap gap-2 mb-6">
      {(["구약", "신약", "모의고사"] as const).map((item) => <button key={item} onClick={() => { setTab(item); setOpen(null); }} className={`rounded-full px-5 py-2 font-bold text-sm ${tab === item ? "bg-amber-600 text-white" : "bg-white border text-gray-700"}`}>
        {item}{item !== "모의고사" && " · 475문항"}
      </button>)}
    </div>
    {tab === "모의고사" ? <div className="space-y-4">
      {[{ part: 0, title: "구약 모의고사", count: "객관식 40 + 암송 5", time: 45 }, { part: -1, title: "신약 모의고사", count: "객관식 40 + 암송 5", time: 45 }, { part: -2, title: "구약·신약 종합 모의고사", count: "객관식 80 + 암송 10", time: 90 }].map((test) => <div key={test.part} className="bg-white rounded-2xl shadow-sm p-5 flex flex-wrap gap-4 items-center justify-between">
        <div><h3 className="font-bold text-gray-800">{test.title}</h3><p className="text-sm text-gray-500 mt-1">{test.count} · 연습 제한시간 {test.time}분 · OMR</p></div>
        <button className="bg-amber-600 text-white py-2 px-5 rounded-xl font-bold" onClick={() => start(test.part, "test")}>시작하기 →</button>
      </div>)}
    </div> : <div className="space-y-7">
      {(["객관식", "암송"] as const).map((kind) => <div key={kind}>
        <h3 className="text-lg font-bold text-gray-700 mb-3">{kind === "객관식" ? "객관식 연습 (400문항)" : "빈칸 암송 연습 (75문항)"}</h3>
        <div className="space-y-3">{bibleSections.filter((section) => section.testament === tab && section.kind === kind).map((section) => {
          const sets = Object.entries(bibleQuestionBank[section.part]);
          const count = sets.reduce((sum, [, list]) => sum + list.length, 0);
          return <article key={section.part} className="rounded-2xl bg-white shadow-sm overflow-hidden">
            <button onClick={() => setOpen(open === section.part ? null : section.part)} aria-expanded={open === section.part} className="w-full p-5 flex items-center justify-between text-left">
              <div><h4 className="font-bold text-gray-800">{section.name}</h4><p className="text-sm text-gray-500 mt-1">{count}문항 · {sets.length}세트</p></div><span className="text-amber-700 font-bold">{open === section.part ? "접기 −" : "세트 선택 +"}</span>
            </button>
            {open === section.part && <div className="px-5 pb-5 border-t border-gray-100 pt-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">{sets.map(([set, list]) => <button key={set} onClick={() => start(section.part, set)} className="rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-800 py-3 text-sm font-bold">Set {set}<span className="block text-xs font-normal mt-1">{list[0].sourceNumber}~{list[list.length-1].sourceNumber}번 · {list.length}문항</span></button>)}</div>
              <div className="flex flex-wrap gap-2 mt-4"><button onClick={() => start(section.part, "test")} className="rounded-xl px-4 py-2 bg-purple-600 text-white text-sm font-bold">랜덤 {Math.min(15, count)}문제 · 15분</button><button onClick={() => start(section.part, "all")} className="rounded-xl px-4 py-2 border border-amber-300 text-amber-800 text-sm font-bold">범위 전체 랜덤 {count}문제</button></div>
            </div>}
          </article>;
        })}</div>
      </div>)}
    </div>}
  </section>;
}
