// Toàn bộ nội dung trang Ẩm thực nằm ở file này — sửa tên món, mô tả,
// giờ mở cửa... tại đây, không cần đụng vào giao diện.
//
// Ảnh: mỗi nhà hàng có trường `image`. Để trống (null) thì trang hiện khối
// màu thay thế. Muốn dùng ảnh thật: đặt ảnh vào public/images/ rồi điền
// đường dẫn, ví dụ image: "/images/bbq-1.jpg".

// TODO: xác nhận giờ phục vụ thực tế trước khi đưa lên.
export const info = {
  hours: "16:00 – 22:00 hằng ngày",
  lastOrder: "Nhận món cuối lúc 21:30",
  location: "Trong khuôn viên Diamond House, 115A Võ Nguyên Giáp, Mũi Né",
  phone: "0946 037 117",
  phoneHref: "tel:+84946037117",
  zalo: "https://zalo.me/0946037117",
  email: "info@diamondhouse.info",
};

export const outlets = [
  {
    id: "bbq",
    name: "BBQ than hoa",
    tagline: "Nướng tại bàn trên than hoa, thịt ướp trong ngày.",
    image: null,
    highlights: [
      "Bếp than hoa tại bàn, có hút khói",
      "Thịt ướp sẵn theo công thức riêng",
      "Phù hợp nhóm bạn, gia đình sau một ngày tắm biển",
    ],
  },
  {
    id: "lau",
    name: "Lẩu Tứ Xuyên",
    tagline: "Nồi cay tê kiểu Tứ Xuyên, chọn cấp cay theo ý bạn.",
    image: null,
    highlights: [
      "Nồi một ngăn hoặc uyên ương hai ngăn",
      "Bốn loại nước lẩu, năm cấp cay",
      "Thịt lát mỏng, viên thả lẩu, rau và nấm tươi",
    ],
  },
];

// Các bước chọn nồi — giống luồng gọi món bằng QR tại bàn.
export const pots = [
  { id: "single", name: "Một ngăn", desc: "Một vị nước lẩu" },
  { id: "twin", name: "Uyên ương", desc: "Hai ngăn, hai vị" },
];

export const broths = [
  { id: "spicy", name: "Cay Tứ Xuyên", desc: "Bơ bò, ớt khô, tiêu hoa", color: "#B3232C", spicy: true },
  { id: "mushroom", name: "Nấm thanh", desc: "Nấm hầm, ngọt dịu", color: "#C9A86A", spicy: false },
  { id: "tomato", name: "Cà chua", desc: "Chua nhẹ, hợp trẻ em", color: "#D9552E", spicy: false },
  { id: "bone", name: "Xương hầm", desc: "Hầm xương nhiều giờ", color: "#E6D9BE", spicy: false },
];

export const spiceLevels = [
  { level: 1, name: "Nhẹ" },
  { level: 2, name: "Vừa" },
  { level: 3, name: "Cay" },
  { level: 4, name: "Rất cay" },
  { level: 5, name: "Đặc biệt" },
];

// Thực đơn tiêu biểu. Không ghi giá trên website — giá xem tại bàn qua QR.
export const menu = {
  bbq: [
    { group: "Bò", items: [
      { name: "Ba chỉ bò Mỹ", desc: "Thái mỏng, nướng nhanh trên than", unit: "200g / đĩa" },
      { name: "Sườn bò ướp sốt Hàn", desc: "Ướp lê, tỏi, nước tương", unit: "250g / đĩa" },
      { name: "Lõi vai bò", desc: "Mềm, nhiều vân mỡ", unit: "200g / đĩa" },
    ]},
    { group: "Heo & gà", items: [
      { name: "Ba chỉ heo nướng", desc: "Ướp sả, mật ong", unit: "250g / đĩa" },
      { name: "Nạc vai heo sốt cay", desc: "Sốt ớt Hàn", unit: "250g / đĩa" },
      { name: "Đùi gà rút xương", desc: "Ướp lá chanh", unit: "250g / đĩa" },
    ]},
    { group: "Hải sản", items: [
      { name: "Tôm sú nướng muối ớt", desc: "Tôm tươi theo ngày", unit: "6 con" },
      { name: "Mực trứng nướng", desc: "Chấm muối ớt xanh", unit: "300g / đĩa" },
    ]},
  ],
  lau: [
    { group: "Thịt lát nhúng lẩu", items: [
      { name: "Ba chỉ bò Mỹ lát", desc: "Cắt lát mỏng từ thịt đông", unit: "150g / đĩa" },
      { name: "Thăn heo lát", desc: "Mềm, ít mỡ", unit: "150g / đĩa" },
      { name: "Lá sách bò", desc: "Giòn, nhúng nhanh", unit: "150g / đĩa" },
    ]},
    { group: "Viên & hải sản", items: [
      { name: "Viên tôm phô mai", desc: "Nhân phô mai chảy", unit: "6 viên" },
      { name: "Đậu hũ cá", desc: "Thả lẩu 3 phút", unit: "8 miếng" },
      { name: "Tôm, mực tươi", desc: "Theo ngày", unit: "200g / đĩa" },
    ]},
    { group: "Rau, nấm & mì", items: [
      { name: "Rau tổng hợp", desc: "Cải thảo, tần ô, cải cúc", unit: "1 rổ" },
      { name: "Nấm tổng hợp", desc: "Kim châm, đùi gà, đông cô", unit: "1 đĩa" },
      { name: "Miến khoai lang Tứ Xuyên", desc: "Dai, thấm nước lẩu", unit: "1 phần" },
    ]},
  ],
};

export const notes = [
  { title: "Khách lưu trú", desc: "Có thể ghi hóa đơn vào phòng và thanh toán khi trả phòng." },
  { title: "Gọi món tại bàn", desc: "Quét mã QR trên bàn để xem giá, gọi món và theo dõi món đang lên." },
  { title: "Nhóm đông, tiệc nhỏ", desc: "Từ 12 khách, vui lòng đặt trước để nhà hàng chuẩn bị khu riêng." },
];
