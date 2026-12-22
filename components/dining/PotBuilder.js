"use client";

import { useState } from "react";
import { broths, spiceLevels, potToppings, menu, showPrices } from "./data";
import { money, cx } from "./util";
import s from "./dining.module.css";

const toppings = potToppings
  .map((name) => menu.topping.flatMap((g) => g.items).find((x) => x.name === name))
  .filter(Boolean);
const potPrice = menu.set.flatMap((g) => g.items).find((x) => x.name.startsWith("Nước lẩu"))?.price ?? 0;

function BrothChoice({ label, value, onChange }) {
  return (
    <fieldset className={s.side}>
      <legend>{label}</legend>
      <div className={s.choices}>
        {broths.map((b) => (
          <button type="button" key={b.id} className={s.choice} aria-pressed={value === b.id} onClick={() => onChange(b.id)}>
            <strong>{b.name}</strong>
            <small>{b.desc}</small>
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function PotBuilder({ onChoose }) {
  const [left, setLeft] = useState(broths[0].id);
  const [right, setRight] = useState(broths[1].id);
  const [spice, setSpice] = useState(2);
  const [picked, setPicked] = useState([toppings[0].name]);

  const L = broths.find((b) => b.id === left);
  const R = broths.find((b) => b.id === right);
  const spicy = L.spicy || R.spicy;
  const spiceText = spicy ? spiceLevels.find((x) => x.level === spice).name : "Không cay";
  const chosen = toppings.filter((t) => picked.includes(t.name));
  const toppingText = chosen.map((t) => t.name).join(", ") || "Chưa chọn";
  const total = chosen.reduce((n, t) => n + t.price, potPrice);

  const toggle = (name) =>
    setPicked((p) => (p.includes(name) ? p.filter((x) => x !== name) : [...p, name]));

  return (
    <section className={cx(s.section, s.builderSection)} id="chon-lau">
      <div className={s.wrap}>
        <div className={s.intro}>
          <div>
            <div className={s.eyebrow}>Lẩu theo khẩu vị</div>
            <h2>Chiếc nồi của riêng bạn.</h2>
          </div>
          <p>Nồi lẩu hai ngăn: chọn nước cho từng ngăn, cấp độ cay và món nhúng, rồi gửi kèm khi đặt bàn.</p>
        </div>
        <div className={s.builder}>
          <div className={s.panel}>
            <div className={s.step}>
              <div className={s.stepTitle}><span>1</span> Chọn nước lẩu</div>
              <div className={s.sides}>
                <BrothChoice label="Ngăn trái" value={left} onChange={setLeft} />
                <BrothChoice label="Ngăn phải" value={right} onChange={setRight} />
              </div>
            </div>
            <div className={s.step}>
              <div className={s.stepTitle}><span>2</span> Chọn cấp độ cay</div>
              <div className={s.spice} role="group" aria-label="Cấp độ cay">
                {spiceLevels.map((x) => (
                  <button
                    type="button"
                    key={x.level}
                    className={s.choice}
                    disabled={!spicy}
                    aria-pressed={spicy && spice === x.level}
                    onClick={() => setSpice(x.level)}
                  >
                    <strong>{x.name}</strong>
                  </button>
                ))}
              </div>
            </div>
            <div className={s.step}>
              <div className={s.stepTitle}><span>3</span> Món nhúng thêm</div>
              <div className={s.toppings}>
                {toppings.map((t) => (
                  <label className={s.topping} key={t.name}>
                    <input type="checkbox" checked={picked.includes(t.name)} onChange={() => toggle(t.name)} />
                    <span>{t.name}</span>
                    {showPrices && <small>+{money(t.price)}</small>}
                  </label>
                ))}
              </div>
            </div>
          </div>
          <aside className={s.summary} aria-label="Nồi lẩu đã chọn">
            <img src="/images/dining/lau.webp" alt="" loading="lazy" />
            <div className={s.summaryLabel}>Nồi lẩu đã chọn</div>
            <h3>{L === R ? L.name : `${L.name} & ${R.name}`}</h3>
            <dl>
              <div><dt>Ngăn trái</dt><dd>{L.name}</dd></div>
              <div><dt>Ngăn phải</dt><dd>{R.name}</dd></div>
              <div><dt>Độ cay</dt><dd>{spiceText}</dd></div>
              <div><dt>Món nhúng</dt><dd>{toppingText}</dd></div>
            </dl>
            {showPrices && <div className={s.summaryPrice}><span>Tạm tính</span><b>{money(total)}</b></div>}
            <button
              type="button"
              className={s.btn}
              onClick={() => onChoose(`Lẩu 2 ngăn ${L.name} + ${R.name} / ${spiceText} / Món nhúng: ${toppingText}`, "lau")}
            >
              Dùng lựa chọn này để đặt bàn
            </button>
          </aside>
        </div>
      </div>
    </section>
  );
}
