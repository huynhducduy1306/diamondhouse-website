"use client";

import { useState } from "react";
import { rooms, contact } from "../lib/data";
import { Img } from "./ui";
import Lightbox from "./Lightbox";

export default function Rooms() {
  const [open, setOpen] = useState(null);
  const [idx, setIdx] = useState(0);
  const room = open !== null ? rooms[open] : null;

  return (
    <section id="rooms" className="rooms">
      <div className="wrap">
        <div className="section-head reveal">
          <div className="eyebrow">Phòng nghỉ</div>
          <h2>Bốn kiểu Dome, một cảm giác riêng tư</h2>
          <div className="rule" />
          <p>
            Mỗi căn là một mái vòm độc lập giữa vườn xanh. Bấm vào ảnh để xem toàn bộ không gian.
          </p>
        </div>

        <div className="room-grid">
          {rooms.map((r, i) => (
            <article className="room reveal" key={r.name} style={{ transitionDelay: `${i * 80}ms` }}>
              <button
                className="room-img"
                onClick={() => {
                  setOpen(i);
                  setIdx(0);
                }}
                aria-label={`Xem ảnh ${r.name}`}
              >
                <Img name={r.images[0]} alt={r.name} sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 25vw" />
                <span className="room-count">{r.images.length} ảnh</span>
              </button>
              <div className="room-body">
                <div className="room-meta">
                  {r.guests} · {r.fit}
                </div>
                <h3>{r.name}</h3>
                <p>{r.desc}</p>
                <div className="room-foot">
                  <div className="room-price">
                    <span>từ</span> {r.price}
                    <span> / đêm</span>
                  </div>
                  <a href={contact.zalo} target="_blank" rel="noopener noreferrer" className="link">
                    Đặt phòng →
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {room && (
        <Lightbox
          title={room.name}
          items={room.images.map((src) => ({ src, alt: room.name }))}
          index={idx}
          setIndex={setIdx}
          onClose={() => setOpen(null)}
        />
      )}
    </section>
  );
}
