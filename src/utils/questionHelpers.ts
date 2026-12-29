import { questionBank, Question } from "../data/english";
import { bibleQuestions, bibleQuestionBank } from "../data/bible";

/** 배열 셔플 (Fisher-Yates) */
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** 컴퓨터 샘플 문제 생성 */
function generateSampleQuestions(examId: string, part: number): Question[] {
  const computerQs: Question[] = [
    { id: 1, part, set: 1, question: "한글에서 표를 삽입하는 단축키는?", options: ["Ctrl+T", "Ctrl+N", "Ctrl+Alt+T"], answer: "A" },
    { id: 2, part, set: 1, question: "엑셀에서 합계 함수는?", options: ["=AVG()", "=SUM()", "=COUNT()"], answer: "B" },
    { id: 3, part, set: 1, question: "파워포인트에서 슬라이드 쇼 시작 단축키는?", options: ["F4", "F5", "F7"], answer: "B" },
    { id: 4, part, set: 1, question: "CPU는 무엇의 약자인가?", options: ["Central Processing Unit", "Computer Power Unit", "Central Power Unit"], answer: "A" },
    { id: 5, part, set: 1, question: "엑셀에서 절대참조를 나타내는 기호는?", options: ["@", "$", "#"], answer: "B" },
    { id: 6, part, set: 1, question: "1GB는 몇 MB인가?", options: ["512MB", "1024MB", "2048MB"], answer: "B" },
    { id: 7, part, set: 1, question: "인터넷 주소를 나타내는 것은?", options: ["URL", "USB", "UPS"], answer: "A" },
    { id: 8, part, set: 1, question: "운영체제(OS)가 아닌 것은?", options: ["Windows", "Android", "Excel"], answer: "C" },
    { id: 9, part, set: 1, question: "파일 확장자 .xlsx는 어떤 프로그램 파일인가?", options: ["한글", "엑셀", "파워포인트"], answer: "B" },
    { id: 10, part, set: 1, question: "한글 문서의 기본 저장 확장자는?", options: [".doc", ".hwp", ".txt"], answer: "B" },
  ];

  return examId === "computer" ? computerQs : [];
}

/** 시험/파트/셋에 맞는 문제 배열 반환 */
export function getQuestions(examId: string, part: string, set: string): Question[] {
  if (examId === "bible") {
    const p = Number(part);
    const section = Object.values(bibleQuestionBank[p] ?? {}).flat();
    if (set === "test") {
      if (p > 0) return shuffle(section).slice(0, 15);
      const testamentTest = (old: boolean) => {
        const pool = bibleQuestions.filter((q) => (q.part <= 7) === old);
        return [...shuffle(pool.filter((q) => !q.blankAnswers)).slice(0, 40),
          ...shuffle(pool.filter((q) => q.blankAnswers)).slice(0, 5)];
      };
      if (p === 0) return testamentTest(true);
      if (p === -1) return testamentTest(false);
      if (p === -2) return [...testamentTest(true), ...testamentTest(false)];
      return [];
    }
    return set === "all" ? shuffle(section) : bibleQuestionBank[p]?.[Number(set)] ?? [];
  }
  if (examId !== "english") {
    return generateSampleQuestions(examId, Number(part));
  }

  const p = parseInt(part, 10);
  const s = set === "all" ? "all" : set === "test" ? "test" : parseInt(set, 10);

  // 랜덤 테스트 모드
  if (s === "test") {
    return getRandomTestQuestions(p);
  }

  // 전체 랜덤 (기존)
  if (s === "all") {
    const targetPart = questionBank[p];
    return targetPart
      ? shuffle(Object.values(targetPart).flat())
      : [];
  }

  return questionBank[p]?.[s as number] ?? [];
}

/** 특정 파트 범위(Part1~4=LC, Part5~7=RC)의 전체 문제를 모아 반환 */
function collectQuestions(fromPart: number, toPart: number): Question[] {
  const allQuestions: Question[] = [];
  for (let p = fromPart; p <= toPart; p++) {
    const partData = questionBank[p];
    if (partData) {
      allQuestions.push(...Object.values(partData).flat());
    }
  }
  return allQuestions;
}

/**
 * 랜덤 테스트 문제 추출
 * - part 1~7: 해당 파트의 Set 1~3 전체에서 랜덤 15문제
 * - part 0: LC 전체(Part 1~4)에서 랜덤 100문제
 * - part -1: RC 전체(Part 5~7)에서 랜덤 100문제
 * - part -2: LC+RC 전체(Part 1~7)에서 랜덤 100문제
 */
function getRandomTestQuestions(part: number): Question[] {
  if (part === -2) {
    // LCRC 종합 테스트: LC + RC 전체에서 100문제
    const shuffled = shuffle(collectQuestions(1, 7));
    return shuffled.slice(0, Math.min(100, shuffled.length));
  }

  if (part === -1) {
    // RC 종합 테스트: Part 5~7 전체에서 100문제
    const shuffled = shuffle(collectQuestions(5, 7));
    return shuffled.slice(0, Math.min(100, shuffled.length));
  }

  if (part === 0) {
    // LC 종합 테스트: Part 1~4 전체에서 100문제
    const shuffled = shuffle(collectQuestions(1, 4));
    return shuffled.slice(0, Math.min(100, shuffled.length));
  }

  // 개별 파트 테스트: 해당 파트의 모든 Set에서 15문제
  const partData = questionBank[part];
  if (!partData) return [];
  const allInPart = Object.values(partData).flat();
  const shuffled = shuffle(allInPart);
  return shuffled.slice(0, Math.min(15, shuffled.length));
}

/**
 * 테스트 모드의 제한 시간 (초)
 * - 개별 파트: 10분 = 600초
 * - LC/RC 종합 테스트: 100분 = 6000초
 * - LCRC 종합 테스트: 120분 = 7200초
 */
export function getTestTimerSeconds(part: string, examId = "english"): number {
  if (examId === "bible") return part === "-2" ? 5400 : part === "0" || part === "-1" ? 2700 : 900;
  if (part === "-2") return 7200;
  if (part === "0" || part === "-1") return 6000;
  return 600;
}

/** Retry the actual questions from the previous submission, including randomized tests. */
export function getRetryQuestions(examId: string, part: string, set: string, ids: number[]): Question[] {
  const pool = examId === "bible" ? bibleQuestions : examId === "english" ? collectQuestions(1, 7) : getQuestions(examId, part, set);
  const byId = new Map(pool.map((question) => [question.id, question]));
  return ids.map((id) => byId.get(id)).filter((question): question is Question => !!question);
}
