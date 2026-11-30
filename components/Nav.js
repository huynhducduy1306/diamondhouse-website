"use client";

import { useEffect, useState } from "react";
import { nav, contact } from "../lib/data";

export default function Nav() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={"site-head" + (solid || open ? " solid" : "")}>
      <div className="topbar">Nghỉ ngơi · Chậm lại · Tận hưởng</div>
      <nav className="nav">
        <a href="#top" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-name">Diamond House</span>
          <span className="brand-sub">Resort · Mũi Né</span>
        </a>
        <div className={"nav-links" + (open ? " open" : "")}>
          {nav.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
          <a href={contact.zalo} target="_blank" rel="noopener noreferrer" className="btn nav-mobile-cta">
            Đặt phòng qua Zalo
          </a>
        </div>
        <a href={contact.zalo} target="_blank" rel="noopener noreferrer" className="btn btn-sm nav-cta">
          Đặt phòng
        </a>
        <button
          className={"burger" + (open ? " open" : "")}
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Đóng menu" : "Mở menu"}
          aria-expanded={open}
        >
          <span />
          <span />
        </button>
      </nav>
    </header>
  );
}
