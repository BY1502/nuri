import { useEffect, useState } from "react";
import api from "../api/axios";

const categories = ["교재교구", "특별활동", "일상놀이", "견학"];

export default function ManagePrograms() {
  const [programs, setPrograms] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ category: "교재교구", title: "", description: "", sort_order: 0 });
  const [image, setImage] = useState(null);

  const load = () => {
    api.get("/programs").then((res) => setPrograms(res.data));
  };

  useEffect(load, []);

  const openCreate = () => {
    setForm({ category: "교재교구", title: "", description: "", sort_order: programs.length });
    setImage(null);
    setModal({ mode: "create" });
  };

  const openEdit = (program) => {
    setForm({
      category: program.category,
      title: program.title,
      description: program.description || "",
      sort_order: program.sort_order,
    });
    setImage(null);
    setModal({ mode: "edit", data: program });
  };

  const handleSubmit = async () => {
    const fd = new FormData();
    fd.append("category", form.category);
    fd.append("title", form.title);
    fd.append("description", form.description);
    fd.append("sort_order", form.sort_order);
    if (image) fd.append("image", image);

    try {
      if (modal.mode === "create") {
        await api.post("/programs", fd);
      } else {
        await api.put(`/programs/${modal.data.id}`, fd);
      }
      setModal(null);
      load();
    } catch {
      alert("저장에 실패했습니다.");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("이 프로그램을 삭제하시겠습니까?")) return;
    await api.delete(`/programs/${id}`);
    load();
  };

  return (
    <div>
      <div className="admin-header">
        <h2 className="admin-title">프로그램 관리</h2>
        <button className="btn btn-primary" onClick={openCreate}>
          프로그램 추가
        </button>
      </div>

      <div className="admin-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>이미지</th>
              <th>카테고리</th>
              <th>제목</th>
              <th>순서</th>
              <th>관리</th>
            </tr>
          </thead>
          <tbody>
            {programs.map((p) => (
              <tr key={p.id}>
                <td>
                  {p.image_path ? (
                    <img src={p.image_path} alt={p.title} />
                  ) : (
                    <div style={{ width: 60, height: 60, background: "#eee", borderRadius: 6 }} />
                  )}
                </td>
                <td>{p.category}</td>
                <td>{p.title}</td>
                <td>{p.sort_order}</td>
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
        {programs.length === 0 && <div className="message">등록된 프로그램이 없습니다.</div>}
      </div>

      {modal && (
        <div className="admin-modal-overlay" onClick={() => setModal(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <h3>{modal.mode === "create" ? "프로그램 추가" : "프로그램 수정"}</h3>
            <div className="form-group">
              <label>카테고리 *</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>제목 *</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>설명</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={4}
              />
            </div>
            <div className="form-group">
              <label>표시 순서</label>
              <input
                type="number"
                value={form.sort_order}
                onChange={(e) => setForm({ ...form, sort_order: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div className="form-group">
              <label>이미지</label>
              <input type="file" accept="image/*" onChange={(e) => setImage(e.target.files[0])} />
            </div>
            <div className="admin-modal-actions">
              <button className="btn btn-secondary" onClick={() => setModal(null)}>
                취소
              </button>
              <button className="btn btn-primary" onClick={handleSubmit}>
                {modal.mode === "create" ? "추가" : "저장"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
