const rooms = [
  {
    num: "01",
    name: "Standard Dome",
    detail:
      "Không gian Dome riêng tư · dành cho 2 khách · phù hợp cho cặp đôi.",
    price: "1.000.000đ / đêm",
  },
  {
    num: "02",
    name: "Double Dome",
    detail:
      "Không gian Dome thoải mái · dành cho 3 khách · phù hợp cho gia đình nhỏ.",
    price: "1.300.000đ / đêm",
  },
  {
    num: "03",
    name: "Family Dome 6 khách",
    detail:
      "Không gian rộng rãi · dành cho tối đa 6 khách · phù hợp cho gia đình hoặc nhóm bạn.",
    price: "2.300.000đ / đêm",
  },
  {
    num: "04",
    name: "Family Dome 8 khách",
    detail:
      "Không gian dành cho nhóm đông · sức chứa tối đa 8 khách · phù hợp cho gia đình và nhóm bạn.",
    price: "2.600.000đ / đêm",
  },
];

export default function Rooms() {
  return (
    <section id="rooms">
      <div className="section-inner">

        <div className="rooms-head">
          <div>
            <div className="intro-label">Lưu trú</div>
            <h2 style={{ marginTop: 18 }}>Phòng & suite</h2>
          </div>

          <p>
            Không gian Dome đặc trưng tại Diamond House,
            với nhiều lựa chọn dành cho cặp đôi, gia đình và nhóm bạn.
          </p>
        </div>

        <div className="room-list">
          {rooms.map((room) => (
            <div className="room-row" key={room.num}>

              <div className="room-index">
                {room.num}
              </div>

              <div>
                <div className="room-name">
                  {room.name}
                </div>

                <div className="room-desc">
                  {room.detail}
                </div>
              </div>

              <div className="room-price">
                từ {room.price}
              </div>

              <div className="room-arrow">
                →
              </div>

            </div>
          ))}
        </div>

      </div>
    </section>
  );
}