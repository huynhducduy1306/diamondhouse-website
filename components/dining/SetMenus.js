"use client";

import { useState } from "react";
import { info, illustrativePhotos } from "./data";
import { meals, setGroups, alaCarte, choiceId } from "./sets";
import SetPopup from "./SetPopup";
import { cx, money } from "./util";
import s from "./dining.module.css";

// onHome: đặt trong mục Ẩm thực của trang chủ. Form đặt bàn và thực đơn nằm ở
// /am-thuc, nên các nút dẫn sang đó và mang theo set khách vừa chọn.
export default function SetMenus({ onChoose, onHome = false }) {
  const base = onHome ? "/am-thuc" : "";
  const [mealId, setMealId] = useState(meals[0].id);
  const [open, setOpen] = useState(null); // gói đang mở trong popup
  // Trang nhà hàng đã có khối BBQ & Lẩu riêng nên nút này chỉ cần ở trang chủ
  const choices = onHome ? [...meals, { id: alaCarte.id, label: alaCarte.title }] : meals;
  const isAlaCarte = mealId === alaCarte.id;
  const mealLabel = isAlaCarte ? "" : meals.find((m) => m.id === mealId).label;
  const groups = isAlaCarte ? [alaCarte] : setGroups.filter((g) => g.meals.includes(mealId));

  const choose = (pkg, index) => {
    setOpen(null);
    if (onHome) {
      const query = new URLSearchParams({ set: choiceId(pkg, index), bua: mealId });
      window.location.assign(`/am-thuc?${query}#dat-ban`);
      return;
    }
    onChoose(choiceId(pkg, index), mealId);
    // Chờ popup đóng xong rồi mới cuộn xuống form
    setTimeout(() => document.getElementById("dat-ban")?.scrollIntoView(), 60);
  };

  const section = (
    <section className={cx(s.section, s.setSection)} id="set-menu">
      <div className={s.wrap}>
        <div className={s.intro}>
          <div>
            {!onHome && <div className={s.eyebrow}>Set menu</div>}
            <h2>{onHome ? "Chọn món cho bữa của bạn." : "Chọn set, khỏi lo gọi món."}</h2>
          </div>
          <p>{onHome ? "Chọn bữa hoặc BBQ & Lẩu, rồi bấm vào thẻ để xem món." : "Chọn bữa, rồi bấm vào từng set để xem đủ món."}</p>
        </div>

        <div className={cx(s.mealSwitch, onHome && s.mealSwitchThree)} role="group" aria-label={onHome ? "Chọn bữa ăn hoặc BBQ & Lẩu" : "Chọn bữa ăn"}>
          {choices.map((m) => (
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
                    <span className={s.setCount}>{p.menus.length} {p.alaCarte ? "nhóm món" : "menu"}</span>
                  </span>
                  <span className={s.setBody}>
                    <b>{p.name}</b>
                    <span className={s.setNote}>{p.note}</span>
                    <span className={s.setCardFoot}>
                      <span className={s.setPrice}>
                        {p.price ? <>{money(p.price)} <small>{p.unit}</small></> : <small>{p.alaCarte ? "Gọi món lẻ" : "Liên hệ để biết giá"}</small>}
                      </span>
                      <span className={s.textLink}>{p.alaCarte ? "Xem món" : "Xem menu"}</span>
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        ))}

        <p className={s.setFoot}>
          Muốn gọi món nướng hoặc lẩu riêng, <a href={`${base}#thuc-don`}>xem thực đơn</a>. Cần tư vấn, gọi{" "}
          <a href={info.phoneHref}>{info.phone}</a>.
          {isAlaCarte && illustrativePhotos && " Ảnh BBQ và lẩu là ảnh minh họa."}
        </p>
      </div>

      {open && (
        <SetPopup pkg={open} mealLabel={mealLabel} onClose={() => setOpen(null)} onChoose={choose} />
      )}
    </section>
  );

  // Ngoài trang nhà hàng thì phải tự bọc lớp style của nó
  return onHome ? <div className={cx(s.page, s.onHome)}>{section}</div> : section;
}
