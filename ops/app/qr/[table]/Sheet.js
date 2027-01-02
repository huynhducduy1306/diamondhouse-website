"use client";

import { useEffect, useRef } from "react";
import s from "./menu.module.css";

// Bảng trượt từ dưới lên. Dùng <dialog> để có sẵn phím Esc và giữ focus bên trong.
export default function Sheet({ open, onClose, title, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);
  return (
    <dialog ref={ref} className={s.sheet} aria-label={title} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => e.target === ref.current && onClose()}>
      <div className={s.sheetIn}>
        <div className={s.sheetHead}>
          <h2>{title}</h2>
          <button onClick={onClose}>Đóng</button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
