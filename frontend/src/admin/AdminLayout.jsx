import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import "./AdminLayout.css";

const adminLinks = [
  { to: "/admin", label: "대시보드", end: true },
  { to: "/admin/center", label: "어린이집 소개" },
  { to: "/admin/teachers", label: "교사진 관리" },
  { to: "/admin/programs", label: "프로그램 관리" },
  { to: "/admin/gallery", label: "갤러리 관리" },
  { to: "/admin/meals", label: "식단 관리" },
  { to: "/admin/inquiries", label: "상담 문의" },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <h3>누리보듬 관리</h3>
          <span className="admin-user">{user?.username}</span>
        </div>
        <nav className="admin-nav">
          {adminLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `admin-nav-link ${isActive ? "active" : ""}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="admin-sidebar-footer">
          <a href="/" className="admin-nav-link" target="_blank" rel="noreferrer">
            홈페이지 보기
          </a>
          <button className="admin-logout" onClick={logout}>
            로그아웃
          </button>
        </div>
      </aside>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
