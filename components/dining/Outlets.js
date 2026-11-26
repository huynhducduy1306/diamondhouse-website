import { outlets } from "./data";

export default function Outlets() {
  return (
    <section id="nha-hang">
      <div className="section-inner">
        <div className="rooms-head">
          <div>
            <div className="intro-label">Hai cách thưởng thức</div>
            <h2 style={{ marginTop: 18 }}>Một không gian, hai bếp lửa.</h2>
          </div>
          <p>
            Hai nhà hàng dùng chung một khu, chung đội ngũ phục vụ. Bạn chọn
            bếp nướng hoặc nồi lẩu khi nhận bàn.
          </p>
        </div>

        <div className="dn-outlets">
          {outlets.map((o) => (
            <article className={`dn-outlet dn-${o.id}`} key={o.id}>
              <div className="dn-outlet-art">
                {o.image ? (
                  <img src={o.image} alt={o.name} loading="lazy" />
                ) : (
                  <div className="dn-art-fallback" aria-hidden="true" />
                )}
              </div>
              <div className="dn-outlet-body">
                <h3>{o.name}</h3>
                <p className="dn-outlet-tag">{o.tagline}</p>
                <ul>
                  {o.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
