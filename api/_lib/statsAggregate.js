/**
 * 저장된 풀이 기록(행)을 파트·세트·문제별 통계로 계산한다. DB나 파일을 직접 읽지 않는다.
 */

export const COL = { time: 0, exam: 1, part: 2, set: 3, mode: 4, sid: 5, attempt: 6, asked: 7, wrong: 8, askedList: 9, wrongList: 10 };

/* ---------------- 집계 ---------------- */

const ratio = (part, whole) => (whole === 0 ? 0 : part / whole);

function parseList(value) {
  return String(value ?? "")
    .split(",")
    .map((item) => Number(item.trim()))
    .filter((n) => Number.isInteger(n) && n > 0);
}

/** 저장된 한 줄을 계산하기 편한 모양으로 바꾼다. 형식이 이상한 줄은 건너뛴다(null). */
function parseRow(row) {
  const part = Number(row[COL.part]);
  const set = Number(row[COL.set]);
  if (!Number.isInteger(part) || !Number.isInteger(set)) return null;

  const asked = parseList(row[COL.askedList]);
  if (asked.length === 0) return null;
  const askedSet = new Set(asked);
  return {
    exam: row[COL.exam],
    part,
    set,
    mode: row[COL.mode],
    sid: String(row[COL.sid] ?? ""),
    attempt: String(row[COL.attempt] ?? ""),
    asked,
    wrong: new Set(parseList(row[COL.wrongList]).filter((qid) => askedSet.has(qid))),
  };
}

/**
 * [관리자용] 모든 학우의 기록을 파트·세트별, 문제별로 종합한다.
 *
 * 파트·세트 단위
 *   students     그 세트를 "세트 연습"으로 푼 학우 수
 *   avgAttempts  학우 1명당 그 세트를 푼 평균 횟수
 *   rate         그 세트 문항들의 오답률 (랜덤 테스트로 푼 문항도 포함)
 * 문제 단위
 *   students / wrongStudents / studentRate   푼 학우 수 / 한 번이라도 틀린 학우 수 / 그 비율
 *   answers / wrong / rate                   푼 횟수 / 틀린 횟수 / 횟수 기준 오답률
 */
export function aggregate(rows, examId = "english") {
  const everyone = new Set();
  const attempts = new Set();
  const sets = new Map();
  const questions = new Map();
  let totalAnswers = 0;
  let totalWrong = 0;

  for (const raw of rows) {
    const row = parseRow(raw);
    if (!row || row.exam !== examId) continue;

    everyone.add(row.sid);
    attempts.add(row.attempt);
    totalAnswers += row.asked.length;
    totalWrong += row.wrong.size;

    const setKey = `${row.part}-${row.set}`;
    const setStat = sets.get(setKey) ?? { part: row.part, set: row.set, students: new Set(), attempts: 0, answers: 0, wrong: 0 };
    setStat.answers += row.asked.length;
    setStat.wrong += row.wrong.size;
    if (row.mode === "SET") {
      setStat.students.add(row.sid);
      setStat.attempts += 1;
    }
    sets.set(setKey, setStat);

    for (const qid of row.asked) {
      const key = `${row.part}-${row.set}-${qid}`;
      const q = questions.get(key) ?? { part: row.part, set: row.set, qid, students: new Set(), wrongStudents: new Set(), answers: 0, wrong: 0 };
      q.students.add(row.sid);
      q.answers += 1;
      if (row.wrong.has(qid)) {
        q.wrong += 1;
        q.wrongStudents.add(row.sid);
      }
      questions.set(key, q);
    }
  }

  return {
    participants: everyone.size,
    totalAttempts: attempts.size,
    totalAnswers,
    totalWrong,
    totalRate: ratio(totalWrong, totalAnswers),
    bySet: [...sets.values()]
      .map((s) => ({
        part: s.part, set: s.set,
        students: s.students.size,
        attempts: s.attempts,
        avgAttempts: ratio(s.attempts, s.students.size),
        answers: s.answers, wrong: s.wrong, rate: ratio(s.wrong, s.answers),
      }))
      .sort((a, b) => a.part - b.part || a.set - b.set),
    questions: [...questions.values()]
      .map((q) => ({
        part: q.part, set: q.set, qid: q.qid,
        students: q.students.size,
        wrongStudents: q.wrongStudents.size,
        studentRate: ratio(q.wrongStudents.size, q.students.size),
        answers: q.answers, wrong: q.wrong, rate: ratio(q.wrong, q.answers),
      }))
      .sort((a, b) => a.part - b.part || a.set - b.set || a.qid - b.qid),
  };
}

/**
 * [학생용] 한 학우(학우ID = sid)의 기록만 골라서 개인 통계를 만든다.
 * 다른 학우의 기록은 이 계산에 들어가지 않고, 결과에도 나가지 않는다.
 */
export function aggregateForStudent(rows, sid, examId = "english") {
  const attempts = new Set();
  const sets = new Map();
  const questions = new Map();
  let totalAnswers = 0;
  let totalWrong = 0;

  for (const raw of rows) {
    const row = parseRow(raw);
    if (!row || row.exam !== examId || row.sid !== sid) continue;

    attempts.add(row.attempt);
    totalAnswers += row.asked.length;
    totalWrong += row.wrong.size;

    const setKey = `${row.part}-${row.set}`;
    const setStat = sets.get(setKey) ?? { part: row.part, set: row.set, attempts: 0, answers: 0, wrong: 0 };
    setStat.answers += row.asked.length;
    setStat.wrong += row.wrong.size;
    if (row.mode === "SET") setStat.attempts += 1;
    sets.set(setKey, setStat);

    for (const qid of row.asked) {
      const key = `${row.part}-${row.set}-${qid}`;
      const q = questions.get(key) ?? { part: row.part, set: row.set, qid, answers: 0, wrong: 0 };
      q.answers += 1;
      if (row.wrong.has(qid)) q.wrong += 1;
      questions.set(key, q);
    }
  }

  return {
    totalAttempts: attempts.size,
    totalAnswers,
    totalWrong,
    totalRate: ratio(totalWrong, totalAnswers),
    bySet: [...sets.values()]
      .map((s) => ({ ...s, rate: ratio(s.wrong, s.answers) }))
      .sort((a, b) => a.part - b.part || a.set - b.set),
    questions: [...questions.values()]
      .map((q) => ({ ...q, rate: ratio(q.wrong, q.answers) }))
      .sort((a, b) => a.part - b.part || a.set - b.set || a.qid - b.qid),
  };
}
