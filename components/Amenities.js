const amenities = [
  { num: "01", title: "Nhà hàng ", desc: "Thực đơn theo mùa, nguyên liệu địa phương, BBQ và lẩu Tứ Xuyên, phục vụ từ 8:00 đến 22:00." },
  { num: "02", title: "Hồ bơi organic", desc: "Hồ bơi ngoài trời sử dụng hệ thống lọc tự nhiên." },
  { num: "03", title: "Xe đạp nội khu", desc: "Xe đạp dành cho khách dạo quanh khuôn viên và tận hưởng không gian xanh tại Diamond House" },
  { num: "04", title: "Wifi tốc độ cao", desc: "Phủ sóng toàn khu, phù hợp cho khách kết hợp công việc." },
  { num: "05", title: "Service 24/7", desc: "Đội ngũ lễ tân luôn sẵn sàng hỗ trợ khách trong suốt thời gian lưu trú." },
  { num: "06", title: "Tổ chức sự kiện nhỏ", desc: "Không gian riêng cho tiệc cưới thân mật hoặc họp mặt gia đình." },
];

export default function Amenities() {
  return (
    <section id="amenities" className="amenities">
      <div className="section-inner">
        <div className="intro-label">Tiện ích</div>
        <h2 style={{ marginTop: 18, fontSize: "clamp(30px,4vw,46px)", color: "var(--cream)" }}>
          Mọi thứ bạn cần,
          <br />
          không hơn không kém.
        </h2>
        <div className="amen-grid" style={{ marginTop: 56 }}>
          {amenities.map((a) => (
            <div className="amen-cell" key={a.num}>
              <div className="amen-num">{a.num}</div>
              <h3>{a.title}</h3>
              <p>{a.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
