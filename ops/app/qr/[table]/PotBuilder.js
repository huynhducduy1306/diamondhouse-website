"use client";

import { useState } from "react";
import { money } from "@/lib/client";
import s from "./menu.module.css";

// Hình nồi nhìn từ trên xuống, mỗi nửa mang màu nước lẩu của ngăn đó.
export function PotIcon({ left, right, broths }) {
  const color = (id) => broths.find((b) => b.id === id)?.color;
  return (
    <svg className={s.potIcon} viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="17" fill={color(right || left)} />
      <path d="M20 3a17 17 0 0 0 0 34c7-6-7-11 0-17s-7-11 0-17Z" fill={color(left)} />
      <path d="M20 3c-7 6 7 11 0 17s7 11 0 17" fill="none" stroke="#b98a48" strokeWidth="2" />
      <circle cx="20" cy="20" r="17" fill="none" stroke="#b98a48" strokeWidth="3" />
    </svg>
  );
}

// Mọi cách ghép hai ngăn, không tính trái phải: cay + thanh, cay cả hai, thanh cả hai.
const combos = (broths) => {
  const mixed = broths.flatMap((a, i) => broths.slice(i + 1).map((b) => [a, b]));
  return [...mixed, ...broths.map((b) => [b, b])];
};

export default function PotBuilder({ data, onAdd }) {
  const [pot, setPot] = useState(Object.keys(data.pots).find((k) => data.pots[k].guests) || Object.keys(data.pots)[0]);
  const [mix, setMix] = useState(0);
  const [spice, setSpice] = useState(2);

  const p = data.pots[pot];
  const twin = p.sides === 2;
  const options = twin ? combos(data.broths) : data.broths.map((b) => [b]);
  const pair = options[mix] || options[0];
  const spicy = pair.some((b) => b.spicy);
  const manualOut = data.menu.find((m) => m.id === "pot")?.out;
  const out = manualOut || pair.some((b) => b.out);
  const nameOf = (x) => (x.length === 2 && x[0].id !== x[1].id ? x.map((b) => b.name).join(" + ") : x.length === 2 ? `${x[0].name} cả hai ngăn` : x[0].name);

  const add = () => {
    const o = { pot, left: pair[0].id, right: twin ? pair[1].id : null, spice: spicy ? spice : 0 };
    onAdd({
      key: "pot:" + JSON.stringify(o),
      menuId: "pot",
      options: o,
      label: `${p.name}: ${nameOf(pair)}${o.spice ? `, cay ${o.spice}/5` : ""}`,
      price: p.price,
    });
  };

  return (
    <div className={s.pot}>
      <fieldset>
        <legend>Set lẩu</legend>
        {Object.entries(data.pots)
          .sort(([, a], [, b]) => Number(!a.guests) - Number(!b.guests))
          .map(([k, x]) => (
            <label key={k} className={s.setOpt}>
              <input type="radio" name="pot" checked={pot === k} onChange={() => { setPot(k); setMix(0); }} />
              <span>
                <span className={s.setTop}><b>{x.name}</b><b>{money(x.price)}</b></span>
                <span className={s.muted}>{x.guests || "Chỉ có nồi nước lẩu, đồ nhúng gọi riêng"}</span>
                {pot === k && x.includes && <span className={s.includes}>{x.includes}</span>}
              </span>
            </label>
          ))}
      </fieldset>

      <fieldset>
        <legend>{twin ? "Nước lẩu hai ngăn" : "Nước lẩu"}</legend>
        {options.map((x, i) => {
          const o = x.some((b) => b.out);
          return (
            <label key={i} className={s.brothOpt}>
              <input type="radio" name="mix" checked={mix === i} disabled={o} onChange={() => setMix(i)} />
              <PotIcon left={x[0].id} right={x[1]?.id} broths={data.broths} />
              <span>{nameOf(x)}{o && " (hết)"}</span>
            </label>
          );
        })}
      </fieldset>

      {spicy && (
        <fieldset>
          <legend>Độ cay</legend>
          <div className={s.spice}>
            {[1, 2, 3, 4, 5].map((n) => (
              <label key={n}>
                <input type="radio" name="spice" checked={spice === n} onChange={() => setSpice(n)} aria-label={`Cay cấp ${n} trên 5`} />
                <span>{n}</span>
              </label>
            ))}
          </div>
          <div className={s.spiceEnds}><span>Nhẹ</span><span>Đặc biệt cay</span></div>
        </fieldset>
      )}

      {data.open && (
        <button className={s.primary} disabled={out} onClick={add}>
          <span>{out ? "Nước lẩu này đang hết" : `Thêm ${p.name} vào giỏ`}</span>
          {!out && <b>{money(p.price)}</b>}
        </button>
      )}
    </div>
  );
}
