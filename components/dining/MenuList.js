"use client";

import { useState } from "react";
import { menu, menuTabs, showPrices, showUnits } from "./data";
import { money, plain } from "./util";
import s from "./dining.module.css";

export default function MenuList({ tab, setTab }) {
  const [query, setQuery] = useState("");
  const q = plain(query.trim());

  // Khi đang tìm thì tìm trong toàn bộ thực đơn, không chỉ nhóm đang mở
  const groups = (q ? menuTabs.flatMap((t) => menu[t.id]) : menu[tab])
    .map((g) => ({ ...g, items: g.items.filter((x) => plain(`${x.name} ${x.desc} ${g.group}`).includes(q)) }))
    .filter((g) => g.items.length);
  const count = groups.reduce((n, g) => n + g.items.length, 0);

  return (
    <section className={`${s.section} ${s.menuSection}`} id="thuc-don">
      <div className={s.wrap}>
        <div className={s.intro}>
          <div>
            <div className={s.eyebrow}>Thực đơn</div>
            <h2>Chọn món yêu thích.</h2>
          </div>
          <p>
            {showPrices ? "Giá đã gồm VAT. " : "Nhắn Zalo hoặc gọi nhà hàng để biết giá. "}
            Món có thể hết theo nguyên liệu trong ngày.
          </p>
        </div>
        <div className={s.menuHead}>
          <div className={s.tabs} role="group" aria-label="Danh mục món ăn">
            {menuTabs.map((t) => (
              <button
                type="button"
                key={t.id}
                className={s.tab}
                aria-pressed={!q && tab === t.id}
                onClick={() => { setQuery(""); setTab(t.id); }}
              >
                {t.label}
              </button>
            ))}
          </div>
          <input
            className={s.search}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm món ăn..."
            aria-label="Tìm món ăn"
          />
        </div>
        {groups.map((g) => (
          <div className={s.menuGroup} key={g.group}>
            <h3>{g.group}</h3>
            <ul className={s.menuList}>
              {g.items.map((x) => (
                <li className={s.menuItem} key={x.name}>
                  <div>
                    <b>{x.name}</b>
                    {x.desc && <p>{x.desc}</p>}
                  </div>
                  {((showUnits && x.unit) || showPrices) && (
                    <div className={s.menuSide}>
                      {showPrices && <span className={s.menuPrice}>{money(x.price)}</span>}
                      {showUnits && x.unit && <small>{x.unit}</small>}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
        {!count && <div className={s.empty}>Không tìm thấy món phù hợp. Hãy thử từ khóa khác.</div>}
        <div className={s.menuFoot}>
          <span className={s.small} role="status">{count} món</span>
          <a className={s.textLink} href="#dat-ban">Đặt bàn để thưởng thức</a>
        </div>
      </div>
    </section>
  );
}
