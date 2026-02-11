import { useEffect, useState } from "react";
import api from "../api/axios";
import "./Teachers.css";

export default function Teachers() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/teachers")
      .then((res) => setTeachers(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">로딩 중...</div>;

  return (
    <div className="page">
      <div className="container">
        <h1 className="page-title">교사진 소개</h1>
        <p className="page-subtitle">사랑과 정성으로 아이들을 돌봅니다</p>

        {teachers.length > 0 ? (
          <div className="grid grid-3">
            {teachers.map((teacher) => (
              <div key={teacher.id} className="teacher-card card">
                {teacher.photo_path ? (
                  <img
                    src={teacher.photo_path}
                    alt={teacher.name}
                    className="teacher-photo"
                  />
                ) : (
                  <div className="teacher-photo-placeholder">
                    {teacher.name[0]}
                  </div>
                )}
                <div className="card-body">
                  <h3 className="teacher-name">{teacher.name}</h3>
                  <span className="teacher-position">{teacher.position}</span>
                  {teacher.bio && <p className="teacher-bio">{teacher.bio}</p>}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="message">등록된 교사 정보가 없습니다.</div>
        )}
      </div>
    </div>
  );
}
