import { ExamIntroContent } from "../../../context/ExamDataContext";
import { INPUT_CLASS } from "../../common/formStyles";

type TextKey = "registrationStart" | "registrationEnd" | "examLocation" | "examTime" | "passingScore" | "contact";

interface BasicInfoFieldsProps {
  draft: ExamIntroContent;
  onChange: (key: TextKey, value: string) => void;
}

/** 신청 기간, 시험 장소·시간, 합격 기준, 문의처 */
export default function BasicInfoFields({ draft, onChange }: BasicInfoFieldsProps) {
  const field = (key: TextKey, label: string, type?: "date") => (
    <div>
      <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>
      <input
        type={type}
        value={draft[key]}
        onChange={(e) => onChange(key, e.target.value)}
        className={INPUT_CLASS}
      />
    </div>
  );

  return (
    <>
      {/* 신청 기간 */}
      <div className="grid grid-cols-2 gap-3">
        {field("registrationStart", "신청 시작일", "date")}
        {field("registrationEnd", "신청 종료일", "date")}
      </div>

      {/* 장소 / 시간 */}
      <div className="grid grid-cols-2 gap-3">
        {field("examLocation", "시험 장소")}
        {field("examTime", "시험 시간")}
      </div>

      {/* 합격 기준 / 문의 */}
      {field("passingScore", "합격 기준")}
      {field("contact", "문의처")}
    </>
  );
}
