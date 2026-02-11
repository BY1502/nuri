import { useEffect, useState } from "react";
import api from "../api/axios";

const mealTypes = ["조식", "중식", "간식"];

export default function ManageMealPlan() {
  const [activeTab, setActiveTab] = useState("image");
  const [images, setImages] = useState([]);
  const [items, setItems] = useState([]);
  const [itemForm, setItemForm] = useState({
    date: new Date().toISOString().split("T")[0],
    meal_type: "중식",
    menu_text: "",
  });

  const loadImages = () => api.get("/meals/images").then((r) => setImages(r.data));
  const loadItems = () => api.get("/meals/items").then((r) => setItems(r.data));

  useEffect(() => {
    loadImages();
    loadItems();
  }, []);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const weekLabel = prompt("주차 이름을 입력하세요 (예: 2026년 2월 2주차)");
    if (!weekLabel) return;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("week_label", weekLabel);
    try {
      await api.post("/meals/images", fd);
      loadImages();
    } catch {
      alert("업로드에 실패했습니다.");
    }
    e.target.value = "";
  };

  const handleDeleteImage = async (id) => {
    if (!confirm("이 식단표 이미지를 삭제하시겠습니까?")) return;
    await api.delete(`/meals/images/${id}`);
    loadImages();
  };

  const handleAddItem = async () => {
    if (!itemForm.menu_text.trim()) {
      alert("메뉴를 입력해주세요.");
      return;
    }
    try {
      await api.post("/meals/items", itemForm);
      setItemForm({ ...itemForm, menu_text: "" });
      loadItems();
    } catch {
      alert("저장에 실패했습니다.");
    }
  };

  const handleDeleteItem = async (id) => {
    if (!confirm("삭제하시겠습니까?")) return;
    await api.delete(`/meals/items/${id}`);
    loadItems();
  };

  return (
    <div>
      <h2 className="admin-title">식단 관리</h2>

      <div className="tabs" style={{ justifyContent: "flex-start" }}>
        <button
          className={`tab ${activeTab === "image" ? "active" : ""}`}
          onClick={() => setActiveTab("image")}
        >
          식단표 이미지
        </button>
        <button
          className={`tab ${activeTab === "db" ? "active" : ""}`}
          onClick={() => setActiveTab("db")}
        >
          상세 식단 입력
        </button>
      </div>

      {activeTab === "image" && (
        <div className="admin-card">
          <div style={{ marginBottom: 16 }}>
            <label className="btn btn-primary" style={{ cursor: "pointer" }}>
              식단표 이미지 업로드
              <input type="file" accept="image/*" onChange={handleImageUpload} hidden />
            </label>
          </div>
          {images.map((img) => (
            <div key={img.id} className="admin-card" style={{ display: "flex", gap: 16, alignItems: "center" }}>
              <img
                src={img.image_path}
                alt={img.week_label}
                style={{ width: 200, height: 140, objectFit: "cover", borderRadius: 8 }}
              />
              <div style={{ flex: 1 }}>
                <h4>{img.week_label}</h4>
                <small style={{ color: "#999" }}>{new Date(img.created_at).toLocaleDateString()}</small>
              </div>
              <button className="btn btn-danger btn-sm" onClick={() => handleDeleteImage(img.id)}>
                삭제
              </button>
            </div>
          ))}
          {images.length === 0 && <div className="message">등록된 식단표 이미지가 없습니다.</div>}
        </div>
      )}

      {activeTab === "db" && (
        <div>
          <div className="admin-card">
            <h3 style={{ marginBottom: 16 }}>식단 추가</h3>
            <div style={{ display: "flex", gap: 12, alignItems: "flex-end", flexWrap: "wrap" }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>날짜</label>
                <input
                  type="date"
                  value={itemForm.date}
                  onChange={(e) => setItemForm({ ...itemForm, date: e.target.value })}
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>구분</label>
                <select
                  value={itemForm.meal_type}
                  onChange={(e) => setItemForm({ ...itemForm, meal_type: e.target.value })}
                >
                  {mealTypes.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="form-group" style={{ marginBottom: 0, flex: 1, minWidth: 200 }}>
                <label>메뉴</label>
                <input
                  value={itemForm.menu_text}
                  onChange={(e) => setItemForm({ ...itemForm, menu_text: e.target.value })}
                  placeholder="예: 잡곡밥, 된장찌개, 김치"
                />
              </div>
              <button className="btn btn-primary" onClick={handleAddItem}>
                추가
              </button>
            </div>
          </div>

          <div className="admin-card">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>날짜</th>
                  <th>구분</th>
                  <th>메뉴</th>
                  <th>관리</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.date}</td>
                    <td>{item.meal_type}</td>
                    <td>{item.menu_text}</td>
                    <td>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDeleteItem(item.id)}>
                        삭제
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {items.length === 0 && <div className="message">등록된 식단 항목이 없습니다.</div>}
          </div>
        </div>
      )}
    </div>
  );
}
