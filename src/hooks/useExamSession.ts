import { useState, useEffect } from "react";
import { Question, UserAnswer } from "../data/english/types";

export type ExamMode = "PRACTICE" | "EXAM" | "TEST";

/**
 * 문제를 푸는 동안의 상태 (현재 문항, 고른 답, 정답 확인, 타이머).
 * 문제 목록은 화면이 골라서 넘긴다.
 */
export function useExamSession(questions: Question[], mode: ExamMode, timerSeconds?: number) {
  const getInitialTime = () => {
    if (timerSeconds) return timerSeconds;
    if (mode === "EXAM") return 7200; // 120분
    return 0;
  };

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, UserAnswer>>({});
  const [showAnswer, setShowAnswer] = useState(false);
  const [timeLeft, setTimeLeft] = useState(getInitialTime);
  const [deadline] = useState(() => Date.now() + getInitialTime() * 1000);
  const timeUp = mode !== "PRACTICE" && timeLeft <= 0;

  useEffect(() => {
    if (mode === "PRACTICE") return;
    const tick = () => setTimeLeft(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    tick();
    const timer = setInterval(tick, 250);
    return () => clearInterval(timer);
  }, [mode, deadline]);

  const selectAnswer = (answer: UserAnswer) => {
    if (timeUp) return;
    if (mode === "PRACTICE" && showAnswer) return;
    setAnswers((prev) => ({ ...prev, [currentIndex]: answer }));
  };

  const moveTo = (index: number) => {
    setCurrentIndex(index);
    setShowAnswer(false);
  };

  const goToNext = () => {
    if (currentIndex < questions.length - 1) moveTo(currentIndex + 1);
  };

  const goToPrev = () => {
    if (currentIndex > 0) moveTo(currentIndex - 1);
  };

  return {
    currentIndex,
    answers,
    showAnswer,
    revealAnswer: () => setShowAnswer(true),
    timeLeft,
    timeUp,
    selectAnswer,
    goToNext,
    goToPrev,
    jumpToQuestion: moveTo,
  };
}
