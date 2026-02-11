import { useEffect, useState } from "react";
import api from "../api/axios";
import "../pages/About.css";

export default function ManageCenter() {
  const [center, setCenter] = useState({ greeting: "", philosophy: "", history: "" });
  const [photos, setPhotos] = useState([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const load = () => {
    api.get("/center").then((res) => {
      setCenter({
        greeting: res.data.greeting || "",
        philosophy: res.data.philosophy || "",
        history: res.data.history || "",
      });
      setPhotos(res.data.photos || []);
    });
  };

  useEffect(load, []);

  const handleSave = async () => {
    setSaving(true);
    setMessage("");
    try {
      await api.put("/center", center);
      setMessage("저장되었습니다.");
      setTimeout(() => setMessage(""), 3000);
    } catch {
      setMessage("저장 중 오류가 발생했습니다.");
    }
    setSaving(false);
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    formData.append("caption", "");
    formData.append("sort_order", photos.length);
    try {
      await api.post("/center/photos", formData);
      load();
    } catch {
      alert("사진 업로드에 실패했습니다.");
    }
    e.target.value = "";
  };

  const handleDeletePhoto = async (id) => {
    if (!confirm("이 사진을 삭제하시겠습니까?")) return;
    await api.delete(`/center/photos/${id}`);
    load();
  };

  return (
    <div>
      <h2 className="admin-title">어린이집 소개 관리</h2>
      <p style={{ color: "#666", marginBottom: 20 }}>
        실제 화면에 표시되는 모습을 보면서 편집하세요. 빈 칸은 기본 안내 텍스트가 표시됩니다.
      </p>

      {message && (
        <div
          style={{
            padding: 16,
            borderRadius: 8,
            background: message.includes("오류") ? "#fee" : "#e8f5e9",
            color: message.includes("오류") ? "#e74c3c" : "#27ae60",
            marginBottom: 20,
          }}
        >
          {message}
        </div>
      )}

      {/* 원장님 인사말 */}
      <section className="about-section">
        <div className="about-card greeting-card">
          <div className="about-icon">👋</div>
          <h2 className="about-heading">원장님 인사말</h2>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <textarea
              value={center.greeting}
              onChange={(e) => setCenter({ ...center, greeting: e.target.value })}
              rows={6}
              placeholder="원장님 인사말을 입력하세요..."
              style={{ textAlign: "center", fontSize: "1.05rem", lineHeight: 2 }}
            />
          </div>
        </div>
      </section>

      {/* 보육 철학 */}
      <section className="about-section">
        <div className="about-card philosophy-card">
          <div className="about-icon">🌱</div>
          <h2 className="about-heading">보육 철학</h2>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <textarea
              value={center.philosophy}
              onChange={(e) => setCenter({ ...center, philosophy: e.target.value })}
              rows={8}
              placeholder="보육 철학을 입력하세요...&#10;&#10;• 포인트 1&#10;• 포인트 2&#10;• 포인트 3"
              style={{ textAlign: "center", fontSize: "1.05rem", lineHeight: 2 }}
            />
          </div>
        </div>
      </section>

      {/* 연혁 */}
      <section className="about-section">
        <div className="about-card history-card">
          <div className="about-icon">📅</div>
          <h2 className="about-heading">연혁</h2>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <textarea
              value={center.history}
              onChange={(e) => setCenter({ ...center, history: e.target.value })}
              rows={6}
              placeholder="연혁을 입력하세요...&#10;&#10;2026년 3월 - 개원&#10;2026년 5월 - 첫 졸업생 배출"
              style={{ textAlign: "center", fontSize: "1.05rem", lineHeight: 2 }}
            />
          </div>
        </div>
      </section>

      {/* 저장 버튼 */}
      <div style={{ textAlign: "center", marginBottom: 40 }}>
        <button
          className="btn btn-primary"
          onClick={handleSave}
          disabled={saving}
          style={{ fontSize: "1.1rem", padding: "12px 40px" }}
        >
          {saving ? "저장 중..." : "💾 저장하기"}
        </button>
      </div>

      {/* 시설 사진 */}
      <div className="admin-card">
        <h3 style={{ marginBottom: 16, fontSize: "1.3rem" }}>📸 시설 사진 관리</h3>
        <p style={{ color: "#666", marginBottom: 16 }}>
          시설 전경 사진을 업로드하세요. 공개 페이지에서 갤러리 형태로 표시됩니다.
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
          {photos
            .sort((a, b) => a.sort_order - b.sort_order)
            .map((photo) => (
              <div key={photo.id} style={{ position: "relative" }}>
                <img
                  src={photo.image_path}
                  alt={photo.caption || ""}
                  style={{ width: "100%", height: 150, objectFit: "cover", borderRadius: 8 }}
                />
                <button
                  className="btn btn-danger btn-sm"
                  style={{ position: "absolute", top: 4, right: 4 }}
                  onClick={() => handleDeletePhoto(photo.id)}
                >
                  삭제
                </button>
              </div>
            ))}
        </div>
        <div style={{ marginTop: 16 }}>
          <label className="btn btn-primary btn-sm" style={{ cursor: "pointer" }}>
            📷 사진 추가
            <input type="file" accept="image/*" onChange={handlePhotoUpload} hidden />
          </label>
        </div>
      </div>
    </div>
  );
}
