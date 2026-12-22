"use client";

import { useState } from "react";
import { pots, broths, spiceLevels } from "./data";

function PotArt({ left, right, twin }) {
  // Nồi nhìn từ trên xuống: một màu hoặc chia đôi kiểu uyên ương.
  return (
    <svg viewBox="0 0 200 200" className="dn-pot-art" role="img"
      aria-label={twin ? `Nồi 2 ngăn: ${left.name} và ${right.name}` : `Nồi ${left.name}`}>
      <circle cx="100" cy="100" r="92" fill="#2A241D" />
      <circle cx="100" cy="100" r="80" fill="#14110D" />
      {twin ? (
        <>
          <path d="M100 26 A74 74 0 0 0 100 174 Z" fill={left.color} />
          <path d="M100 26 A74 74 0 0 1 100 174 Z" fill={right.color} />
          <path d="M100 24 C82 56 118 72 100 100 S118 146 100 176"
            stroke="#14110D" strokeWidth="7" fill="none" />
        </>
      ) : (
        <circle cx="100" cy="100" r="74" fill={left.color} />
      )}
      <circle cx="70" cy="76" r="5" fill="rgba(255,255,255,0.18)" />
      <circle cx="128" cy="124" r="4" fill="rgba(255,255,255,0.14)" />
      <circle cx="122" cy="70" r="3" fill="rgba(255,255,255,0.14)" />
    </svg>
  );
}

function BrothPicker({ value, onChange, label }) {
  return (
    <div className="dn-broths" role="radiogroup" aria-label={label}>
      {broths.map((b) => (
        <button type="button" key={b.id} role="radio" aria-checked={value === b.id}
          className={"dn-chip" + (value === b.id ? " on" : "")} onClick={() => onChange(b.id)}>
          <i style={{ background: b.color }} />
          <span>
            <b>{b.name}</b>
            <small>{b.desc}</small>
          </span>
        </button>
      ))}
    </div>
  );
}

export default function PotBuilder() {
  const [pot, setPot] = useState(pots[0].id);
  const [left, setLeft] = useState("spicy");
  const [right, setRight] = useState(broths[1].id);
  const [spice, setSpice] = useState(3);

  const twin = pot === "twin";
  const L = broths.find((b) => b.id === left);
  const R = broths.find((b) => b.id === right);
  const hasSpicy = L.spicy || (twin && R.spicy);

  return (
    <section id="chon-noi" className="amenities">
      <div className="section-inner">
        <div className="intro-label">Lẩu Tứ Xuyên</div>
        <h2 className="dn-h2">Chọn nồi lẩu của bạn.</h2>
        <p className="dn-lead">
          Nồi lẩu hai ngăn. Tại bàn, bạn chọn nước cho từng ngăn và cấp cay qua
          mã QR, giống hệt dưới đây.
        </p>

        <div className="dn-builder">
          <div className="dn-steps">
            {pots.length > 1 && <div className="dn-step">
              <div className="dn-step-label">Chọn nồi</div>
              <div className="dn-pots" role="radiogroup" aria-label="Loại nồi">
                {pots.map((p) => (
                  <button type="button" key={p.id} role="radio" aria-checked={pot === p.id}
                    className={"dn-chip" + (pot === p.id ? " on" : "")} onClick={() => setPot(p.id)}>
                    <span>
                      <b>{p.name}</b>
                      <small>{p.desc}</small>
                    </span>
                  </button>
                ))}
              </div>
            </div>}

            <div className="dn-step">
              <div className="dn-step-label">Bước 1 · Nước lẩu{twin ? " ngăn trái" : ""}</div>
              <BrothPicker value={left} onChange={setLeft} label="Nước lẩu ngăn trái" />
              {twin && (
                <>
                  <div className="dn-step-label" style={{ marginTop: 20 }}>Nước lẩu ngăn phải</div>
                  <BrothPicker value={right} onChange={setRight} label="Nước lẩu ngăn phải" />
                </>
              )}
            </div>

            <div className="dn-step">
              <div className="dn-step-label">Bước 2 · Cấp cay</div>
              {hasSpicy ? (
                <div className="dn-spice" role="radiogroup" aria-label="Cấp cay">
                  {spiceLevels.map((s) => (
                    <button type="button" key={s.level} role="radio" aria-checked={spice === s.level}
                      className={"dn-spice-btn" + (s.level <= spice ? " lit" : "")}
                      onClick={() => setSpice(s.level)}>
                      <span className="dn-chili" aria-hidden="true" />
                      <small>{s.name}</small>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="dn-muted">Không có ngăn cay, không cần chọn cấp cay.</p>
              )}
            </div>
          </div>

          <div className="dn-preview">
            <PotArt left={L} right={R} twin={twin} />
            <div className="dn-summary">
              <div className="dn-summary-title">
                {twin ? `2 ngăn · ${L.name} + ${R.name}` : `Một ngăn · ${L.name}`}
              </div>
              <div className="dn-muted">
                {hasSpicy
                  ? `Cay cấp ${spice}/5 · ${spiceLevels[spice - 1].name}`
                  : "Không cay"}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
