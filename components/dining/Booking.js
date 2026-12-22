import { info } from "./data";
import { cx } from "./util";
import s from "./dining.module.css";

export default function Booking() {
  return (
    <section className={cx(s.section, s.bookSection)} id="dat-ban">
      <div className={cx(s.wrap, s.book)}>
        <div>
          <div className={s.eyebrow}>Đặt bàn trước</div>
          <h2>Hẹn nhau tại Diamond House.</h2>
          <p>Gọi hoặc nhắn Zalo cho nhà hàng: ngày giờ đến, số khách và món bạn muốn dùng.</p>
          <div className={s.bookActions}>
            <a className={s.btn} href={info.phoneHref}>Gọi {info.phone}</a>
            <a className={cx(s.btn, s.btnOutline)} href={info.zalo} target="_blank" rel="noopener noreferrer">
              Nhắn Zalo
            </a>
          </div>
        </div>
        <div className={s.contactNote}>
          <small>Địa điểm</small>
          <b>Diamond House Resort</b>
          <p>{info.location}</p>
          <p>{info.hours}. {info.lastOrder}.</p>
        </div>
      </div>
    </section>
  );
}
