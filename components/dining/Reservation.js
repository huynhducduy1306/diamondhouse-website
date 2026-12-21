"use client";

import { useState, useEffect } from "react";
import { info } from "./data";

// Website chưa có backend, nên form đặt bàn soạn sẵn nội dung rồi gửi qua
// Zalo hoặc email. Khi có Web Vận hành, thay phần gửi bằng API
// tạo bản ghi `reservations` để đặt bàn hiện thẳng trên sơ đồ bàn.

const today = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

const outletLabel = { bbq: "BBQ nướng", lau: "Lẩu Tứ Xuyên", undecided: "Chưa chọn, tư vấn giúp" };

export default function Reservation() {
  const [form, setForm] = useState({
    name: "", phone: "", date: "", time: "18:30", pax: 4,
    outlet: "bbq", room: "", note: "",
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const [minDate, setMinDate] = useState(undefined);

  // Trang được build tĩnh, nên ngày hôm nay phải lấy trên trình duyệt.
  useEffect(() => {
    const t = today();
    setMinDate(t);
    setForm((f) => ({ ...f, date: f.date || t }));
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Nhập tên người đặt.";
    if (!/^[0-9+\s.]{9,15}$/.test(form.phone.trim())) e.phone = "Nhập số điện thoại hợp lệ, ví dụ 0912 345 678.";
    if (!form.date || form.date < today()) e.date = "Chọn ngày từ hôm nay trở đi.";
    if (!form.time) e.time = "Chọn giờ đến.";
    const pax = Number(form.pax);
    if (!Number.isInteger(pax) || pax < 1 || pax > 60) e.pax = "Số khách từ 1 đến 60.";
    return e;
  };

  const buildMessage = () => {
    const [y, m, d] = form.date.split("-");
    return [
      "ĐẶT BÀN – Ẩm thực Diamond House",
      `Tên: ${form.name.trim()}`,
      `Điện thoại: ${form.phone.trim()}`,
      `Ngày: ${d}/${m}/${y} · Giờ: ${form.time}`,
      `Số khách: ${form.pax}`,
      `Nhà hàng: ${outletLabel[form.outlet]}`,
      form.room.trim() && `Khách lưu trú – phòng: ${form.room.trim()}`,
      form.note.trim() && `Ghi chú: ${form.note.trim()}`,
    ].filter(Boolean).join("\n");
  };

  const onSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    setCopied(false);
    if (Object.keys(errs).length) {
      setMessage("");
      return;
    }
    setMessage(buildMessage());
  };

  const copyAndOpenZalo = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
    } catch {
      setCopied(false);
    }
    window.open(info.zalo, "_blank", "noopener,noreferrer");
  };

  const mailHref = message
    ? `mailto:${info.email}?subject=${encodeURIComponent("Đặt bàn – Ẩm thực Diamond House")}&body=${encodeURIComponent(message)}`
    : "#";

  const field = (id, label, input, hint) => (
    <div className={"dn-field" + (errors[id] ? " invalid" : "")}>
      <label htmlFor={`rs-${id}`}>{label}</label>
      {input}
      {errors[id] ? <span className="dn-err" id={`rs-${id}-err`}>{errors[id]}</span> : hint && <span className="dn-hint">{hint}</span>}
    </div>
  );
  const aria = (id) => ({ id: `rs-${id}`, "aria-invalid": !!errors[id], "aria-describedby": errors[id] ? `rs-${id}-err` : undefined });

  return (
    <section id="dat-ban" className="cta">
      <div className="section-inner cta-inner">
        <div>
          <div className="intro-label">Đặt bàn</div>
          <h2 style={{ marginTop: 18 }}>
            Giữ bàn
            <br />
            cho tối nay.
          </h2>
          <p className="cta-copy">
            Điền thông tin, bấm <b>Soạn yêu cầu</b>, rồi gửi cho nhà hàng qua Zalo
            hoặc email. Nhà hàng sẽ gọi lại xác nhận. Cần gấp, gọi{" "}
            <a href={info.phoneHref} className="dn-link">{info.phone}</a>.
          </p>
          <div className="contact-list" style={{ marginTop: 36 }}>
            <div className="contact-row"><span>Giờ phục vụ</span><span>{info.hours}</span></div>
            <div className="contact-row"><span>Món cuối</span><span>{info.lastOrder.replace("Nhận món cuối lúc ", "")}</span></div>
            <div className="contact-row"><span>Vị trí</span><span className="dn-right">{info.location}</span></div>
          </div>
        </div>

        <form className="dn-form" onSubmit={onSubmit} noValidate>
          <div className="dn-form-grid">
            {field("name", "Tên người đặt", <input {...aria("name")} value={form.name} onChange={set("name")} autoComplete="name" />)}
            {field("phone", "Số điện thoại", <input {...aria("phone")} value={form.phone} onChange={set("phone")} inputMode="tel" autoComplete="tel" />)}
            {field("date", "Ngày", <input {...aria("date")} type="date" min={minDate} value={form.date} onChange={set("date")} />)}
            {field("time", "Giờ đến", <input {...aria("time")} type="time" min={info.openTime} max={info.lastOrderTime} step="900" value={form.time} onChange={set("time")} />)}
            {field("pax", "Số khách", <input {...aria("pax")} type="number" min="1" max="60" value={form.pax} onChange={set("pax")} />, "Từ 12 khách nhà hàng sẽ chuẩn bị khu riêng.")}
            {field("room", "Số phòng (khách lưu trú)", <input {...aria("room")} value={form.room} onChange={set("room")} placeholder="Không bắt buộc" />)}
          </div>

          <fieldset className="dn-outlet-pick">
            <legend>Nhà hàng</legend>
            {Object.entries(outletLabel).map(([k, v]) => (
              <label key={k} className={"dn-radio" + (form.outlet === k ? " on" : "")}>
                <input type="radio" name="outlet" value={k} checked={form.outlet === k} onChange={set("outlet")} />
                {v}
              </label>
            ))}
          </fieldset>

          {field("note", "Ghi chú", <textarea {...aria("note")} rows={3} value={form.note} onChange={set("note")} placeholder="Ví dụ: có trẻ nhỏ, cần ghế em bé, sinh nhật…" />)}

          <button type="submit" className="cta-btn dn-submit">Soạn yêu cầu đặt bàn</button>

          {message && (
            <div className="dn-result" role="status">
              <div className="dn-result-head">Yêu cầu của bạn</div>
              <pre>{message}</pre>
              <div className="dn-result-actions">
                <button type="button" className="cta-btn dn-btn-solid" onClick={copyAndOpenZalo}>Sao chép &amp; mở Zalo</button>
                <a className="cta-btn" href={mailHref}>Gửi email</a>
              </div>
              <p className="dn-hint">
                {copied
                  ? "Đã sao chép. Dán vào khung chat Zalo của nhà hàng rồi gửi."
                  : "Bấm Sao chép & mở Zalo, sau đó dán nội dung vào khung chat."}
              </p>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}
