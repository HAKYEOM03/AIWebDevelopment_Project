import { getTestTimerSeconds } from "./questionHelpers";

export const examLabel = (examId: string) =>
  examId === "english" ? "영어 졸업 시험" : examId === "bible" ? "성경 졸업 시험" : "컴퓨터 졸업 시험";

/** 종합 테스트의 part 번호 → 이름 (0: LC, -1: RC, -2: LC+RC) */
const FULL_TEST_NAMES: Record<number, string> = {
  0: "LC 전체 문제 Test",
  [-1]: "RC 전체 문제 Test",
  [-2]: "LCRC 전체 문제 Test",
};

export const fullTestName = (part: number): string | undefined => FULL_TEST_NAMES[part];

/** "100분"처럼 화면에 보여줄 테스트 제한 시간 */
export const testTimeLimit = (part: string) => `${getTestTimerSeconds(part) / 60}분`;

/** 결과 화면에 쓰는 파트 설명 */
const PART_TITLES: Record<number, string> = {
  1: "사진 묘사 (Photographs)",
  2: "질의 응답 (Question-Response)",
  3: "짧은 대화 (Short Conversations)",
  4: "짧은 담화 (Short Talks)",
  5: "단문 빈칸 채우기 (Incomplete Sentences)",
  6: "장문 빈칸 채우기 (Text Completion)",
  7: "독해 (Reading Comprehension)",
};

export const partTitle = (part: string) =>
  fullTestName(Number(part)) ?? PART_TITLES[Number(part)] ?? `Part ${part}`;
