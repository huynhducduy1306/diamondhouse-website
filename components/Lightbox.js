"use client";

import { useEffect } from "react";

// items: [{ src, alt }] — src là tên ảnh trong public/images/v2
export default function Lightbox({ title, items, index, setIndex, onClose }) {
  const n = items.length;
  const prev = () => setIndex((i) => (i - 1 + n) % n);
  const next = () => setIndex((i) => (i + 1) % n);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  });

  const item = items[index];

  return (
    <div
      className="lb"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="lb-head">
        <span className="lb-title">{title}</span>
        <span className="lb-count">
          {index + 1} / {n}
        </span>
        <button className="lb-close" onClick={onClose} aria-label="Đóng">
          ✕
        </button>
      </div>
      <div className="lb-stage" onClick={(e) => e.target === e.currentTarget && onClose()}>
        {n > 1 && (
          <button className="lb-nav lb-prev" onClick={prev} aria-label="Ảnh trước">
            ‹
          </button>
        )}
        <img key={item.src} src={`/images/v2/${item.src}.webp`} alt={item.alt || title} />
        {n > 1 && (
          <button className="lb-nav lb-next" onClick={next} aria-label="Ảnh sau">
            ›
          </button>
        )}
      </div>
      {n > 1 && (
        <div className="lb-thumbs">
          {items.map((it, i) => (
            <button
              key={it.src + i}
              className={"lb-thumb" + (i === index ? " active" : "")}
              onClick={() => setIndex(i)}
              aria-label={`Ảnh ${i + 1}`}
            >
              <img src={`/images/v2/${it.src}-sm.webp`} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
