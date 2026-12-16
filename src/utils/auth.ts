/**
 * 관리자 로그인 상태.
 * - 총괄관리자: 아이디/비밀번호를 서버(/api/admin-login)가 환경변수와 비교해서 확인한다.
 * - 시험별 관리자: 학교 계정으로 로그인했을 때, 총괄관리자가 등록해 둔 번호면 서버가 관리자로 인정한다.
 * 이 파일에는 정답이 없다. 브라우저에는 "어떤 관리 화면을 보여줄지"(역할·담당 시험)만 남기고,
 * 실제 데이터와 저장은 서버가 발급한 관리자 쿠키로 매번 다시 확인한다.
 */
import { requestApi } from "../api/space";

const STORAGE_KEY = "kbu_admin_auth";
const INFO_KEY = "kbu_admin_info";
const DEV_ADMIN_KEY = "kbu_dev_admin";

const ALL_EXAMS = ["english", "bible", "computer"];

export interface AdminInfo {
  /** super = 총괄관리자, exam = 시험별 관리자 */
  role: "super" | "exam";
  name: string;
  /** 담당 시험 id 목록 */
  exams: string[];
}

const SUPER_INFO: AdminInfo = { role: "super", name: "총괄관리자", exams: ALL_EXAMS };

// 로컬 개발 전용 테스트 관리자 (admintest / admintest) — 총괄관리자로 취급한다.
// .env.local에 VITE_DEV_TEST_ACCOUNTS=true가 있고 개발 서버일 때만 통하고, 배포 빌드에서는 코드가 제거된다.
const DEV_TEST = import.meta.env.DEV && import.meta.env.VITE_DEV_TEST_ACCOUNTS === "true";

/** 로그인 성공 후 관리자 화면을 열기 위한 표시를 남긴다. */
export function setAdminSession(info: AdminInfo): void {
  sessionStorage.setItem(STORAGE_KEY, "true");
  sessionStorage.setItem(INFO_KEY, JSON.stringify(info));
}

/** 총괄관리자 로그인 (환경변수 계정). 아니면 false — 로그인 화면은 이어서 학교 계정 로그인을 시도한다. */
export async function loginAdmin(id: string, pw: string): Promise<boolean> {
  const res = await requestApi("/api/admin-login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, password: pw }),
  });

  if (res) {
    // 서버가 응답했으면 서버 판단을 따른다. 실패하면 관리자가 아닌 것으로 보고 학생 로그인으로 넘어간다.
    if (!res.ok) return false;
    const body: { admin?: AdminInfo } | null = await res.json().catch(() => null);
    sessionStorage.removeItem(DEV_ADMIN_KEY);
    setAdminSession(body?.admin ?? SUPER_INFO);
    return true;
  }

  // API 서버가 없을 때만 화면 전용 테스트 관리자를 허용한다.
  if (DEV_TEST && id === "admintest" && pw === "admintest") {
    setAdminSession(SUPER_INFO);
    sessionStorage.setItem(DEV_ADMIN_KEY, "true");
    return true;
  }
  return false;
}

export function logoutAdmin(): void {
  sessionStorage.removeItem(STORAGE_KEY);
  sessionStorage.removeItem(INFO_KEY);
  sessionStorage.removeItem(DEV_ADMIN_KEY);
  // 서버가 발급한 관리자 쿠키도 같이 지운다. 서버가 없는 환경에서는 실패해도 상관없다.
  fetch("/api/logout", { method: "POST" }).catch(() => {});
}

export function isAdminAuthenticated(): boolean {
  return sessionStorage.getItem(STORAGE_KEY) === "true";
}

/** 지금 관리자의 역할과 담당 시험. 예전 방식으로 로그인해 정보가 없으면 총괄관리자로 본다. */
export function getAdminInfo(): AdminInfo | null {
  if (!isAdminAuthenticated()) return null;
  try {
    const stored = JSON.parse(sessionStorage.getItem(INFO_KEY) ?? "null");
    if (stored && (stored.role === "super" || stored.role === "exam") && Array.isArray(stored.exams)) return stored;
  } catch {
    // 아래 기본값
  }
  return SUPER_INFO;
}

export function isSuperAdmin(): boolean {
  return getAdminInfo()?.role === "super";
}

/** 이 관리자가 해당 시험을 다룰 수 있는지 (화면 표시용 — 실제 권한은 서버가 다시 확인한다) */
export function canManageExam(examId: string): boolean {
  return getAdminInfo()?.exams.includes(examId) ?? false;
}

/** 개발용 테스트 관리자로 로그인한 상태인지 (서버 쿠키가 없으므로 통계는 데모 데이터로 보여준다) */
export function isDevTestAdmin(): boolean {
  return DEV_TEST && sessionStorage.getItem(DEV_ADMIN_KEY) === "true";
}
