import type { Question, UserAnswer } from "../data/english/types";

const normalize = (text: string) => text.normalize("NFKC").replace(/\s+/g, "").trim();

export function isCorrectAnswer(question: Question, answer: UserAnswer | null | undefined): boolean {
  if (!question.blankAnswers) return answer === question.answer;
  return Array.isArray(answer) && question.blankAnswers.length === answer.length &&
    question.blankAnswers.every((expected, index) => normalize(expected) === normalize(answer[index]));
}

export function hasAnswered(question: Question, answer: UserAnswer | null | undefined): boolean {
  return question.blankAnswers
    ? Array.isArray(answer) && answer.length === question.blankAnswers.length && answer.every((value) => value.trim().length > 0)
    : typeof answer === "string" && answer.length > 0;
}

export function displayAnswer(answer: UserAnswer | null | undefined): string {
  return Array.isArray(answer) ? answer.map((value) => value.trim() || "미입력").join(" / ") : answer || "미응답";
}
