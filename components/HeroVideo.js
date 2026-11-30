"use client";

import { useEffect, useRef, useState } from "react";

// Video giới thiệu làm nền phần mở đầu: tự phát không tiếng, lặp lại.
// Điện thoại dùng bản nhẹ (intro-sm.mp4), máy tính dùng bản 1080p (intro.mp4).
export default function HeroVideo() {
  const ref = useRef(null);
  const [src, setSrc] = useState(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return; // giữ ảnh poster cho người tắt hiệu ứng chuyển động
    setSrc(window.innerWidth < 900 ? "/video/intro-sm.mp4" : "/video/intro.mp4");
  }, []);

  const toggleSound = () => {
    const v = ref.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    if (!v.muted) v.play();
  };

  return (
    <>
      <video
        ref={ref}
        className="hero-img hero-video"
        poster="/video/intro-poster.jpg"
        src={src || undefined}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-label="Video giới thiệu Diamond House"
      />
      {src && (
        <button className="sound-btn" onClick={toggleSound} aria-label={muted ? "Bật âm thanh" : "Tắt âm thanh"}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
            <path d="M4 9h4l5-4v14l-5-4H4z" />
            {muted ? <path d="M17 9l5 6M22 9l-5 6" /> : <path d="M17 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12" />}
          </svg>
          {muted ? "Bật âm thanh" : "Tắt âm thanh"}
        </button>
      )}
    </>
  );
}
