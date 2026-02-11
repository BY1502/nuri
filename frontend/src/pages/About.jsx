import { useEffect, useState } from "react";
import api from "../api/axios";
import "./About.css";

export default function About() {
  const [center, setCenter] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/center")
      .then((res) => setCenter(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">로딩 중...</div>;

  return (
    <div className="page">
      <div className="container">
        <h1 className="page-title">어린이집 소개</h1>

        {/* 원장님 인사말 */}
        <section className="about-section">
          <div className="about-card greeting-card">
            <div className="about-icon">👋</div>
            <h2 className="about-heading">원장님 인사말</h2>
            <p className="about-text">
              {center?.greeting ||
                "안녕하세요. 누리보듬 어린이집에 오신 것을 환영합니다.\n우리 어린이집은 아이들의 건강한 성장과 행복한 미래를 위해 최선을 다하고 있습니다."}
            </p>
          </div>
        </section>

        {/* 보육 철학 */}
        <section className="about-section">
          <div className="about-card philosophy-card">
            <div className="about-icon">🌱</div>
            <h2 className="about-heading">보육 철학</h2>
            <p className="about-text">
              {center?.philosophy ||
                "아이들의 꿈이 자라는 곳\n\n• 개별 맞춤형 보육으로 아이의 특성을 존중합니다\n• 안전하고 건강한 환경을 제공합니다\n• 창의적이고 자율적인 놀이 중심 교육을 실천합니다\n• 학부모와의 긴밀한 소통을 통해 함께 키워갑니다"}
            </p>
          </div>
        </section>

        {/* 운영 안내 */}
        <section className="about-section">
          <div className="about-info-grid">
            <div className="info-card">
              <div className="info-icon">🏠</div>
              <h3>어린이집 정보</h3>
              <p>
                <strong>정원:</strong> 00명
                <br />
                <strong>연령:</strong> 만 0~5세
                <br />
                <strong>반 구성:</strong> 영아반, 유아반
              </p>
            </div>
            <div className="info-card">
              <div className="info-icon">🕐</div>
              <h3>운영 시간</h3>
              <p>
                <strong>평일:</strong> 07:30 ~ 19:30
                <br />
                <strong>토요일:</strong> 휴무
                <br />
                <strong>공휴일:</strong> 휴무
              </p>
            </div>
            <div className="info-card">
              <div className="info-icon">📍</div>
              <h3>찾아오시는 길</h3>
              <p>
                <strong>주소:</strong>
                <br />
                충남 아산시 배방읍 북수로 183 (북수리, 롯데캐슬아파트 내)
                <br />
                <strong>전화:</strong> 041-532-0061
              </p>
            </div>
          </div>
        </section>

        {/* 연혁 */}
        {center?.history && (
          <section className="about-section">
            <div className="about-card history-card">
              <div className="about-icon">📅</div>
              <h2 className="about-heading">연혁</h2>
              <p className="about-text">{center.history}</p>
            </div>
          </section>
        )}

        {/* 시설 전경 */}
        {center?.photos?.length > 0 && (
          <section className="about-section">
            <h2 className="about-heading-center">시설 전경</h2>
            <div className="about-photos grid grid-3">
              {center.photos
                .sort((a, b) => a.sort_order - b.sort_order)
                .map((photo) => (
                  <div key={photo.id} className="about-photo-card">
                    <img
                      src={photo.image_path}
                      alt={photo.caption || "시설 사진"}
                    />
                    {photo.caption && (
                      <p className="photo-caption">{photo.caption}</p>
                    )}
                  </div>
                ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
