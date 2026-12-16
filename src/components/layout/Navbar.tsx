import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { isAdminAuthenticated, logoutAdmin } from "../../utils/auth";
import { logoutStudent } from "../../api/space";
import { useStudentAuth } from "../../context/StudentAuthContext";

const ADMIN_LINKS = [
  { to: "/stats", label: "연습문제 현황" },
  { to: "/manage", label: "관리" },
];

/** 학생 메뉴 — '나의 현황'은 로그인한 뒤에만 보인다 */
const studentLinks = (loggedIn: boolean) => [
  { to: "/intro", label: "소개" },
  { to: "/quiz", label: "문제" },
  ...(loggedIn ? [{ to: "/my-stats", label: "나의 현황" }] : []),
];

const DESKTOP_LINK = "text-gray-700 hover:text-blue-700 font-medium transition-colors";
const DESKTOP_LOGOUT = "bg-gray-100 text-gray-700 px-5 py-2 rounded-full text-sm font-medium hover:bg-gray-200 transition-colors";
const MOBILE_LINK = "text-gray-700 font-medium py-2";
const MOBILE_BUTTON = "text-left text-gray-700 font-medium py-2";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const isAdmin = isAdminAuthenticated();

  // 페이지를 이동해도 다시 물어보지 않고 앱 전체에서 기억하는 로그인 상태.
  const { studentNum, refresh } = useStudentAuth();

  const links = isAdmin ? ADMIN_LINKS : studentLinks(!!studentNum);
  const closeMenu = () => setMenuOpen(false);

  const handleAdminLogout = () => {
    logoutAdmin();
    navigate("/");
  };

  const handleStudentLogout = async () => {
    await logoutStudent();
    await refresh();
    navigate("/login");
  };

  const logout = isAdmin ? handleAdminLogout : handleStudentLogout;

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* 로고 */}
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-800 rounded-full flex items-center justify-center text-white font-bold text-sm">
            KBU
          </div>
          <div className="leading-tight">
            <div className="text-xs text-gray-500">한국성서대학교</div>
            <div className="text-sm font-bold text-blue-800">졸업 시험 연습</div>
          </div>
        </Link>

        {/* 데스크탑 메뉴 */}
        <div className="hidden md:flex items-center gap-8">
          {links.map((link) => (
            <Link key={link.to} to={link.to} className={DESKTOP_LINK}>
              {link.label}
            </Link>
          ))}
          {isAdmin ? (
            <button onClick={logout} className={DESKTOP_LOGOUT}>
              로그아웃
            </button>
          ) : studentNum ? (
            <div className="flex items-center gap-3">
              <Link
                to="/my-grades"
                className="text-sm text-gray-600 hover:text-blue-700 transition-colors"
                title="졸업 시험 결과 보기"
              >
                <span className="font-bold text-blue-700">{studentNum}</span>님
              </Link>
              <button onClick={logout} className={DESKTOP_LOGOUT}>
                로그아웃
              </button>
            </div>
          ) : (
            <button
              onClick={() => navigate("/login")}
              className="bg-blue-700 text-white px-5 py-2 rounded-full text-sm font-medium hover:bg-blue-800 transition-colors"
            >
              로그인
            </button>
          )}
        </div>

        {/* 모바일 햄버거 */}
        <button
          className="md:hidden text-gray-700"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d={menuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"}
            />
          </svg>
        </button>
      </div>

      {/* 모바일 메뉴 */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t px-4 py-3 flex flex-col gap-3">
          {links.map((link) => (
            <Link key={link.to} to={link.to} className={MOBILE_LINK} onClick={closeMenu}>
              {link.label}
            </Link>
          ))}
          {!isAdmin && studentNum && (
            <Link to="/my-grades" className={MOBILE_LINK} onClick={closeMenu}>
              <span className="font-bold text-blue-700">{studentNum}</span>님의 졸업 시험 결과
            </Link>
          )}
          {isAdmin || studentNum ? (
            <button
              className={MOBILE_BUTTON}
              onClick={() => {
                closeMenu();
                logout();
              }}
            >
              로그아웃
            </button>
          ) : (
            <Link to="/login" className={MOBILE_LINK} onClick={closeMenu}>로그인</Link>
          )}
        </div>
      )}
    </nav>
  );
}
