import { useState, useEffect } from "react";
import { ExamIntroContent, useExamData } from "../../context/ExamDataContext";
import { examInfoList as allExams } from "../../data/examInfo";
import { canManageExam } from "../../utils/auth";
import { getColorSet } from "../../utils/colorMap";
import LockedExamCard from "../common/LockedExamCard";
import LockBar from "./LockBar";
import BasicInfoFields from "./intro/BasicInfoFields";
import RequirementsEditor from "./intro/RequirementsEditor";
import SectionsEditor from "./intro/SectionsEditor";

// 로그인한 관리자가 담당하는 시험만 다룬다 (로그인 뒤에 계산해야 하므로 화면을 그릴 때마다 구한다).
const managedExams = () => allExams.filter((e) => canManageExam(e.id));

function cloneContent(content: ExamIntroContent): ExamIntroContent {
  return {
    ...content,
    requirements: [...content.requirements],
    infoSections: content.infoSections.map((s) => ({ ...s, items: [...s.items] })),
  };
}

/** 졸업 시험별 소개 내용(신청기간·장소·준비물·상세안내 등)을 추가/수정/삭제하는 관리 컴포넌트 */
export default function IntroContentManager() {
  const examInfoList = managedExams();
  const { introContent, updateIntroContent, isExamLocked, setExamLocked } = useExamData();

  const [selectedExam, setSelectedExam] = useState(examInfoList[0].id);
  const [draft, setDraft] = useState<ExamIntroContent>(() =>
    cloneContent(introContent[selectedExam])
  );
  const newRequirement = useState<string>("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setDraft(cloneContent(introContent[selectedExam]));
    setSaved(false);
  }, [selectedExam]); // eslint-disable-line react-hooks/exhaustive-deps

  const exam = examInfoList.find((e) => e.id === selectedExam)!;

  const locked = isExamLocked(selectedExam);

  const change = <K extends keyof ExamIntroContent>(key: K, value: ExamIntroContent[K]) =>
    setDraft((p) => ({ ...p, [key]: value }));

  const handleSave = () => {
    updateIntroContent(selectedExam, draft);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6">
      <h2 className="text-lg font-bold text-gray-800 mb-1 flex items-center gap-2">
        <span>📝</span> 소개 내용 관리
      </h2>
      <p className="text-sm text-gray-400 mb-5">
        졸업 시험를 선택해 소개 페이지에 표시되는 내용을 수정하고, 저장 버튼을 눌러야
        반영됩니다.
      </p>

      {/* 과목 선택 */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {examInfoList.map((e) => (
          <button
            key={e.id}
            onClick={() => setSelectedExam(e.id)}
            className={`px-5 py-2 rounded-full text-sm font-medium transition-colors ${
              selectedExam === e.id
                ? "bg-gray-800 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {isExamLocked(e.id) && "🔒 "}
            {e.name}
          </button>
        ))}
      </div>

      <LockBar
        title={exam.fullName}
        locked={locked}
        lockedHint="학생 화면의 소개·문제가 '준비중'으로 막혀 있습니다. 해제하면 내용을 수정할 수 있습니다."
        openHint="학생 화면에 소개·문제가 공개되어 있습니다. 잠그면 '준비중' 안내가 나옵니다."
        onChange={(next) => setExamLocked(selectedExam, next)}
      />

      {locked && (
        <LockedExamCard
          icon={getColorSet(exam.color).icon}
          name={exam.fullName}
          buttonLabel="해제"
          onButtonClick={() => setExamLocked(selectedExam, false)}
        />
      )}

      <div className={locked ? "hidden" : "space-y-5"}>
        <BasicInfoFields draft={draft} onChange={change} />
        <RequirementsEditor
          items={draft.requirements}
          input={newRequirement}
          onChange={(items) => change("requirements", items)}
        />
        <SectionsEditor sections={draft.infoSections} onChange={(sections) => change("infoSections", sections)} />

        <button
          onClick={handleSave}
          className={`w-full py-3 rounded-xl text-sm font-bold transition-colors ${
            saved
              ? "bg-green-100 text-green-700"
              : "bg-blue-700 hover:bg-blue-800 text-white"
          }`}
        >
          {saved ? `저장됨 ✓ (${exam.name})` : `${exam.name} 저장하기`}
        </button>
      </div>
    </div>
  );
}
