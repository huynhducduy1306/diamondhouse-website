export default function Contact() {
  return (
    <section id="contact" className="cta">
      <div className="section-inner cta-inner">

        <div>
          <div className="intro-label">Liên hệ</div>

          <h2 style={{ marginTop: 18 }}>
            Liên hệ
            <br />
            Diamond House.
          </h2>

          <p className="cta-copy">
            Liên hệ trực tiếp với Diamond House Resort để được hỗ trợ
            thông tin phòng, giá phòng và kỳ nghỉ tại Mũi Né.
          </p>

          <a href="tel:+84946037117" className="cta-btn">
            Gọi 0946 037 117
          </a>
        </div>

        <div>
          <div className="contact-list">

            <div className="contact-row">
              <span>Địa chỉ</span>
              <span>115A Võ Nguyên Giáp, Mũi Né</span>
            </div>

            <div className="contact-row">
              <span>Điện thoại / zalo</span>
              <span>
                <a href="https://zalo.me/0946037117"
                  target="_blank"
                  rel="noopener noreferrer"
                  >
                  0946 037 117 ↗
                </a>
              </span>
            </div>

            <div className="contact-row">
              <span>Email</span>
              <span>
                <a href="mailto:info@diamondhouse.info">
                  info@diamondhouse.info
                </a>
              </span>
            </div>

            <div className="contact-row">
              <span>Facebook</span>
              <span>
                <a
                  href="https://www.facebook.com/Diamondhouseresort"
                  target="_blank"
                  rel="noreferrer"
                >
                  Diamond House Resort ↗
                </a>
              </span>
            </div>

            <div className="contact-row">
              <span>Google Maps</span>
              <span>
                <a
                  href="https://maps.app.goo.gl/3MaziMnhAHJtQ5Po8"
                  target="_blank"
                  rel="noreferrer"
                >
                  Xem vị trí ↗
                </a>
              </span>
            </div>

            <div className="contact-row">
              <span>Lễ tân</span>
              <span>24/7</span>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}