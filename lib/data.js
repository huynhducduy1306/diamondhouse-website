// Toàn bộ nội dung website nằm ở đây — sửa chữ, giá, ảnh tại file này.
// Ảnh nằm trong public/images/v2: mỗi ảnh có bản lớn "<tên>.webp" và bản nhỏ "<tên>-sm.webp".

export const contact = {
  // Số điện thoại theo nhóm, hiển thị ở phần đặt phòng và cuối trang
  phones: [
    {
      label: "Tư vấn & đặt phòng",
      numbers: [
        { number: "0852 536 379", href: "tel:+84852536379" },
        { number: "0946 037 117", href: "tel:+84946037117" },
      ],
    },
    {
      label: "Lễ tân 24/7",
      numbers: [{ number: "0945 037 117", href: "tel:+84945037117" }],
    },
  ],
  // Link Zalo OA chính thức (link theo số điện thoại không còn dùng được sau khi chuyển sang OA)
  zalo: "https://zalo.me/2373732733444918300",
  email: "info@diamondhouse.info",
  facebook: "https://www.facebook.com/Diamondhouseresort",
  maps: "https://maps.app.goo.gl/3MaziMnhAHJtQ5Po8",
  address: "115A Võ Nguyên Giáp, Mũi Né",
};

export const nav = [
  { href: "#rooms", label: "Phòng" },
  { href: "#experience", label: "Trải nghiệm" },
  { href: "/am-thuc", label: "Ẩm thực" },
  { href: "#gallery", label: "Hình ảnh" },
  { href: "#contact", label: "Liên hệ" },
];

export const rooms = [
  {
    name: "Standard Dome",
    guests: "2 khách",
    fit: "Dành cho cặp đôi",
    desc: "Căn Dome riêng tư, giường đôi lớn, phòng tắm riêng ốp gỗ ấm áp — vừa đủ cho hai người.",
    price: "1.000.000đ",
    images: ["std-1", "std-2", "std-3", "std-4"],
  },
  {
    name: "Double Dome",
    guests: "3 khách",
    fit: "Gia đình nhỏ",
    desc: "Không gian thoáng hơn với hai giường, ô cửa kính tam giác đón nắng sớm.",
    price: "1.300.000đ",
    images: ["dbl-1", "dbl-2", "dbl-3", "dbl-4"],
  },
  {
    name: "Family Dome",
    guests: "6 khách",
    fit: "Gia đình & nhóm bạn",
    desc: "Dome rộng với gác lửng, nhiều giường lớn — cả nhà quây quần dưới một mái vòm.",
    price: "2.300.000đ",
    images: ["fam6-1", "fam6-2", "fam6-3", "fam6-4"],
  },
  {
    name: "Family Dome Lớn",
    guests: "8 khách",
    fit: "Nhóm đông",
    desc: "Sức chứa tối đa 8 khách, gác lửng hai bên — cho những chuyến đi đông vui.",
    price: "2.600.000đ",
    images: ["fam8-1", "fam8-2", "fam8-3", "fam8-4"],
  },
];

export const amenities = [
  { icon: "pool", title: "Hồ bơi", sub: "Organic" },
  { icon: "dining", title: "Nhà hàng", sub: "7:00 – 22:00" },
  { icon: "bike", title: "Xe đạp", sub: "nội khu" },
  { icon: "wifi", title: "Wifi", sub: "toàn khu" },
  { icon: "bell", title: "Lễ tân", sub: "24/7" },
  { icon: "event", title: "Sự kiện", sub: "& tiệc cưới" },
];

export const gallery = [
  { src: "pool-reflect", alt: "Hồ bơi Organic soi bóng hàng dừa", span: "wide" },
  { src: "domes-flowers", alt: "Dãy Dome giữa vườn hoa" },
  { src: "lobby", alt: "Quầy lễ tân Diamond House" },
  { src: "dome-glow", alt: "Dome phát sáng khi đêm xuống" },
  { src: "pool-sun", alt: "Hoàng hôn trên hồ bơi", span: "tall" },
  { src: "restaurant-terrace", alt: "Bàn tiệc ngoài trời lúc chạng vạng" },
  { src: "bikes", alt: "Xe đạp cho khách dạo quanh khuôn viên" },
  { src: "detail-vanity", alt: "Bàn trang điểm trong phòng" },
  { src: "dusk-row", alt: "Lối đi giữa các căn Dome", span: "wide" },
  { src: "lounge", alt: "Góc ghế đá tại sảnh" },
  { src: "sign-night", alt: "Biển Diamond House về đêm" },
  { src: "pool-curve", alt: "Hồ bơi uốn cong giữa vườn dừa" },
  { src: "domes-garden", alt: "Dãy Dome bên thảm cỏ xanh" },
  { src: "family-dad", alt: "Bố và bé bên hồ bơi", span: "wide" },
  { src: "pool-loungers", alt: "Ghế nằm bên hồ bơi" },
  { src: "pool-clubhouse", alt: "Hồ bơi và nhà câu lạc bộ" },
];
