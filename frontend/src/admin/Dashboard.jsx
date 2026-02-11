import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

export default function Dashboard() {
  const [unreadCount, setUnreadCount] = useState(0);
  const [galleryCount, setGalleryCount] = useState(0);

  useEffect(() => {
    api.get("/inquiries/unread-count").then((r) => setUnreadCount(r.data.count)).catch(() => {});
    api.get("/gallery/count").then((r) => setGalleryCount(r.data.count)).catch(() => {});
  }, []);

  return (
    <div>
      <h2 className="admin-title">대시보드</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 20 }}>
        <Link to="/admin/inquiries" className="admin-card" style={{ textAlign: "center" }}>
          <div style={{ fontSize: "2.5rem", fontWeight: 700, color: unreadCount > 0 ? "#e74c3c" : "#B8D954" }}>
            {unreadCount}
          </div>
          <div style={{ color: "#666", marginTop: 4 }}>새 상담 문의</div>
        </Link>
        <Link to="/admin/gallery" className="admin-card" style={{ textAlign: "center" }}>
          <div style={{ fontSize: "2.5rem", fontWeight: 700, color: "#B8D954" }}>
            {galleryCount}
          </div>
          <div style={{ color: "#666", marginTop: 4 }}>갤러리 게시글</div>
        </Link>
      </div>

      <div className="admin-card" style={{ marginTop: 30 }}>
        <h3 style={{ marginBottom: 16 }}>빠른 바로가기</h3>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          <Link to="/admin/center" className="btn btn-primary btn-sm">어린이집 소개 편집</Link>
          <Link to="/admin/teachers" className="btn btn-primary btn-sm">교사진 관리</Link>
          <Link to="/admin/programs" className="btn btn-primary btn-sm">프로그램 관리</Link>
          <Link to="/admin/gallery" className="btn btn-primary btn-sm">갤러리 관리</Link>
          <Link to="/admin/meals" className="btn btn-primary btn-sm">식단 관리</Link>
        </div>
      </div>
    </div>
  );
}
