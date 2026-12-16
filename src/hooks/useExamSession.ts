import { useState, useEffect } from "react";
import { Question } from "../data/english/types";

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
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [showAnswer, setShowAnswer] = useState(false);
  const [timeUp, setTimeUp] = useState(false);
  const [timeLeft, setTimeLeft] = useState(getInitialTime);

  useEffect(() => {
    if (mode === "PRACTICE" || timeLeft <= 0) {
      if (timeLeft <= 0 && (mode === "EXAM" || mode === "TEST") && getInitialTime() > 0) {
        setTimeUp(true);
      }
      return;
    }
    const timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, timeLeft]);

  const selectAnswer = (answer: string) => {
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
