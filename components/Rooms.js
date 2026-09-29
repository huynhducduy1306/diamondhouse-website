"use client";

import { useState, useEffect } from "react";

// Mỗi phòng có mảng "images" — thêm bao nhiêu ảnh cũng được, thứ tự trong
// mảng là thứ tự hiển thị trong gallery. Ảnh đầu tiên dùng làm ảnh bìa card.
const rooms = [
  {
    index: "01",
    name: "Standard Dome",
    desc: "Không gian Dome riêng tư · dành cho 2 khách · phù hợp cho cặp đôi.",
    price: "từ 1.000.000đ / đêm",
    images: [
      "/images/standard-dome-1.jpg",
      "/images/standard-dome-2.jpg",
      "/images/standard-dome-3.jpg",
      "/images/standard-dome-4.jpg",
    ],
  },
  {
    index: "02",
    name: "Double Dome",
    desc: "Không gian Dome thoải mái · dành cho 3 khách · phù hợp cho gia đình nhỏ.",
    price: "từ 1.300.000đ / đêm",
    images: [
      "/images/double-dome-1.jpg",
      "/images/double-dome-2.jpg",
      "/images/double-dome-3.jpg",
      "/images/double-dome-4.jpg",
],
  },
  {
    index: "03",
    name: "Family Dome 6 khách",
    desc: "Không gian rộng rãi · dành cho tối đa 6 khách · phù hợp cho gia đình hoặc nhóm bạn.",
    price: "từ 2.300.000đ / đêm",
    images: [
      "/images/family-dome-1.jpg",
      "/images/family-dome-2.jpg",
      "/images/family-dome-3.jpg",
      "/images/family-dome-4.jpg",
    ],
  },
  {
    index: "04",
    name: "Family Dome 8 khách",
    desc: "Không gian dành cho nhóm đông · sức chứa tối đa 8 khách · phù hợp cho gia đình và nhóm bạn.",
    price: "từ 2.600.000đ / đêm",
    images: [
      "/images/family-dome-1.jpg",
      "/images/family-dome-2.jpg",
      "/images/family-dome-3.jpg",
      "/images/family-dome-4.jpg",
    ],
  },
];

export default function Rooms() {
  const [openRoom, setOpenRoom] = useState(null); // index của phòng đang mở, null = đóng
  const [imgIndex, setImgIndex] = useState(0);

  const openLightbox = (roomIdx) => {
    setOpenRoom(roomIdx);
    setImgIndex(0);
  };
  const closeLightbox = () => setOpenRoom(null);

  const room = openRoom !== null ? rooms[openRoom] : null;

  const prevImg = () => {
    if (!room) return;
    setImgIndex((i) => (i - 1 + room.images.length) % room.images.length);
  };
  const nextImg = () => {
    if (!room) return;
    setImgIndex((i) => (i + 1) % room.images.length);
  };

  // Điều khiển bằng bàn phím khi lightbox đang mở
  useEffect(() => {
    if (!room) return;
    const onKey = (e) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") prevImg();
      if (e.key === "ArrowRight") nextImg();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [room, imgIndex]);

  return (
    <section id="rooms">
      <div className="section-inner">
        <div className="rooms-head">
          <h2>Phòng &amp; suite</h2>
          <p>
            Không gian Dome đặc trưng tại Diamond House. Bấm vào một phòng để
            xem toàn bộ hình ảnh.
          </p>
        </div>

        <div className="room-grid">
          {rooms.map((r, i) => (
            <div
              className="room-card"
              key={r.index}
              onClick={() => openLightbox(i)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === "Enter" && openLightbox(i)}
            >
              <div className="room-card-img">
                <img src={r.images[0]} alt={r.name} loading="lazy" />
                <span className="room-card-index">{r.index}</span>
                <span className="room-photo-count">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <rect x="3" y="5" width="18" height="14" rx="1.5" />
                    <circle cx="8.5" cy="10" r="1.5" />
                    <path d="M21 16l-5-4-4 3-3-2-6 5" />
                  </svg>
                  {r.images.length} ảnh
                </span>
              </div>
              <div className="room-card-body">
                <div className="room-card-top">
                  <div className="room-name">{r.name}</div>
                  <div className="room-arrow">→</div>
                </div>
                <div className="room-desc">{r.desc}</div>
                <div className="room-price">{r.price}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {room && (
        <div
          className="lightbox-overlay open"
          onClick={(e) => e.target === e.currentTarget && closeLightbox()}
        >
          <button className="lightbox-close" onClick={closeLightbox}>✕</button>
          <div className="lightbox-box">
            <div className="lightbox-head">
              <div className="lightbox-title">{room.name}</div>
              <div className="lightbox-count">
                {imgIndex + 1} / {room.images.length}
              </div>
            </div>
            <div className="lightbox-stage">
              <button
                className="lightbox-nav lightbox-prev"
                onClick={(e) => { e.stopPropagation(); prevImg(); }}
              >
                ‹
              </button>
              <img
                className="lightbox-img"
                src={room.images[imgIndex]}
                alt={`${room.name} - ảnh ${imgIndex + 1}`}
              />
              <button
                className="lightbox-nav lightbox-next"
                onClick={(e) => { e.stopPropagation(); nextImg(); }}
              >
                ›
              </button>
            </div>
            <div className="lightbox-thumbs">
              {room.images.map((src, i) => (
                <div
                  key={src}
                  className={"lightbox-thumb" + (i === imgIndex ? " active" : "")}
                  onClick={() => setImgIndex(i)}
                >
                  <img src={src} alt="" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
