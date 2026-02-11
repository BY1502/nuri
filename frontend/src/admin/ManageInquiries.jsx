import { useEffect, useState } from "react";
import api from "../api/axios";

export default function ManageInquiries() {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api
      .get("/inquiries")
      .then((res) => setInquiries(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleMarkRead = async (id) => {
    await api.patch(`/inquiries/${id}/read`);
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm("이 문의를 삭제하시겠습니까?")) return;
    await api.delete(`/inquiries/${id}`);
    load();
  };

  if (loading) return <div className="loading">로딩 중...</div>;

  return (
    <div>
      <h2 className="admin-title">상담 문의 관리</h2>

      <div className="admin-card">
        {inquiries.length > 0 ? (
          <table className="admin-table">
            <thead>
              <tr>
                <th>상태</th>
                <th>보호자</th>
                <th>연락처</th>
                <th>아이이름</th>
                <th>생년월일</th>
                <th>문의내용</th>
                <th>접수일</th>
                <th>관리</th>
              </tr>
            </thead>
            <tbody>
              {inquiries.map((inq) => (
                <tr key={inq.id} style={{ background: inq.is_read ? "transparent" : "#fffde7" }}>
                  <td>
                    <span
                      style={{
                        display: "inline-block",
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        background: inq.is_read ? "#95a5a6" : "#e74c3c",
                      }}
                    />
                  </td>
                  <td style={{ fontWeight: inq.is_read ? 400 : 600 }}>{inq.parent_name}</td>
                  <td>{inq.phone}</td>
                  <td>{inq.child_name || "-"}</td>
                  <td>{inq.child_birth_date || "-"}</td>
                  <td style={{ maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {inq.message || "-"}
                  </td>
                  <td>{new Date(inq.created_at).toLocaleDateString()}</td>
                  <td>
                    <div className="admin-actions">
                      {!inq.is_read && (
                        <button className="btn btn-primary btn-sm" onClick={() => handleMarkRead(inq.id)}>
                          읽음
                        </button>
                      )}
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(inq.id)}>
                        삭제
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="message">접수된 문의가 없습니다.</div>
        )}
      </div>
    </div>
  );
}
