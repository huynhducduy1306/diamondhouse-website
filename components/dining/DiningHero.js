export default function DiningHero() {
  return (
    <div className="dn-hero">
      <div className="dn-hero-glow" aria-hidden="true" />
      <div className="dn-hero-content">
        <div className="hero-eyebrow">ẨM THỰC · DIAMOND HOUSE</div>
        <h1>
          Than hồng
          <br />
          &amp; nồi đỏ.
        </h1>
        <p>
          BBQ nướng tại bàn và lẩu Tứ Xuyên trong cùng một không gian, mở cửa
          từ 8:00 đến 22:00 ngay trong khuôn viên resort.
        </p>
        <div className="dn-hero-actions">
          <a href="#dat-ban" className="hero-btn dn-btn-solid">Đặt bàn</a>
          <a href="#thuc-don" className="hero-btn">Xem thực đơn</a>
        </div>
      </div>
    </div>
  );
}
