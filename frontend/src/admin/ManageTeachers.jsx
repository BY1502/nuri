import { useEffect, useState } from "react";
import api from "../api/axios";

export default function ManageTeachers() {
  const [teachers, setTeachers] = useState([]);
  const [modal, setModal] = useState(null); // null | { mode: 'create' } | { mode: 'edit', data: teacher }
  const [form, setForm] = useState({ name: "", position: "", bio: "", sort_order: 0 });
  const [photo, setPhoto] = useState(null);

  const load = () => {
    api.get("/teachers/all").then((res) => setTeachers(res.data));
  };

  useEffect(load, []);

  const openCreate = () => {
    setForm({ name: "", position: "", bio: "", sort_order: teachers.length });
    setPhoto(null);
    setModal({ mode: "create" });
  };

  const openEdit = (teacher) => {
    setForm({
      name: teacher.name,
      position: teacher.position,
      bio: teacher.bio || "",
      sort_order: teacher.sort_order,
    });
    setPhoto(null);
    setModal({ mode: "edit", data: teacher });
  };

  const handleSubmit = async () => {
    const fd = new FormData();
    fd.append("name", form.name);
    fd.append("position", form.position);
    fd.append("bio", form.bio);
    fd.append("sort_order", form.sort_order);
    if (photo) fd.append("photo", photo);

    try {
      if (modal.mode === "create") {
        await api.post("/teachers", fd);
      } else {
        await api.put(`/teachers/${modal.data.id}`, fd);
      }
      setModal(null);
      load();
    } catch {
      alert("저장에 실패했습니다.");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("이 교사를 삭제하시겠습니까?")) return;
    await api.delete(`/teachers/${id}`);
    load();
  };

  return (
    <div>
      <div className="admin-header">
        <h2 className="admin-title">교사진 관리</h2>
        <button className="btn btn-primary" onClick={openCreate}>
          교사 추가
        </button>
      </div>

      <div className="admin-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>사진</th>
              <th>이름</th>
              <th>직책</th>
              <th>순서</th>
              <th>상태</th>
              <th>관리</th>
            </tr>
          </thead>
          <tbody>
            {teachers.map((t) => (
              <tr key={t.id}>
                <td>
                  {t.photo_path ? (
                    <img src={t.photo_path} alt={t.name} />
                  ) : (
                    <div style={{ width: 60, height: 60, background: "#eee", borderRadius: 6 }} />
                  )}
                </td>
                <td>{t.name}</td>
                <td>{t.position}</td>
                <td>{t.sort_order}</td>
                <td>{t.is_active ? "활성" : "비활성"}</td>
                <td>
                  <div className="admin-actions">
                    <button className="btn btn-primary btn-sm" onClick={() => openEdit(t)}>
                      수정
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(t.id)}>
                      삭제
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {teachers.length === 0 && <div className="message">등록된 교사가 없습니다.</div>}
      </div>

      {modal && (
        <div className="admin-modal-overlay" onClick={() => setModal(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <h3>{modal.mode === "create" ? "교사 추가" : "교사 수정"}</h3>
            <div className="form-group">
              <label>이름 *</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>직책 *</label>
              <input
                value={form.position}
                onChange={(e) => setForm({ ...form, position: e.target.value })}
                placeholder="원장, 주임교사, 담임교사 등"
              />
            </div>
            <div className="form-group">
              <label>소개</label>
              <textarea
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                rows={3}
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
              <label>프로필 사진</label>
              <input type="file" accept="image/*" onChange={(e) => setPhoto(e.target.files[0])} />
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
