import { useEffect, useState } from "react";
import api from "../api/axios";
import "./Programs.css";

const categories = [
  { value: "", label: "전체" },
  { value: "교재교구", label: "교재/교구" },
  { value: "특별활동", label: "특별활동" },
  { value: "일상놀이", label: "일상 놀이" },
  { value: "견학", label: "견학" },
];

export default function Programs() {
  const [programs, setPrograms] = useState([]);
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = category ? `?category=${encodeURIComponent(category)}` : "";
    api
      .get(`/programs${params}`)
      .then((res) => setPrograms(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [category]);

  return (
    <div className="page">
      <div className="container">
        <h1 className="page-title">교육 프로그램</h1>

        <div className="tabs">
          {categories.map((cat) => (
            <button
              key={cat.value}
              className={`tab ${category === cat.value ? "active" : ""}`}
              onClick={() => setCategory(cat.value)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="loading">로딩 중...</div>
        ) : programs.length > 0 ? (
          <div className="grid grid-3">
            {programs.map((program) => (
              <div key={program.id} className="card program-card">
                {program.image_path ? (
                  <img
                    src={program.image_path}
                    alt={program.title}
                    className="card-image"
                  />
                ) : (
                  <div className="card-image-placeholder">
                    {program.category}
                  </div>
                )}
                <div className="card-body">
                  <span className="program-category">{program.category}</span>
                  <h3 className="program-title">{program.title}</h3>
                  {program.description && (
                    <p className="program-desc">{program.description}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="message">등록된 프로그램이 없습니다.</div>
        )}
      </div>
    </div>
  );
}
