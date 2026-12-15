/**
 * 시험별 관리자 관리 (/api/admins) — 총괄관리자 전용.
 * 등록한 사람은 학교 계정(교번/학번)으로 로그인하면 담당 시험의 관리자 화면이 열린다.
 */

export interface ExamAdmin {
  id: string;
  name: string;
  exams: string[];
}

export type AdminsResult = { ok: true; admins: ExamAdmin[] } | { ok: false; error: string; unavailable?: boolean };

const failure = (error: string, unavailable = false): AdminsResult => ({ ok: false, error, unavailable });

async function readError(res: Response, fallback: string): Promise<string> {
  const body = await res.json().catch(() => null);
  if (res.status === 401) return "관리자 로그인이 만료되었습니다. 다시 로그인해 주세요.";
  return body?.error ?? fallback;
}

export async function fetchExamAdmins(): Promise<AdminsResult> {
  try {
    const res = await fetch("/api/admins", { cache: "no-store" });
    if (res.status === 404 || res.status === 503 || !res.headers.get("content-type")?.includes("application/json"))
      return failure("서버(DB)가 연결된 배포 사이트에서만 관리자를 관리할 수 있습니다.", true);
    if (!res.ok) return failure(await readError(res, "관리자 목록을 불러오지 못했습니다."));
    const body = await res.json();
    return { ok: true, admins: body.admins ?? [] };
  } catch {
    return failure("서버(DB)가 연결된 배포 사이트에서만 관리자를 관리할 수 있습니다.", true);
  }
}

/** 추가 또는 수정. 성공하면 null, 실패하면 오류 문장. */
export async function saveExamAdmin(admin: ExamAdmin): Promise<string | null> {
  try {
    const res = await fetch("/api/admins", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(admin),
    });
    return res.ok ? null : await readError(res, "저장하지 못했습니다.");
  } catch {
    return "서버와 연결되지 않아 저장하지 못했습니다.";
  }
}

export async function removeExamAdmin(id: string): Promise<string | null> {
  try {
    const res = await fetch(`/api/admins?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    return res.ok ? null : await readError(res, "삭제하지 못했습니다.");
  } catch {
    return "서버와 연결되지 않아 삭제하지 못했습니다.";
  }
}
