"use client";

import { useEffect, useRef, useState } from "react";
import { info, notes } from "./data";
import { meals, setGroups, choiceId, findChoice, lunchHours } from "./sets";
import { cx, money } from "./util";
import s from "./dining.module.css";

// Website chưa có backend: form soạn sẵn nội dung để khách tự gửi qua Zalo hoặc email.

const types = { both: "BBQ & Lẩu, tư vấn giúp", bbq: "BBQ nướng", lau: "Lẩu Tứ Xuyên" };

// Ngày giờ hiện tại theo giờ Việt Nam, dạng "2026-12-22 18:30"
const nowVN = () =>
  new Date().toLocaleString("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" }).slice(0, 16);

export default function Booking({ pick, setPick, notify }) {
  const [form, setForm] = useState({
    name: "", phone: "", date: "", time: "18:30", guests: "4", room: "", note: "",
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [minDate, setMinDate] = useState(undefined);
  const formRef = useRef(null);
  const textRef = useRef(null);

  // Trang build tĩnh nên ngày hôm nay phải lấy trên trình duyệt
  useEffect(() => {
    const today = nowVN().slice(0, 10);
    setMinDate(today);
    setForm((f) => ({ ...f, date: f.date || today }));
  }, []);

  useEffect(() => {
    if (message) textRef.current?.scrollIntoView({ block: "center" });
  }, [message]);

  const { choice } = pick;
  const picked = findChoice(choice); // null khi khách gọi món lẻ
  const lunchOnly = !!picked?.pkg.lunchOnly;
  const openTime = lunchOnly ? lunchHours.from : info.openTime;
  const lastTime = lunchOnly ? lunchHours.to : info.lastOrderTime;

  // Đặt set từ bữa nào thì giờ trong form chuyển về bữa đó; set trưa luôn là giờ trưa
  useEffect(() => {
    setMessage("");
    setErrors({});
    const meal = meals.find((m) => m.id === (lunchOnly ? "trua" : pick.meal));
    if (!meal) return;
    const isLunch = (t) => t >= lunchHours.from && t <= lunchHours.to;
    const fits = (t) => (meal.id === "trua" ? isLunch(t) : t >= "17:00");
    setForm((f) => (fits(f.time) ? f : { ...f, time: meal.suggest }));
  }, [pick, lunchOnly]);

  const set = (key) => (e) => {
    setMessage("");
    setErrors((x) => ({ ...x, [key]: undefined }));
    setForm((f) => ({ ...f, [key]: e.target.value }));
  };

  const validate = () => {
    const e = {};
    const [today, now] = nowVN().split(" ");
    const digits = form.phone.replace(/\D/g, "");
    const guests = Number(form.guests);
    if (!form.name.trim()) e.name = "Nhập họ và tên.";
    if (!/^[+0-9() .-]+$/.test(form.phone.trim()) || digits.length < 9 || digits.length > 15)
      e.phone = "Nhập số điện thoại hợp lệ, ví dụ 0912 345 678.";
    if (!form.date || form.date < today) e.date = "Chọn ngày từ hôm nay trở đi.";
    if (!form.time || form.time < openTime || form.time > lastTime)
      e.time = `${lunchOnly ? "Set này phục vụ bữa trưa. " : ""}Chọn giờ từ ${openTime} đến ${lastTime}.`;
    else if (form.date === today && form.time <= now) e.time = "Giờ này đã qua, chọn giờ khác.";
    if (!Number.isInteger(guests) || guests < 1 || guests > 100) e.guests = "Số khách từ 1 đến 100.";
    else if (picked && guests < picked.pkg.minGuests)
      e.guests = `Set này áp dụng từ ${picked.pkg.minGuests} khách.`;
    return e;
  };

  const submit = (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) {
      formRef.current.elements[first].focus();
      return;
    }
    setMessage(
      [
        "YÊU CẦU ĐẶT BÀN - NHÀ HÀNG DIAMOND HOUSE",
        `Họ tên: ${form.name.trim()}`,
        `Điện thoại: ${form.phone.trim()}`,
        `Ngày đến: ${form.date.split("-").reverse().join("/")}`,
        `Giờ đến: ${form.time}`,
        `Số khách: ${form.guests}`,
        form.room.trim() && `Phòng đang ở: ${form.room.trim()}`,
        ...(picked
          ? [
              `Set menu: ${picked.pkg.name}, ${picked.menu.name}`,
              `Giá: ${picked.pkg.price ? `${money(picked.pkg.price)} ${picked.pkg.unit}`.trim() : "nhờ nhà hàng báo giá"}`,
              `Món: ${picked.menu.dishes.join(", ")}`,
            ]
          : [`Trải nghiệm: ${types[choice]}`]),
        form.note.trim() && `Yêu cầu: ${form.note.trim()}`,
      ].filter(Boolean).join("\n")
    );
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      notify("Đã sao chép. Dán vào khung chat Zalo rồi gửi.");
    } catch {
      textRef.current?.select();
      notify("Chưa sao chép được, hãy tự chọn và sao chép nội dung.");
    }
  };

  const field = (key, label, props) => (
    <div className={s.field}>
      <label htmlFor={`bk-${key}`}>{label}</label>
      <input
        id={`bk-${key}`}
        name={key}
        value={form[key]}
        onChange={set(key)}
        aria-invalid={!!errors[key]}
        aria-describedby={errors[key] ? `bk-${key}-err` : undefined}
        {...props}
      />
      {errors[key] && <span className={s.error} id={`bk-${key}-err`}>{errors[key]}</span>}
    </div>
  );

  return (
    <section className={cx(s.section, s.bookSection)} id="dat-ban">
      <div className={cx(s.wrap, s.book)}>
        <div className={s.bookCopy}>
          <div className={s.eyebrow}>Đặt bàn trước</div>
          <h2>Hẹn nhau tại Diamond House.</h2>
          <p>
            Điền thông tin, bấm tạo nội dung, rồi gửi cho nhà hàng qua Zalo hoặc email. Nhà hàng sẽ
            liên hệ lại để xác nhận bàn. Cần gấp, gọi <a href={info.phoneHref}>{info.phone}</a>.
          </p>
          <div className={s.contactNote}>
            <small>Địa điểm</small>
            <b>Diamond House Resort</b>
            <p>{info.location}</p>
            <p>{info.hours}. {info.lastOrder}.</p>
          </div>
          {notes.map((n) => (
            <div className={s.contactNote} key={n.title}>
              <small>{n.title}</small>
              <p>{n.desc}</p>
            </div>
          ))}
        </div>
        <div className={s.bookForm}>
          <h3>Thông tin đặt bàn</h3>
          <form ref={formRef} onSubmit={submit} noValidate>
            <div className={s.formGrid}>
              {field("name", "Họ và tên *", { autoComplete: "name", maxLength: 80 })}
              {field("phone", "Số điện thoại *", { type: "tel", autoComplete: "tel", maxLength: 20 })}
              {field("date", "Ngày đến *", { type: "date", min: minDate })}
              {field("time", "Giờ đến *", { type: "time", min: openTime, max: lastTime })}
              {field("guests", "Số khách *", { type: "number", min: 1, max: 100 })}
              {field("room", "Số phòng (nếu đang ở resort)", { maxLength: 20 })}
              <div className={cx(s.field, s.wide)}>
                <label htmlFor="bk-type">Món hoặc set menu</label>
                <select id="bk-type" value={choice} onChange={(e) => setPick({ choice: e.target.value, meal: null })}>
                  <optgroup label="Gọi món">
                    {Object.entries(types).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </optgroup>
                  {setGroups.map((g) => (
                    <optgroup label={g.label} key={g.id}>
                      {g.packages.flatMap((p) =>
                        p.menus.map((m, i) => (
                          <option key={choiceId(p, i)} value={choiceId(p, i)}>{p.name}, {m.name}</option>
                        ))
                      )}
                    </optgroup>
                  ))}
                </select>
              </div>
              <div className={cx(s.field, s.wide)}>
                <label htmlFor="bk-note">Yêu cầu thêm</label>
                <textarea
                  id="bk-note"
                  maxLength={500}
                  value={form.note}
                  onChange={set("note")}
                  placeholder="Dị ứng thực phẩm, trẻ em, tiệc sinh nhật..."
                />
              </div>
            </div>
            <button className={s.btn} type="submit">Tạo nội dung đặt bàn</button>
          </form>
          {message && (
            <div className={s.result}>
              <h4>Nội dung đã sẵn sàng</h4>
              <p className={s.small}>Yêu cầu chưa được gửi. Sao chép, mở Zalo và dán vào khung chat.</p>
              <textarea ref={textRef} readOnly value={message} aria-label="Nội dung đặt bàn" />
              <div className={s.resultActions}>
                <button type="button" className={s.btn} onClick={copy}>Sao chép nội dung</button>
                <a className={cx(s.btn, s.btnOutline)} href={info.zalo} target="_blank" rel="noopener noreferrer">Mở Zalo</a>
                <a
                  className={cx(s.btn, s.btnOutline)}
                  href={`mailto:${info.email}?subject=${encodeURIComponent("Đặt bàn nhà hàng Diamond House")}&body=${encodeURIComponent(message)}`}
                >
                  Gửi email
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
