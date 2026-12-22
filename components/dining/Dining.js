"use client";

import { useEffect, useRef, useState } from "react";
import Header from "./Header";
import SetMenus from "./SetMenus";
import MenuList from "./MenuList";
import Booking from "./Booking";
import { info, outlets, illustrativePhotos } from "./data";
import { findChoice } from "./sets";
import { cx } from "./util";
import s from "./dining.module.css";

export default function Dining() {
  const [tab, setTab] = useState("topping");
  // Món hoặc set đang chọn trong form. meal chỉ có khi khách bấm đặt từ mục Set menu.
  const [pick, setPick] = useState({ choice: "both", meal: null });
  const [toast, setToast] = useState("");
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Khách chọn set ở trang chủ: /am-thuc?set=party-250:0&bua=toi#dat-ban
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const choice = query.get("set") || "";
    if (findChoice(choice)?.menu) setPick({ choice, meal: query.get("bua") });
  }, []);

  const notify = (text) => {
    setToast(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(""), 2800);
  };

  return (
    <div className={s.page}>
      <Header />
      <main>
        <section className={s.hero} id="dau-trang">
          <picture>
            <source media="(max-width: 760px)" srcSet="/images/dining/hero-sm.webp" />
            <img className={s.heroImg} src="/images/dining/hero.webp" alt="" fetchPriority="high" />
          </picture>
          <div className={cx(s.wrap, s.heroInner)}>
            <div className={s.eyebrow}>Diamond House Resort · Mũi Né</div>
            <h1>
              BBQ &amp; Lẩu <em>Tứ Xuyên.</em>
            </h1>
            <p>
              Hương khói từ bếp nướng, vị cay tê đặc trưng của lẩu Tứ Xuyên. Một bữa ăn đáng nhớ bên
              những người bạn yêu thương.
            </p>
            <div className={s.heroActions}>
              <a className={cx(s.btn, s.btnHot)} href="#thuc-don">Khám phá thực đơn</a>
              <a className={cx(s.btn, s.btnGhost)} href="#dat-ban">Đặt bàn trước</a>
            </div>
            {illustrativePhotos && <span className={s.heroCaption}>Hình ảnh minh họa</span>}
          </div>
        </section>

        <section className={s.infoStrip} aria-label="Thông tin nhà hàng">
          <div className={cx(s.wrap, s.infoGrid)}>
            <div><span>Giờ phục vụ</span><b>{info.hours}</b></div>
            <div><span>Địa điểm</span><b>115A Võ Nguyên Giáp, Mũi Né</b></div>
            <div><span>Gọi đặt bàn</span><b><a href={info.phoneHref}>{info.phone}</a></b></div>
          </div>
        </section>

        <section className={s.section} id="am-thuc">
          <div className={s.wrap}>
            <div className={s.intro}>
              <div>
                <div className={s.eyebrow}>Ẩm thực tại Diamond House</div>
                <h2>Hai phong vị, một bàn tiệc.</h2>
              </div>
              <p>Chọn món nướng thơm lừng hay một nồi lẩu sôi đầy hương vị theo sở thích của bạn.</p>
            </div>
            <div className={s.concepts}>
              {outlets.map((o) => (
                <article className={s.concept} key={o.id}>
                  <img
                    src={o.image}
                    alt={illustrativePhotos ? `${o.name} (ảnh minh họa)` : o.name}
                    loading="lazy"
                    width="886"
                    height="886"
                  />
                  <div className={s.conceptBody}>
                    <h3>{o.name}</h3>
                    <p>{o.tagline}</p>
                    <ul>{o.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
                    <a className={s.textLink} href="#thuc-don" onClick={() => setTab("topping")}>
                      {o.id === "lau" ? "Xem món nhúng lẩu" : "Xem món nướng"}
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <SetMenus onChoose={(choice, meal) => setPick({ choice, meal })} />

        <MenuList tab={tab} setTab={setTab} />

        <Booking pick={pick} setPick={setPick} notify={notify} />
      </main>

      <footer className={s.footer}>
        <div className={cx(s.wrap, s.footerInner)}>
          <a className={s.brand} href="#dau-trang">
            <span className={s.diamond} aria-hidden="true" />
            <span><b>DIAMOND HOUSE</b><small>RESTAURANT</small></span>
          </a>
          <p>© 2026 Diamond House Resort</p>
          <div className={s.footerLinks}>
            <a href="#set-menu">Set menu</a>
            <a href="#thuc-don">Thực đơn</a>
            <a href="#dat-ban">Đặt bàn</a>
            <a href="/">Về trang resort</a>
          </div>
        </div>
      </footer>

      <div className={cx(s.toast, toast && s.toastShow)} role="status">{toast}</div>
    </div>
  );
}
