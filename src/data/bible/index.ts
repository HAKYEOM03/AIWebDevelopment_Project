import type { Question } from "../english/types";
import rawQuestions from "./questions.json";

export const bibleSections = [
  { part: 1, testament: "구약", name: "모세오경", kind: "객관식" },
  { part: 2, testament: "구약", name: "역사서", kind: "객관식" },
  { part: 3, testament: "구약", name: "시가서", kind: "객관식" },
  { part: 4, testament: "구약", name: "예언서", kind: "객관식" },
  { part: 5, testament: "구약", name: "모세오경", kind: "암송" },
  { part: 6, testament: "구약", name: "역사서", kind: "암송" },
  { part: 7, testament: "구약", name: "시가서·예언서", kind: "암송" },
  { part: 8, testament: "신약", name: "복음서", kind: "객관식" },
  { part: 9, testament: "신약", name: "사도행전", kind: "객관식" },
  { part: 10, testament: "신약", name: "서신서", kind: "객관식" },
  { part: 11, testament: "신약", name: "복음서", kind: "암송" },
  { part: 12, testament: "신약", name: "서신서", kind: "암송" },
] as const;

export const bibleQuestions: Question[] = rawQuestions;
export const bibleQuestionBank: Record<number, Record<number, Question[]>> = {};
for (const question of bibleQuestions) {
  const sets = (bibleQuestionBank[question.part] ??= {});
  (sets[question.set] ??= []).push(question);
}

export const biblePartLabel = (part: number) => {
  if (part === 0) return "구약 모의고사";
  if (part === -1) return "신약 모의고사";
  if (part === -2) return "성경 종합 모의고사";
  const section = bibleSections.find((s) => s.part === part);
  return section ? `${section.testament} · ${section.name} · ${section.kind}` : "성경 졸업 시험";
};
