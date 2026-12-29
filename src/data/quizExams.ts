import { bibleSections, bibleQuestionBank, biblePartLabel } from "./bible";

export interface ExamPart {
  part: number;
  label: string;
  sets: number[];
}

export interface QuizExam {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
  parts: ExamPart[];
  /** true면 처음에 잠긴(준비중) 상태로 시작한다. 이후 잠금/해제는 관리자 페이지에서 바꾼다. */
  lockedByDefault?: boolean;
}

export const quizExams: QuizExam[] = [
  {
    id: "english",
    name: "영어 졸업 시험",
    icon: "📘",
    color: "blue",
    description: "토익 유형의 영어 연습문제 (LC Part1~4, RC Part5~7)",
    parts: [
      { part: 1, label: "Part 1 - 사진묘사", sets: [1, 2, 3] },
      { part: 2, label: "Part 2 - 질문응답", sets: [1, 2, 3] },
      { part: 3, label: "Part 3 - 대화내용", sets: [1, 2, 3] },
      { part: 4, label: "Part 4 - 지문내용", sets: [1, 2, 3] },
      { part: 5, label: "Part 5 - 단문빈칸채우기", sets: [1, 2, 3] },
      { part: 6, label: "Part 6 - 장문빈칸채우기", sets: [1, 2, 3] },
      { part: 7, label: "Part 7 - 독해", sets: [1, 2, 3] },
    ],
  },
  {
    id: "bible",
    name: "성경 졸업 시험",
    icon: "✝️",
    color: "amber",
    description: "구약·신약 성경 전반의 연습문제",
    parts: bibleSections.map(({ part }) => ({
      part, label: biblePartLabel(part), sets: Object.keys(bibleQuestionBank[part]).map(Number),
    })),
  },
  {
    id: "computer",
    name: "컴퓨터 졸업 시험",
    icon: "💻",
    color: "green",
    description: "ITQ 수준 컴퓨터 활용 능력 연습문제",
    lockedByDefault: true,
    parts: [{ part: 1, label: "Part 1 - 한글·엑셀", sets: [1] }],
  },
];
