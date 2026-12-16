import { quizExams } from "../data/quizExams";
import { questionBank } from "../data/english";

/** 영어 졸업 시험의 파트 구성 */
export const englishExam = quizExams.find((e) => e.id === "english")!;

/** "Part 2 - 질문응답" → "질문응답" */
export const partName = (part: number) =>
  englishExam.parts.find((p) => p.part === part)?.label.replace(/^Part \d+ - /, "") ?? "";

export const questionText = (part: number, set: number, qid: number) =>
  questionBank[part]?.[set]?.find((item) => item.id === qid)?.question ?? "";

/** 세트 안에서의 문제 번호 (퀴즈 화면에 보이는 번호). 찾지 못하면 전체 id를 그대로 쓴다. */
export const numberInSet = (part: number, set: number, qid: number) => {
  const index = questionBank[part]?.[set]?.findIndex((item) => item.id === qid) ?? -1;
  return index >= 0 ? index + 1 : qid;
};
