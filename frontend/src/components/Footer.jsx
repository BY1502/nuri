import { useLocation } from "react-router-dom";
import "./Footer.css";

export default function Footer() {
  const location = useLocation();

  if (location.pathname.startsWith("/admin")) return null;

  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-info">
          <h3>누리보듬 어린이집</h3>
          <p>주소: 충남 아산시 배방읍 북수로 183 (북수리, 롯데캐슬아파트 내)</p>
          <p>전화: 041-532-0061</p>
          <p>운영시간: 월~금 07:30 ~ 19:30</p>
        </div>
        <div className="footer-copy">
          <p>&copy; 2026 누리보듬 어린이집. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
