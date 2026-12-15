import { useEffect, useState } from "react";
import { examInfoList } from "../../data/examInfo";
import { fetchExamAdmins, saveExamAdmin, removeExamAdmin, ExamAdmin } from "../../api/admins";

const examName = (id: string) => examInfoList.find((e) => e.id === id)?.name ?? id;

/** 시험별 관리자 추가·수정·삭제 (총괄관리자 전용) */
export default function AdminManager() {
  const [admins, setAdmins] = useState<ExamAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<ExamAdmin>({ id: "", name: "", exams: [] });
  const isEditing = admins.some((a) => a.id === form.id.trim());

  const load = async () => {
    const result = await fetchExamAdmins();
    if (result.ok) {
      setAdmins(result.admins);
      setUnavailable("");
    } else if (result.unavailable) {
      setUnavailable(result.error);
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const toggleExam = (id: string) =>
    setForm((p) => ({ ...p, exams: p.exams.includes(id) ? p.exams.filter((e) => e !== id) : [...p.exams, id] }));

  const handleSave = async () => {
    setError("");
    setSaving(true);
    const message = await saveExamAdmin({ ...form, id: form.id.trim(), name: form.name.trim() });
    setSaving(false);
    if (message) {
      setError(message);
      return;
    }
    setForm({ id: "", name: "", exams: [] });
    await load();
  };

  const handleDelete = async (admin: ExamAdmin) => {
    if (!window.confirm(`${admin.name}(${admin.id}) 관리자를 삭제할까요? 삭제하면 바로 관리 화면을 쓸 수 없게 됩니다.`)) return;
    setError("");
    const message = await removeExamAdmin(admin.id);
    if (message) setError(message);
    await load();
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6">
      <h2 className="text-lg font-bold text-gray-800 mb-1 flex items-center gap-2">
        <span>👥</span> 시험별 관리자 관리
      </h2>
      <p className="text-sm text-gray-400 mb-5">
        등록한 학교 계정 번호(교번/학번)로 로그인하면 담당 시험의 잠금·D-DAY·날짜·소개·공지·통계만 관리할 수 있습니다.
        권한을 바꾸거나 삭제하면 이미 로그인한 사람에게도 바로 적용됩니다.
      </p>

      {unavailable ? (
        <p className="bg-amber-50 border border-amber-200 text-amber-700 text-sm rounded-xl px-4 py-3">{unavailable}</p>
      ) : (
        <>
          {/* 추가 / 수정 */}
          <div className="border border-gray-100 rounded-xl p-4 mb-6 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">학교 계정 번호 (교번/학번)</label>
                <input
                  value={form.id}
                  onChange={(e) => setForm((p) => ({ ...p, id: e.target.value }))}
                  placeholder="예: 20240001"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">이름 (메모)</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="예: 홍길동 교수"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
                />
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-gray-500 mb-2">담당 시험 (여러 개 선택 가능)</div>
              <div className="flex gap-2 flex-wrap">
                {examInfoList.map((e) => (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => toggleExam(e.id)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                      form.exams.includes(e.id) ? "bg-blue-700 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {form.exams.includes(e.id) ? "✓ " : ""}
                    {e.name}
                  </button>
                ))}
              </div>
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full bg-blue-700 hover:bg-blue-800 text-white py-2.5 rounded-lg text-sm font-bold transition-colors disabled:opacity-60"
            >
              {saving ? "저장 중..." : isEditing ? "담당 시험 변경 저장" : "관리자 추가"}
            </button>
          </div>

          {/* 목록 */}
          <h3 className="text-sm font-bold text-gray-700 mb-3">등록된 관리자 ({admins.length}명)</h3>
          {loading ? (
            <p className="text-gray-400 text-sm text-center py-8">불러오는 중...</p>
          ) : admins.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">아직 등록된 시험별 관리자가 없습니다.</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {admins.map((a) => (
                <li key={a.id} className="py-3 flex items-center gap-3 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800">
                      {a.name} <span className="text-gray-400 font-normal">({a.id})</span>
                    </p>
                    <div className="flex gap-1.5 mt-1 flex-wrap">
                      {a.exams.map((e) => (
                        <span key={e} className="bg-blue-50 text-blue-700 text-xs font-medium px-2 py-0.5 rounded-full">
                          {examName(e)}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={() => setForm({ id: a.id, name: a.name, exams: [...a.exams] })}
                    className="text-xs text-blue-600 hover:underline shrink-0"
                  >
                    수정
                  </button>
                  <button onClick={() => handleDelete(a)} className="text-xs text-gray-400 hover:text-red-500 shrink-0">
                    삭제
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
