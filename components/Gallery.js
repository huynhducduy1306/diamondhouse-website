"use client";

import { useState } from "react";
import { gallery } from "../lib/data";
import { Img } from "./ui";
import Lightbox from "./Lightbox";

export default function Gallery() {
  const [idx, setIdx] = useState(null);

  return (
    <section id="gallery" className="gallery">
      <div className="wrap">
        <div className="section-head reveal">
          <div className="eyebrow">Hình ảnh</div>
          <h2>Những khoảnh khắc tại Diamond House</h2>
          <div className="rule" />
        </div>
        <div className="g-grid">
          {gallery.map((g, i) => (
            <button
              key={g.src}
              className={"g-item reveal " + (g.span || "")}
              onClick={() => setIdx(i)}
              aria-label={g.alt}
            >
              <Img name={g.src} alt={g.alt} sizes="(max-width: 700px) 50vw, 33vw" />
            </button>
          ))}
        </div>
      </div>
      {idx !== null && (
        <Lightbox
          title="Diamond House"
          items={gallery}
          index={idx}
          setIndex={setIdx}
          onClose={() => setIdx(null)}
        />
      )}
    </section>
  );
}
