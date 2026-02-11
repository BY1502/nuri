import { useEffect, useState } from "react";
import api from "../api/axios";
import "./MealPlan.css";

export default function MealPlan() {
  const [images, setImages] = useState([]);
  const [items, setItems] = useState([]);
  const [activeTab, setActiveTab] = useState("image");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("/meals/images"), api.get("/meals/items")])
      .then(([imgRes, itemRes]) => {
        setImages(imgRes.data);
        setItems(itemRes.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">로딩 중...</div>;

  // Group items by date
  const groupedItems = items.reduce((acc, item) => {
    if (!acc[item.date]) acc[item.date] = [];
    acc[item.date].push(item);
    return acc;
  }, {});

  return (
    <div className="page">
      <div className="container">
        <h1 className="page-title">식단표</h1>

        <div className="tabs">
          <button
            className={`tab ${activeTab === "image" ? "active" : ""}`}
            onClick={() => setActiveTab("image")}
          >
            주간 식단표
          </button>
          <button
            className={`tab ${activeTab === "detail" ? "active" : ""}`}
            onClick={() => setActiveTab("detail")}
          >
            상세 식단
          </button>
        </div>

        {activeTab === "image" && (
          <div>
            {images.length > 0 ? (
              <div className="meal-images">
                {images.map((img) => (
                  <div key={img.id} className="meal-image-card">
                    <h3>{img.week_label}</h3>
                    <img src={img.image_path} alt={img.week_label} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="message">등록된 식단표 이미지가 없습니다.</div>
            )}
          </div>
        )}

        {activeTab === "detail" && (
          <div>
            {Object.keys(groupedItems).length > 0 ? (
              <div className="meal-table-wrapper">
                <table className="meal-table">
                  <thead>
                    <tr>
                      <th>날짜</th>
                      <th>구분</th>
                      <th>메뉴</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(groupedItems)
                      .sort(([a], [b]) => b.localeCompare(a))
                      .map(([date, meals]) =>
                        meals.map((meal, i) => (
                          <tr key={meal.id}>
                            {i === 0 && (
                              <td rowSpan={meals.length} className="meal-date">
                                {date}
                              </td>
                            )}
                            <td className="meal-type">{meal.meal_type}</td>
                            <td>{meal.menu_text}</td>
                          </tr>
                        ))
                      )}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="message">등록된 상세 식단 정보가 없습니다.</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
