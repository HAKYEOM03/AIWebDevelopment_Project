/**
 * 개발용 파일 저장소 (MOCK_STATS=true일 때 DB 대신 사용)와 예시 데이터.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const mockFile = () => process.env.MOCK_STATS_FILE || path.join(os.tmpdir(), "kbu-mock-stats.json");

/** 같은 시드면 항상 같은 값이 나오는 간단한 난수 — 개발 화면이 매번 같은 데모 데이터를 보여주도록. */
function seededRandom(seed) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 실제 문제 번호 범위(파트 → 세트별 [시작, 개수]) — 데모 데이터가 실제 문제 번호와 맞도록 */
const DEMO_SET_RANGES = {
  1: [[1, 10], [11, 10], [21, 10]],
  2: [[31, 30], [61, 30], [91, 30]],
  3: [[121, 30], [151, 30], [181, 30]],
  4: [[211, 30], [241, 30], [271, 30]],
  5: [[301, 40], [341, 40], [381, 40]],
  6: [[421, 12], [433, 12], [445, 12]],
  7: [[457, 48], [505, 48], [553, 48]],
};

function demoRows(year) {
  const random = seededRandom(20260917);
  const rows = [];
  const difficulty = new Map();
  let attemptNo = 0;

  for (let student = 1; student <= 60; student++) {
    const sid = crypto.createHash("sha256").update(`demo-${student}`).digest("hex").slice(0, 16);
    for (let part = 1; part <= 7; part++) {
      for (let set = 1; set <= 3; set++) {
        if (random() < 0.55) continue; // 모든 학우가 모든 세트를 푸는 건 아니다
        const [start, count] = DEMO_SET_RANGES[part][set - 1];
        const attempts = 1 + Math.floor(random() * 3);
        for (let a = 0; a < attempts; a++) {
          const asked = [];
          const wrong = [];
          for (let q = start; q < start + count; q++) {
            if (!difficulty.has(q)) difficulty.set(q, 0.05 + random() * 0.6);
            asked.push(q);
            if (random() < difficulty.get(q) * (1 - a * 0.25)) wrong.push(q);
          }
          const month = String(3 + Math.floor(random() * 6)).padStart(2, "0");
          const day = String(1 + Math.floor(random() * 28)).padStart(2, "0");
          attemptNo += 1;
          rows.push([
            `${year}-${month}-${day} 14:00:00`, "english", part, set, "SET", sid, `demo${attemptNo}`,
            asked.length, wrong.length, asked.join(","), wrong.join(","),
          ]);
        }
      }
    }
  }
  return rows;
}

/** 저장 파일을 읽는다. 처음이면 만들고, 설정에 따라 올해(thisYear) 예시 데이터를 채운다. */
export function loadMock(thisYear) {
  const file = mockFile();
  if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, "utf8"));

  const data = { years: {} };
  if (process.env.MOCK_STATS_DEMO !== "false") data.years[thisYear] = demoRows(thisYear);
  fs.writeFileSync(file, JSON.stringify(data));
  return data;
}

export function saveMock(data) {
  fs.writeFileSync(mockFile(), JSON.stringify(data));
}
