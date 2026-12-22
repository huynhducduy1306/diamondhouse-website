"use client";

import { useState } from "react";
import { info } from "./data";
import { meals, setGroups, choiceId } from "./sets";
import SetPopup from "./SetPopup";
import { cx, money } from "./util";
import s from "./dining.module.css";

export default function SetMenus({ onChoose }) {
  const [mealId, setMealId] = useState(meals[0].id);
  const [open, setOpen] = useState(null); // gói đang mở trong popup
  const meal = meals.find((m) => m.id === mealId);
  const groups = setGroups.filter((g) => g.meals.includes(mealId));

  const choose = (pkg, index) => {
    setOpen(null);
    onChoose(choiceId(pkg, index), mealId);
    // Chờ popup đóng xong rồi mới cuộn xuống form
    setTimeout(() => document.getElementById("dat-ban")?.scrollIntoView(), 60);
  };

  return (
    <section className={cx(s.section, s.setSection)} id="set-menu">
      <div className={s.wrap}>
        <div className={s.intro}>
          <div>
            <div className={s.eyebrow}>Set menu</div>
            <h2>Chọn set, khỏi lo gọi món.</h2>
          </div>
          <p>Chọn bữa, rồi bấm vào từng set để xem đủ món.</p>
        </div>

        <div className={s.mealSwitch} role="group" aria-label="Chọn bữa ăn">
          {meals.map((m) => (
            <button
              type="button"
              key={m.id}
              className={s.mealBtn}
              aria-pressed={m.id === mealId}
              onClick={() => setMealId(m.id)}
            >
              {m.label}
            </button>
          ))}
        </div>

        {groups.map((g) => (
          <div className={s.setGroup} key={g.id}>
            <h3>{g.title}</h3>
            <div className={cx(s.setGrid, g.packages.length === 2 && s.setGridTwo)}>
              {g.packages.map((p) => (
                <button type="button" className={s.setCard} key={p.id} onClick={() => setOpen(p)} aria-haspopup="dialog">
                  <span className={s.setImg}>
                    <img src={p.image} alt="" loading="lazy" width="600" height="400" />
                    <span className={s.setCount}>{p.menus.length} menu</span>
                  </span>
                  <span className={s.setBody}>
                    <b>{p.name}</b>
                    <span className={s.setNote}>{p.note}</span>
                    <span className={s.setCardFoot}>
                      <span className={s.setPrice}>
                        {p.price ? <>{money(p.price)} <small>{p.unit}</small></> : <small>Liên hệ để biết giá</small>}
                      </span>
                      <span className={s.textLink}>Xem menu</span>
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        ))}

        <p className={s.setFoot}>
          Muốn gọi món nướng hoặc lẩu riêng, <a href="#thuc-don">xem thực đơn</a>. Cần tư vấn, gọi{" "}
          <a href={info.phoneHref}>{info.phone}</a>.
        </p>
      </div>

      {open && (
        <SetPopup pkg={open} mealLabel={meal.label} onClose={() => setOpen(null)} onChoose={choose} />
      )}
    </section>
  );
}
