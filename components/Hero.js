import Image from "next/image";

export default function Hero() {
  return (
    <div className="hero">
      <Image
        src="/images/Tổng thể.jpg"
        alt="Diamond House Resort Mũi Né"
        fill
        priority
        className="hero-image"
      />

      <div className="hero-overlay" />

      <div className="hero-content">
        <div className="hero-eyebrow">
          DIAMOND HOUSE RESORT · MŨI NÉ
        </div>

        <h1>
          Một khoảng nghỉ
          <br />
          giữa thiên nhiên.
        </h1>

        <p>
          Không gian nghỉ dưỡng tại Mũi Né với kiến trúc Dome đặc trưng,
          hồ bơi ngoài trời và khuôn viên xanh dành cho những chuyến đi
          thư giãn cùng gia đình và bạn bè.
        </p>

        <a href="#intro" className="hero-btn">
          Khám phá Diamond House
        </a>
      </div>
    </div>
  );
}