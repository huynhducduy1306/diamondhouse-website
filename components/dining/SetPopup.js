"use client";

import { useEffect, useRef, useState } from "react";
import { info } from "./data";
import { cx, money } from "./util";
import s from "./dining.module.css";

// Popup xem menu, cùng kiểu với popup ảnh phòng (components/Lightbox.js).
// Dùng <dialog> để trình duyệt tự giữ focus bên trong và đóng bằng phím Esc.
export default function SetPopup({ pkg, mealLabel, onClose, onChoose }) {
  const [index, setIndex] = useState(0);
  const [hint, setHint] = useState("");
  const ref = useRef(null);
  const n = pkg.menus.length;
  const menu = pkg.menus[index];

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      dialog.close();
    };
  }, []);

  const go = (i) => {
    setIndex((i + n) % n);
    setHint("");
  };
  const onKey = (e) => {
    if (e.key === "ArrowLeft") go(index - 1);
    if (e.key === "ArrowRight") go(index + 1);
  };
  const closeOnBackdrop = (e) => e.target === e.currentTarget && onClose();

  // Zalo không nhận sẵn nội dung qua link, nên sao chép câu hỏi để khách dán
  const ask = () => {
    const text = pkg.alaCarte
      ? `Chào Diamond House, mình muốn hỏi ${pkg.name}. Nhà hàng tư vấn giúp mình nhé.`
      : [
          `Chào Diamond House, mình muốn hỏi ${pkg.name}, ${menu.name} (${mealLabel.toLowerCase()}):`,
          ...menu.dishes.map((d) => `- ${d}`),
          "Nhà hàng tư vấn giúp mình nhé.",
        ].join("\n");
    const failed = () => setHint("Chưa sao chép được, bạn nhắn tên set giúp nhà hàng.");
    if (!navigator.clipboard) return failed();
    navigator.clipboard.writeText(text).then(
      () => setHint("Đã sao chép câu hỏi. Dán vào khung chat Zalo."),
      failed
    );
  };

  return (
    <dialog
      ref={ref}
      className={s.popup}
      aria-label={pkg.name}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onKeyDown={onKey}
    >
      <div className={s.popHead}>
        <span className={s.popTitle}>{pkg.name}</span>
        <span className={s.popCount}>{index + 1} / {n}</span>
        <button type="button" className={s.popClose} onClick={onClose} aria-label="Đóng">✕</button>
      </div>

      <div className={s.popStage} onClick={closeOnBackdrop}>
        <button type="button" className={cx(s.popNav, s.popPrev)} onClick={() => go(index - 1)} aria-label="Menu trước">‹</button>
        <div className={s.popCard} key={menu.name}>
          <img src={menu.image || pkg.image} alt="" />
          <div className={s.popBody}>
            <div aria-live="polite">
              <h3>{menu.name}</h3>
              <p className={s.popPrice}>
                {pkg.price ? `${money(pkg.price)} ${pkg.unit}` : pkg.alaCarte ? "Gọi món lẻ" : "Liên hệ để biết giá"}
              </p>
              <ul>{menu.dishes.map((d) => <li key={d}>{d}</li>)}</ul>
            </div>
            <div className={s.popActions}>
              <button type="button" className={s.btn} onClick={() => onChoose(pkg, index)}>{pkg.alaCarte ? "Đặt bàn" : `Đặt ${menu.name}`}</button>
              <a className={cx(s.btn, s.btnOutline)} href={info.zalo} target="_blank" rel="noopener noreferrer" onClick={ask}>
                Hỏi qua Zalo
              </a>
            </div>
            <p className={s.small} role="status">{hint}</p>
          </div>
        </div>
        <button type="button" className={cx(s.popNav, s.popNext)} onClick={() => go(index + 1)} aria-label="Menu sau">›</button>
      </div>

      <div className={s.popTabs}>
        {pkg.menus.map((m, i) => (
          <button type="button" key={m.name} className={s.popTab} aria-pressed={i === index} onClick={() => go(i)}>
            {m.name}
          </button>
        ))}
      </div>
    </dialog>
  );
}
