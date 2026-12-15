/**
 * 공지사항 (/api/notices). 서버(DB)가 있으면 모든 사람에게 같은 공지가 보이고,
 * 없으면(서버 없이 npm run dev 등) fetchServerNotices가 null을 돌려주어 화면은 브라우저 저장 방식으로 동작한다.
 */
import type { ExamNotice } from "../context/ExamDataContext";

export async function fetchServerNotices(): Promise<ExamNotice[] | null> {
  try {
    const res = await fetch("/api/notices", { cache: "no-store" });
    if (!res.ok || !res.headers.get("content-type")?.includes("application/json")) return null;
    const body = await res.json();
    return body?.ok && Array.isArray(body.notices) ? body.notices : null;
  } catch {
    return null;
  }
}

async function errorOf(res: Response, fallback: string): Promise<string> {
  if (res.status === 401) return "관리자 로그인이 만료되었습니다. 다시 로그인해 주세요.";
  const body = await res.json().catch(() => null);
  return body?.error ?? fallback;
}

/** 공지 등록. 성공하면 null, 실패하면 오류 문장. */
export async function postServerNotice(notice: Omit<ExamNotice, "id" | "date">): Promise<string | null> {
  try {
    const res = await fetch("/api/notices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(notice),
    });
    return res.ok ? null : await errorOf(res, "공지를 등록하지 못했습니다.");
  } catch {
    return "서버와 연결되지 않아 공지를 등록하지 못했습니다.";
  }
}

export async function deleteServerNotice(id: number): Promise<string | null> {
  try {
    const res = await fetch(`/api/notices?id=${id}`, { method: "DELETE" });
    return res.ok ? null : await errorOf(res, "공지를 삭제하지 못했습니다.");
  } catch {
    return "서버와 연결되지 않아 공지를 삭제하지 못했습니다.";
  }
}
