import { useEffect, useState } from "react";
import api from "../api/axios";

export default function ManageGallery() {
  const [posts, setPosts] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ title: "", content: "", date: "" });
  const [files, setFiles] = useState([]);
  const [detailPost, setDetailPost] = useState(null);

  const load = () => {
    api.get("/gallery?size=100").then((res) => setPosts(res.data));
  };

  useEffect(load, []);

  const openCreate = () => {
    setForm({ title: "", content: "", date: new Date().toISOString().split("T")[0] });
    setFiles([]);
    setModal({ mode: "create" });
  };

  const openEdit = (post) => {
    setForm({ title: post.title, content: post.content || "", date: post.date });
    setFiles([]);
    setModal({ mode: "edit", data: post });
  };

  const handleSubmit = async () => {
    if (!form.title || !form.date) {
      alert("제목과 날짜를 입력해주세요.");
      return;
    }
    const fd = new FormData();
    fd.append("title", form.title);
    fd.append("content", form.content);
    fd.append("date", form.date);

    if (modal.mode === "create") {
      if (files.length === 0) {
        alert("사진을 1장 이상 선택해주세요.");
        return;
      }
      for (const file of files) {
        fd.append("images", file);
      }
    } else {
      // 수정 모드: 새 사진이 있으면 추가
      for (const file of files) {
        fd.append("new_images", file);
      }
    }

    try {
      if (modal.mode === "create") {
        await api.post("/gallery", fd);
      } else {
        await api.put(`/gallery/${modal.data.id}`, fd);
      }
      setModal(null);
      load();
      // 상세보기 모드였다면 새로고침
      if (detailPost) {
        viewDetail(modal.data.id);
      }
    } catch {
      alert("저장에 실패했습니다.");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("이 게시글을 삭제하시겠습니까? 모든 사진도 삭제됩니다.")) return;
    await api.delete(`/gallery/${id}`);
    load();
    setDetailPost(null);
  };

  const viewDetail = async (id) => {
    const res = await api.get(`/gallery/${id}`);
    setDetailPost(res.data);
  };

  const handleDeleteImage = async (postId, imageId) => {
    if (!confirm("이 사진을 삭제하시겠습니까?")) return;
    await api.delete(`/gallery/${postId}/images/${imageId}`);
    viewDetail(postId);
  };

  const handleAddImages = async (postId, newFiles) => {
    if (newFiles.length === 0) return;
    const fd = new FormData();
    fd.append("title", detailPost.title);
    for (const file of newFiles) {
      fd.append("new_images", file);
    }
    await api.put(`/gallery/${postId}`, fd);
    viewDetail(postId);
  };

  return (
    <div>
      <div className="admin-header">
        <h2 className="admin-title">갤러리 관리</h2>
        <button className="btn btn-primary" onClick={openCreate}>
          새 게시글
        </button>
      </div>

      <div className="admin-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>썸네일</th>
              <th>제목</th>
              <th>날짜</th>
              <th>관리</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((p) => (
              <tr key={p.id}>
                <td>
                  {p.thumbnail ? (
                    <img src={p.thumbnail} alt="" />
                  ) : (
                    <div style={{ width: 60, height: 60, background: "#eee", borderRadius: 6 }} />
                  )}
                </td>
                <td>
                  <button
                    style={{ background: "none", border: "none", color: "#9DC209", cursor: "pointer", fontFamily: "inherit" }}
                    onClick={() => viewDetail(p.id)}
                  >
                    {p.title}
                  </button>
                </td>
                <td>{p.date}</td>
                <td>
                  <div className="admin-actions">
                    <button className="btn btn-primary btn-sm" onClick={() => openEdit(p)}>
                      수정
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}>
                      삭제
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {posts.length === 0 && <div className="message">등록된 게시글이 없습니다.</div>}
      </div>

      {/* Detail modal */}
      {detailPost && (
        <div className="admin-modal-overlay" onClick={() => setDetailPost(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <h3>{detailPost.title}</h3>
            <p style={{ color: "#999", marginBottom: 16 }}>{detailPost.date}</p>
            {detailPost.content && <p style={{ marginBottom: 16 }}>{detailPost.content}</p>}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))", gap: 8 }}>
              {detailPost.images?.map((img) => (
                <div key={img.id} style={{ position: "relative" }}>
                  <img
                    src={img.image_path}
                    alt=""
                    style={{ width: "100%", height: 100, objectFit: "cover", borderRadius: 6 }}
                  />
                  <button
                    className="btn btn-danger btn-sm"
                    style={{ position: "absolute", top: 2, right: 2, padding: "2px 6px", fontSize: "0.7rem" }}
                    onClick={() => handleDeleteImage(detailPost.id, img.id)}
                  >
                    X
                  </button>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 16 }}>
              <label className="btn btn-primary btn-sm" style={{ cursor: "pointer" }}>
                사진 추가
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  hidden
                  onChange={(e) => handleAddImages(detailPost.id, Array.from(e.target.files))}
                />
              </label>
            </div>
            <div className="admin-modal-actions">
              <button className="btn btn-primary" onClick={() => { openEdit(detailPost); setDetailPost(null); }}>
                게시글 수정
              </button>
              <button className="btn btn-danger" onClick={() => handleDelete(detailPost.id)}>
                게시글 삭제
              </button>
              <button className="btn btn-secondary" onClick={() => setDetailPost(null)}>
                닫기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create/Edit modal */}
      {modal && (
        <div className="admin-modal-overlay" onClick={() => setModal(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <h3>{modal.mode === "create" ? "새 게시글" : "게시글 수정"}</h3>
            <div className="form-group">
              <label>제목 *</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>날짜 *</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>내용</label>
              <textarea
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                rows={3}
              />
            </div>
            <div className="form-group">
              <label>사진 {modal.mode === "create" ? "*" : "(추가할 사진만 선택)"}</label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => setFiles(Array.from(e.target.files))}
              />
              {files.length > 0 && <small>{files.length}장 선택됨</small>}
              {modal.mode === "edit" && files.length === 0 && (
                <small style={{ color: "#999" }}>새 사진을 추가하려면 파일을 선택하세요. 기존 사진은 유지됩니다.</small>
              )}
            </div>
            <div className="admin-modal-actions">
              <button className="btn btn-secondary" onClick={() => setModal(null)}>
                취소
              </button>
              <button className="btn btn-primary" onClick={handleSubmit}>
                {modal.mode === "create" ? "게시" : "수정"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
