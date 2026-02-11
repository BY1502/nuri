import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import "./Gallery.css";

export default function Gallery() {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const pageSize = 12;

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get(`/gallery?page=${page}&size=${pageSize}`),
      api.get("/gallery/count"),
    ])
      .then(([postsRes, countRes]) => {
        setPosts(postsRes.data);
        setTotalCount(countRes.data.count);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page]);

  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div className="page">
      <div className="container">
        <h1 className="page-title">활동 갤러리</h1>

        {loading ? (
          <div className="loading">로딩 중...</div>
        ) : posts.length > 0 ? (
          <>
            <div className="gallery-grid">
              {posts.map((post) => (
                <Link
                  to={`/gallery/${post.id}`}
                  key={post.id}
                  className="gallery-item"
                >
                  {post.thumbnail ? (
                    <img src={post.thumbnail} alt={post.title} />
                  ) : (
                    <div className="gallery-placeholder">사진</div>
                  )}
                  <div className="gallery-overlay">
                    <h4>{post.title}</h4>
                    <span>{post.date}</span>
                  </div>
                </Link>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="pagination">
                <button
                  className="btn btn-secondary"
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                >
                  이전
                </button>
                <span className="pagination-info">
                  {page} / {totalPages}
                </span>
                <button
                  className="btn btn-secondary"
                  disabled={page >= totalPages}
                  onClick={() => setPage(page + 1)}
                >
                  다음
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="message">등록된 활동 사진이 없습니다.</div>
        )}
      </div>
    </div>
  );
}
