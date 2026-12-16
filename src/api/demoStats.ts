/**
 * 서버 없이 화면을 확인하기 위한 개발용 예시 데이터.
 * import.meta.env.DEV 분기에서만 호출되므로 배포 빌드에는 포함되지 않는다.
 */
import { questionBank } from "../data/english";
import type { StatsData, SetStat, QuestionStat, MyStatsData, MySetStat, MyQuestionStat } from "./stats";

/** 같은 시드면 항상 같은 값이 나오는 난수 */
function seededRandom(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 개발용 테스트 관리자(서버 쿠키 없음)가 화면을 확인할 수 있도록 만든 데모 데이터. 배포 빌드에서는 제거된다. */
export function demoStats(year: string): StatsData {
  const random = seededRandom(20260917);
  const questions: QuestionStat[] = [];
  const bySet: SetStat[] = [];
  let totalAttempts = 0;

  for (const [partKey, sets] of Object.entries(questionBank)) {
    for (const [setKey, list] of Object.entries(sets)) {
      const students = 12 + Math.floor(random() * 40);
      const avgAttempts = 1 + random() * 1.6;
      const attempts = Math.round(students * avgAttempts);
      totalAttempts += attempts;

      let answers = 0;
      let wrong = 0;
      for (const q of list) {
        const wrongStudents = Math.round(students * (0.05 + random() * 0.65));
        const qAnswers = Math.round(students * avgAttempts);
        const qWrong = Math.min(qAnswers, Math.round(wrongStudents * (1 + random() * 0.6)));
        answers += qAnswers;
        wrong += qWrong;
        questions.push({
          part: Number(partKey), set: Number(setKey), qid: q.id,
          students, wrongStudents, studentRate: wrongStudents / students,
          answers: qAnswers, wrong: qWrong, rate: qWrong / qAnswers,
        });
      }
      bySet.push({ part: Number(partKey), set: Number(setKey), students, attempts, avgAttempts: attempts / students, answers, wrong, rate: wrong / answers });
    }
  }

  const totalAnswers = bySet.reduce((sum, s) => sum + s.answers, 0);
  const totalWrong = bySet.reduce((sum, s) => sum + s.wrong, 0);
  return {
    mock: true, year, years: [year], participants: 60, totalAttempts,
    totalAnswers, totalWrong, totalRate: totalWrong / totalAnswers, bySet, questions,
  };
}

/** 데모 데이터를 끈 개발 화면용 빈 통계 */
export function emptyDemoStats(year: string): StatsData {
  return { mock: true, year, years: [year], participants: 0, totalAttempts: 0, totalAnswers: 0, totalWrong: 0, totalRate: 0, bySet: [], questions: [] };
}

/** 개발용 테스트 학생(test123)이 화면을 확인할 수 있도록 만든 데모 데이터 (Part 1·2의 일부 세트만 푼 상태). 배포 빌드에서는 제거된다. */
export function demoMyStats(year: string): MyStatsData {
  const random = seededRandom(1234);
  const questions: MyQuestionStat[] = [];
  const bySet: MySetStat[] = [];
  let totalAttempts = 0;

  for (const [part, set] of [[1, 1], [1, 2], [2, 1], [3, 2], [5, 1]]) {
    const list = questionBank[part]?.[set] ?? [];
    const attempts = 1 + Math.floor(random() * 3);
    totalAttempts += attempts;
    let answers = 0;
    let wrong = 0;
    for (const q of list) {
      const difficulty = random();
      const qWrong = difficulty > 0.7 ? attempts : difficulty > 0.45 ? Math.max(1, attempts - 1) : difficulty > 0.3 ? 1 : 0;
      answers += attempts;
      wrong += qWrong;
      questions.push({ part, set, qid: q.id, answers: attempts, wrong: qWrong, rate: qWrong / attempts });
    }
    bySet.push({ part, set, attempts, answers, wrong, rate: answers ? wrong / answers : 0 });
  }

  const totalAnswers = bySet.reduce((sum, s) => sum + s.answers, 0);
  const totalWrong = bySet.reduce((sum, s) => sum + s.wrong, 0);
  return {
    mock: true, year, years: [year], totalAttempts, totalAnswers, totalWrong,
    totalRate: totalAnswers ? totalWrong / totalAnswers : 0, bySet, questions,
  };
}

export function emptyDemoMyStats(year: string): MyStatsData {
  return { mock: true, year, years: [year], totalAttempts: 0, totalAnswers: 0, totalWrong: 0, totalRate: 0, bySet: [], questions: [] };
}
