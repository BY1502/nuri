import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/axios";
import "./GalleryDetail.css";

export default function GalleryDetail() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [currentImage, setCurrentImage] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/gallery/${id}`)
      .then((res) => setPost(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="loading">로딩 중...</div>;
  if (!post) return <div className="message">게시글을 찾을 수 없습니다.</div>;

  const images = post.images?.sort((a, b) => a.sort_order - b.sort_order) || [];

  return (
    <div className="page">
      <div className="container">
        <Link to="/gallery" className="back-link">
          &larr; 갤러리로 돌아가기
        </Link>

        <h1 className="detail-title">{post.title}</h1>
        <p className="detail-date">{post.date}</p>

        {images.length > 0 && (
          <div className="detail-slider">
            <div className="slider-main">
              <img src={images[currentImage].image_path} alt={post.title} />
              {images.length > 1 && (
                <>
                  <button
                    className="slider-btn slider-prev"
                    onClick={() =>
                      setCurrentImage(
                        currentImage > 0 ? currentImage - 1 : images.length - 1
                      )
                    }
                  >
                    ‹
                  </button>
                  <button
                    className="slider-btn slider-next"
                    onClick={() =>
                      setCurrentImage(
                        currentImage < images.length - 1 ? currentImage + 1 : 0
                      )
                    }
                  >
                    ›
                  </button>
                </>
              )}
            </div>
            <div className="slider-counter">
              {currentImage + 1} / {images.length}
            </div>
            {images.length > 1 && (
              <div className="slider-thumbs">
                {images.map((img, i) => (
                  <img
                    key={img.id}
                    src={img.image_path}
                    alt=""
                    className={`slider-thumb ${i === currentImage ? "active" : ""}`}
                    onClick={() => setCurrentImage(i)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {post.content && <p className="detail-content">{post.content}</p>}
      </div>
    </div>
  );
}
