"use client";

import { useEffect, useRef, useState } from "react";
import Header from "./Header";
import MenuList from "./MenuList";
import PotBuilder from "./PotBuilder";
import Booking from "./Booking";
import { info, outlets, menu, showPrices, illustrativePhotos } from "./data";
import { money, cx } from "./util";
import s from "./dining.module.css";

const sets = menu.set.flatMap((g) => g.items).filter((x) => x.name.startsWith("Set"));
const capital = (t) => t.charAt(0).toUpperCase() + t.slice(1);

// "Như set 1, thêm ..." được trải ra thành danh sách đầy đủ
const dishes = (x) => {
  const list = x.desc.split(", ");
  return (list[0] === "Như set 1" ? [...list.slice(1), ...sets[0].desc.split(", ")] : list).map(capital);
};

export default function Dining() {
  const [tab, setTab] = useState("topping");
  // Lựa chọn từ nồi lẩu hoặc set, chuyển vào form đặt bàn
  const [pick, setPick] = useState(null);
  const [toast, setToast] = useState("");
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const notify = (text) => {
    setToast(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(""), 2800);
  };

  const choose = (text, type, guests) => {
    setPick({ text, type, guests });
    document.getElementById("dat-ban").scrollIntoView();
    notify("Đã thêm lựa chọn vào form đặt bàn");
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
                    {o.id === "lau" ? (
                      <a className={s.textLink} href="#chon-lau">Thiết kế nồi lẩu</a>
                    ) : (
                      <a className={s.textLink} href="#thuc-don" onClick={() => setTab("topping")}>Xem món nướng</a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <MenuList tab={tab} setTab={setTab} />
        <PotBuilder onChoose={choose} />

        <section className={s.section} id="set">
          <div className={s.wrap}>
            <div className={s.intro}>
              <div>
                <div className={s.eyebrow}>Set dùng chung</div>
                <h2>Sum vầy quanh bàn.</h2>
              </div>
              <p>Ba set cho hai người. Nhóm đông hơn có thể gọi thêm món lẻ hoặc ghi yêu cầu khi đặt bàn.</p>
            </div>
            <div className={s.sets}>
              {sets.map((x) => (
                <article className={s.set} key={x.name}>
                  <span className={s.setPeople}>2 người</span>
                  <h3>{x.name}</h3>
                  <ul>{dishes(x).map((d) => <li key={d}>{d}</li>)}</ul>
                  {showPrices && <div className={s.setPrice}>{money(x.price)} <small>/ set</small></div>}
                  <button
                    type="button"
                    className={cx(s.btn, s.btnOutline)}
                    onClick={() => choose(`${x.name} (2 người)`, x.name.includes("lẩu") ? "lau" : "bbq", 2)}
                  >
                    Chọn set này
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>

        <Booking pick={pick} notify={notify} />
      </main>

      <footer className={s.footer}>
        <div className={cx(s.wrap, s.footerInner)}>
          <a className={s.brand} href="#dau-trang">
            <span className={s.diamond} aria-hidden="true" />
            <span><b>DIAMOND HOUSE</b><small>RESTAURANT</small></span>
          </a>
          <p>© 2026 Diamond House Resort</p>
          <div className={s.footerLinks}>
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
