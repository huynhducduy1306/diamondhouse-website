"use client";

import { useState } from "react";
import { cx } from "./util";
import s from "./dining.module.css";

const links = [
  ["#am-thuc", "Ẩm thực"],
  ["#thuc-don", "Thực đơn"],
  ["#chon-lau", "Tự chọn lẩu"],
  ["#set", "Set 2 người"],
  ["/", "Resort"],
];

export default function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className={s.nav}>
      <div className={cx(s.wrap, s.navInner)}>
        <a className={s.brand} href="#dau-trang" aria-label="Nhà hàng Diamond House">
          <span className={s.diamond} aria-hidden="true" />
          <span><b>DIAMOND HOUSE</b><small>RESTAURANT</small></span>
        </a>
        <button
          type="button"
          className={s.navToggle}
          aria-label={open ? "Đóng menu" : "Mở menu"}
          aria-expanded={open}
          aria-controls="dining-links"
          onClick={() => setOpen(!open)}
        >
          {open ? "×" : "☰"}
        </button>
        <nav id="dining-links" className={cx(s.navLinks, open && s.navOpen)} aria-label="Điều hướng nhà hàng">
          {links.map(([href, label]) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>
          ))}
        </nav>
        <a className={cx(s.btn, s.navBtn)} href="#dat-ban" onClick={() => setOpen(false)}>Đặt bàn</a>
      </div>
    </header>
  );
}
