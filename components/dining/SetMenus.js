"use client";

import { useState } from "react";
import { info, illustrativePhotos } from "./data";
import { setGroups, packages, choiceId } from "./sets";
import { cx, money } from "./util";
import s from "./dining.module.css";

export default function SetMenus({ onChoose, notify }) {
  const [active, setActive] = useState(packages[0].id);
  const pkg = packages.find((p) => p.id === active);

  // Zalo không nhận sẵn nội dung qua link, nên sao chép câu hỏi để khách dán
  const ask = (menu) => {
    const text = [
      `Chào Diamond House, mình muốn hỏi ${pkg.name}, ${menu.name}:`,
      ...menu.dishes.map((d) => `- ${d}`),
      "Nhà hàng tư vấn giúp mình nhé.",
    ].join("\n");
    navigator.clipboard?.writeText(text).then(
      () => notify("Đã sao chép câu hỏi. Dán vào khung chat Zalo."),
      () => notify("Chưa sao chép được, bạn nhắn tên set giúp nhà hàng.")
    );
  };

  return (
    <section className={cx(s.section, s.setSection)} id="set-menu">
      <div className={s.wrap}>
        <div className={s.intro}>
          <div>
            <div className={s.eyebrow}>Set menu</div>
            <h2>Chọn set, khỏi lo gọi món.</h2>
          </div>
          <p>Set trưa cho bữa cơm nhà. Party hải sản cho tiệc trưa hoặc tối.</p>
        </div>

        <div className={s.setPicker}>
          {setGroups.map((g) => (
            <div key={g.id} role="group" aria-labelledby={`set-${g.id}`}>
              <span className={s.setLabel} id={`set-${g.id}`}>{g.label}</span>
              <div className={s.tabs}>
                {g.packages.map((p) => (
                  <button
                    type="button"
                    key={p.id}
                    className={s.setTab}
                    aria-pressed={p.id === active}
                    onClick={() => setActive(p.id)}
                  >
                    {p.tab}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className={s.setSummary} role="status">
          <h3>{pkg.name}</h3>
          <p className={s.setPrice}>
            {pkg.price ? <>{money(pkg.price)} <small>{pkg.unit}</small></> : "Liên hệ để biết giá"}
          </p>
          <p>{pkg.lunchOnly ? "Phục vụ bữa trưa." : "Phục vụ bữa trưa và bữa tối."} {pkg.note}</p>
        </div>

        <div className={cx(s.setCards, pkg.menus.length === 2 && s.setCardsTwo)}>
          {pkg.menus.map((m, i) => (
            <article className={s.setCard} key={`${pkg.id}-${m.name}`}>
              {m.image && (
                <img
                  src={m.image}
                  alt={`${pkg.name}, ${m.name}${illustrativePhotos ? " (ảnh minh họa)" : ""}`}
                  loading="lazy"
                  width="600"
                  height="480"
                />
              )}
              <h4>{m.name}</h4>
              <ul>{m.dishes.map((d) => <li key={d}>{d}</li>)}</ul>
              <div className={s.setActions}>
                <a className={s.btn} href="#dat-ban" onClick={() => onChoose(choiceId(pkg, i))}>
                  Đặt {m.name}
                </a>
                <a
                  className={cx(s.btn, s.btnOutline)}
                  href={info.zalo}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => ask(m)}
                >
                  Hỏi qua Zalo
                </a>
              </div>
            </article>
          ))}
        </div>
        <p className={s.setFoot}>
          Bấm "Hỏi qua Zalo", câu hỏi được sao chép sẵn để bạn dán vào khung chat. Hoặc gọi{" "}
          <a href={info.phoneHref}>{info.phone}</a>.
        </p>
      </div>
    </section>
  );
}
