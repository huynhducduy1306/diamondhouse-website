import Nav from "../components/Nav";
import Rooms from "../components/Rooms";
import Gallery from "../components/Gallery";
import Reveal from "../components/Reveal";
import HeroVideo from "../components/HeroVideo";
import { Img, Icon } from "../components/ui";
import { contact, amenities, rooms } from "../lib/data";

const ext = { target: "_blank", rel: "noopener noreferrer" };

export default function Home() {
  return (
    <>
      <Reveal />
      <Nav />

      <main id="top">
        {/* HERO */}
        <section className="hero">
          <HeroVideo />
          <div className="hero-shade" />
          <div className="wrap hero-inner">
            <div className="eyebrow light">Riêng tư · Gần gũi · Nguyên bản</div>
            <h1>
              Một khoảng nghỉ
              <br />
              giữa thiên nhiên
              <br />
              <em>Mũi Né</em>
            </h1>
            <p>
              Những căn Dome độc lập giữa vườn dừa, hồ bơi Organic lọc tự nhiên và nhịp sống chậm rãi
              — dành cho kỳ nghỉ bên người thương, gia đình và bạn bè.
            </p>
            <div className="hero-ctas">
              <a href={contact.zalo} {...ext} className="btn">
                Đặt phòng qua Zalo
              </a>
              <a href="#rooms" className="btn btn-ghost">
                Xem các căn Dome
              </a>
            </div>
          </div>
        </section>

        {/* FEATURE STRIP */}
        <section className="strip">
          <div className="wrap strip-grid">
            {[
              ["dome", "45 căn Dome", "Riêng tư, độc lập"],
              ["leaf", "Hồ bơi Organic", "Lọc tự nhiên 24/7"],
              ["bell", "Lễ tân 24/7", "Luôn sẵn sàng hỗ trợ"],
              ["pin", "Mũi Né", "115A Võ Nguyên Giáp"],
            ].map(([icon, t, s]) => (
              <div className="strip-item" key={t}>
                <Icon name={icon} size={26} />
                <div>
                  <div className="strip-title">{t}</div>
                  <div className="strip-sub">{s}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* INTRO SPLIT */}
        <section id="experience" className="split">
          <div className="wrap split-grid">
            <div className="split-copy reveal">
              <div className="eyebrow">Không chỉ là một chuyến đi</div>
              <h2>Nơi bạn thật sự được nghỉ ngơi</h2>
              <div className="rule left" />
              <p>
                Diamond House được tạo nên với mong muốn mang đến một kỳ nghỉ gần gũi thiên nhiên. Thức dậy
                trong mái vòm sáng dịu, bước ra là cỏ xanh, hàng dừa và mặt hồ phẳng lặng.
              </p>
              <p>
                Hồ bơi Organic dùng hệ thống lọc đa tầng với than hoạt tính, san hô, cát sỏi và mảng sinh thái
                cây xanh, sau đó được xử lý bằng tia UV trước khi tuần hoàn trở lại hồ — vận hành liên tục 24/7.
              </p>
              <a href="#rooms" className="btn">
                Khám phá phòng nghỉ
              </a>
            </div>
            <div className="split-media reveal">
              <Img name="pool-reflect" alt="Hồ bơi Organic soi bóng hàng dừa" sizes="(max-width: 900px) 100vw, 55vw" />
            </div>
          </div>
        </section>

        {/* AMENITIES */}
        <section id="amenities" className="amen">
          <div className="wrap">
            <div className="section-head reveal">
              <h2>Mọi thứ cho một kỳ nghỉ trọn vẹn</h2>
              <div className="rule" />
            </div>
            <div className="amen-grid">
              {amenities.map((a, i) => (
                <div className="amen-item reveal" key={a.title} style={{ transitionDelay: `${i * 60}ms` }}>
                  <Icon name={a.icon} size={34} />
                  <div className="amen-title">{a.title}</div>
                  <div className="amen-sub">{a.sub}</div>
                </div>
              ))}
            </div>
            <p className="amen-note reveal">
              Nhịp sống chậm, không gian riêng.
              <br />
              Vì kỳ nghỉ của bạn đáng được tận hưởng trọn vẹn.
            </p>
          </div>
        </section>

        <Rooms />

        {/* FOR WHOM — split reversed */}
        <section className="split split-rev">
          <div className="split-full">
            <div className="split-media reveal">
              <Img name="dome-palms" alt="Căn Dome giữa hàng dừa" sizes="(max-width: 900px) 100vw, 50vw" />
            </div>
            <div className="split-copy reveal">
              <div className="eyebrow">Dành cho những chuyến đi ý nghĩa</div>
              <h2>
                Cho cặp đôi, gia đình
                <br />& những người bạn thân
              </h2>
              <div className="rule left" />
              <ul className="checks">
                {[
                  "Cặp đôi tìm một góc riêng để nghỉ ngơi bên nhau",
                  "Gia đình có trẻ nhỏ cần không gian rộng, an toàn",
                  "Nhóm bạn muốn ở chung một căn, cùng hồ bơi, cùng bữa tối",
                  "Người làm việc từ xa cần wifi ổn định và sự yên tĩnh",
                ].map((t) => (
                  <li key={t}>
                    <Icon name="check" size={16} />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* DINING */}
        <section id="dining" className="feature">
          <picture>
            <source media="(max-width: 760px)" srcSet="/images/dining/hero-sm.webp" />
            <img src="/images/dining/hero.webp" alt="Lẩu Tứ Xuyên hai ngăn và bếp nướng BBQ" className="feature-img" loading="lazy" />
          </picture>
          <div className="feature-shade" />
          <div className="wrap feature-inner reveal">
            <div className="eyebrow light">Ẩm thực</div>
            <h2>Bữa tối dưới bầu trời Mũi Né</h2>
            <p>
              Thực đơn theo mùa từ nguyên liệu địa phương, phục vụ từ 7:00 đến 22:00 — trong nhà hàng kính
              thoáng sáng hoặc ngoài sân khi gió biển lên.
            </p>
            <div className="hero-ctas">
              <a href="/am-thuc#thuc-don" className="btn">Xem thực đơn</a>
              <a href="/am-thuc#dat-ban" className="btn btn-ghost">Đặt bàn</a>
            </div>
          </div>
        </section>

        {/* EVENTS */}
        <section className="events">
          <div className="wrap events-grid">
            <div className="events-media reveal">
              <Img name="event-aisle" alt="Lễ cưới ngoài trời trên bãi cỏ Diamond House" className="e1" sizes="(max-width: 900px) 70vw, 35vw" />
              <Img name="event-table" alt="Bàn tiệc trang trí hoa" className="e2" sizes="(max-width: 900px) 60vw, 30vw" />
            </div>
            <div className="split-copy reveal">
              <div className="eyebrow">Sự kiện riêng</div>
              <h2>Tiệc cưới thân mật & họp mặt gia đình</h2>
              <div className="rule left" />
              <p>
                Bãi cỏ rộng, hồ bơi và những dãy Dome trắng tạo nên khung cảnh riêng cho lễ cưới nhỏ, sinh nhật
                hay buổi họp mặt. Đội ngũ Diamond House đồng hành cùng bạn từ lúc lên ý tưởng.
              </p>
              <a href={contact.zalo} {...ext} className="btn btn-outline">
                Trao đổi về sự kiện
              </a>
            </div>
          </div>
        </section>

        <Gallery />

        {/* FINAL CTA */}
        <section className="cta">
          <div className="wrap cta-grid">
            <div className="cta-main reveal">
              <h2>Kỳ nghỉ của bạn bắt đầu từ đây</h2>
              <div className="rule" />
              <p>
                Nhắn Zalo hoặc gọi trực tiếp để được tư vấn căn phù hợp
                <br />
                và nhận giá tốt nhất cho ngày bạn muốn đến.
              </p>
              <div className="cta-btns">
                <a href={contact.zalo} {...ext} className="btn">
                  Đặt phòng qua Zalo
                </a>
              </div>
              <div className="cta-phones">
                {contact.phones.map((g) => (
                  <div className="cta-phone-group" key={g.label}>
                    <div className="cta-phone-label">{g.label}</div>
                    <div className="cta-phone-nums">
                      {g.numbers.map((p) => (
                        <a key={p.href} href={p.href}>
                          {p.number}
                        </a>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="cta-prices reveal">
              <div className="eyebrow">Giá phòng từ</div>
              {[rooms[0], rooms[rooms.length - 1]].map((r) => (
                <div className="cta-price" key={r.name}>
                  <div>
                    <strong>{r.price}</strong> / đêm
                  </div>
                  <span>
                    {r.name} · {r.guests}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER / CONTACT */}
      <footer id="contact" className="foot">
        <div className="wrap foot-grid">
          <div>
            <div className="brand foot-brand">
              <span className="brand-name">Diamond House</span>
              <span className="brand-sub">Resort · Mũi Né</span>
            </div>
            <p className="foot-tag">Một khoảng nghỉ giữa thiên nhiên.</p>
          </div>
          <div>
            <div className="foot-h">Liên hệ</div>
            {contact.phones.map((g) => (
              <div className="foot-phones" key={g.label}>
                <span>{g.label}</span>
                {g.numbers.map((p) => (
                  <a key={p.href} href={p.href}>
                    {p.number}
                  </a>
                ))}
              </div>
            ))}
            <a href={contact.zalo} {...ext}>
              Zalo ↗
            </a>
            <a href={`mailto:${contact.email}`}>{contact.email}</a>
          </div>
          <div>
            <div className="foot-h">Địa chỉ</div>
            <span>{contact.address}</span>
            <a href={contact.maps} {...ext}>
              Xem trên Google Maps ↗
            </a>
            <a href={contact.facebook} {...ext}>
              Facebook ↗
            </a>
          </div>
        </div>
        <div className="wrap foot-bottom">
          <span>© 2026 Diamond House Resort. Bảo lưu mọi quyền.</span>
          <span>diamondhouse.info</span>
        </div>
      </footer>
    </>
  );
}
