import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import "./Home.css";

export default function Home() {
  const [gallery, setGallery] = useState([]);
  const [center, setCenter] = useState(null);

  useEffect(() => {
    api
      .get("/center")
      .then((res) => setCenter(res.data))
      .catch(() => {});
    api
      .get("/gallery?size=4")
      .then((res) => setGallery(res.data))
      .catch(() => {});
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1>누리보듬 어린이집</h1>
          <p>아이들의 꿈이 자라는 곳</p>
          <Link to="/contact" className="btn btn-primary hero-btn">
            입학 상담 신청
          </Link>
        </div>
      </section>

      {/* About Preview */}
      <section className="section">
        <div className="container">
          <h2 className="page-title">어린이집 소개</h2>
          {center?.greeting && (
            <p className="home-greeting">{center.greeting}</p>
          )}
          <div style={{ textAlign: "center", marginTop: 20 }}>
            <Link to="/about" className="btn btn-primary">
              자세히 보기
            </Link>
          </div>
        </div>
      </section>

      {/* Recent Gallery */}
      {gallery.length > 0 && (
        <section className="section section-gray">
          <div className="container">
            <h2 className="page-title">최근 활동</h2>
            <div className="grid grid-4">
              {gallery.map((post) => (
                <Link to={`/gallery/${post.id}`} key={post.id} className="card">
                  {post.thumbnail ? (
                    <img
                      src={post.thumbnail}
                      alt={post.title}
                      className="card-image"
                    />
                  ) : (
                    <div className="card-image-placeholder">사진</div>
                  )}
                  <div className="card-body">
                    <h4>{post.title}</h4>
                    <small style={{ color: "#999" }}>{post.date}</small>
                  </div>
                </Link>
              ))}
            </div>
            <div style={{ textAlign: "center", marginTop: 30 }}>
              <Link to="/gallery" className="btn btn-primary">
                더 보기
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
