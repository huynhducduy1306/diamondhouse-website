"use client";

import { useState } from "react";
import { en, setMenus } from "./sets";
import { cx, money } from "./util";
import s from "./dining.module.css";

// Trình bày theo file Diamond-House-Menu-V2.pdf: mỗi set một cột, tên món song ngữ.
export default function SetMenus() {
  const [active, setActive] = useState(setMenus[0].id);
  const menu = setMenus.find((m) => m.id === active);

  return (
    <section className={cx(s.section, s.setSection)} id="set-menu">
      <div className={s.wrap}>
        <div className={s.setTabs} role="group" aria-label="Chọn loại set menu">
          {setMenus.map((m) => (
            <button
              type="button"
              key={m.id}
              className={s.tab}
              aria-pressed={m.id === active}
              onClick={() => setActive(m.id)}
            >
              {m.title}
            </button>
          ))}
        </div>

        <div className={s.setHead}>
          <h2>{menu.title}</h2>
          <p lang="en">{menu.subtitle}</p>
        </div>

        {menu.rows.map((row, i) => (
          <div className={s.setBlock} key={`${menu.id}-${i}`}>
            <div className={cx(s.setRow, row.sets.length === 2 && s.setRowTwo)}>
              {row.sets.map((x) => (
                <article className={s.setCol} key={x.name}>
                  <h3>{x.name}</h3>
                  <ul>
                    {x.dishes.map((d) => (
                      <li key={d}>
                        <b lang="en">{en[d]}</b>
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                  <p className={s.setPrice}>
                    {money(x.price)} {menu.unit && <small>{menu.unit}</small>}
                  </p>
                </article>
              ))}
            </div>
            {row.note && <p className={s.setNote}>{row.note}</p>}
          </div>
        ))}
        <p className={s.setNote}>{menu.note}</p>
      </div>
    </section>
  );
}
