import { Question, UserAnswer } from "../data/english/types";

/** 결과 화면과 오답 화면이 페이지 이동으로 넘겨받는 값 */
export interface ResultState {
  examId: string;
  part: string;
  set: string;
  questions: Question[];
  answers: (UserAnswer | null)[];
  wrongQuestions: Question[];
}
