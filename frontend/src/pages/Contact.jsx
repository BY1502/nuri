import { useState } from "react";
import api from "../api/axios";
import "./Contact.css";

export default function Contact() {
  const [form, setForm] = useState({
    parent_name: "",
    phone: "",
    child_name: "",
    child_birth_date: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.parent_name.trim() || !form.phone.trim()) {
      setError("보호자 이름과 연락처는 필수입니다.");
      return;
    }

    try {
      const data = {
        ...form,
        child_birth_date: form.child_birth_date || null,
        child_name: form.child_name || null,
        message: form.message || null,
      };
      await api.post("/contact", data);
      setSubmitted(true);
    } catch {
      setError("문의 제출 중 오류가 발생했습니다. 다시 시도해주세요.");
    }
  };

  if (submitted) {
    return (
      <div className="page">
        <div className="container">
          <div className="contact-success">
            <h2>상담 신청이 완료되었습니다</h2>
            <p>빠른 시일 내에 연락드리겠습니다. 감사합니다.</p>
            <button
              className="btn btn-primary"
              onClick={() => {
                setSubmitted(false);
                setForm({
                  parent_name: "",
                  phone: "",
                  child_name: "",
                  child_birth_date: "",
                  message: "",
                });
              }}
            >
              새 문의 작성
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container">
        <h1 className="page-title">입학 상담</h1>
        <p className="page-subtitle">
          입학 상담을 원하시면 아래 양식을 작성해주세요
        </p>

        <form className="contact-form" onSubmit={handleSubmit}>
          {error && <div className="form-error">{error}</div>}

          <div className="form-group">
            <label>보호자 이름 *</label>
            <input
              type="text"
              name="parent_name"
              value={form.parent_name}
              onChange={handleChange}
              placeholder="보호자 이름을 입력해주세요"
            />
          </div>

          <div className="form-group">
            <label>연락처 *</label>
            <input
              type="tel"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="010-0000-0000"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>아이 이름</label>
              <input
                type="text"
                name="child_name"
                value={form.child_name}
                onChange={handleChange}
                placeholder="아이 이름"
              />
            </div>
            <div className="form-group">
              <label>아이 생년월일</label>
              <input
                type="date"
                name="child_birth_date"
                value={form.child_birth_date}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label>문의 내용</label>
            <textarea
              name="message"
              value={form.message}
              onChange={handleChange}
              placeholder="궁금한 점이나 요청사항을 자유롭게 작성해주세요"
              rows={5}
            />
          </div>

          <button type="submit" className="btn btn-primary contact-submit">
            상담 신청
          </button>
        </form>
      </div>
    </div>
  );
}
