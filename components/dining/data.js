// Toàn bộ nội dung trang Ẩm thực nằm ở file này — sửa tên món, giá, giờ mở
// cửa... tại đây, không cần đụng vào giao diện.
//
// Nguồn: "Phiếu thu thập thông tin nhà hàng" do nhà hàng điền (12/2026).
// Những chỗ phiếu chưa điền được đánh dấu "CHƯA CÓ TRONG PHIẾU".
//
// Ảnh: mỗi nhà hàng có trường `image`. Để trống (null) thì trang hiện khối
// màu thay thế. Muốn dùng ảnh thật: đặt ảnh vào public/images/ rồi điền
// đường dẫn, ví dụ image: "/images/bbq-1.jpg".

export const info = {
  hours: "8:00 – 22:00 hằng ngày",
  lastOrder: "Nhận món cuối lúc 21:30",
  openTime: "08:00", // giờ sớm nhất cho form đặt bàn
  lastOrderTime: "21:30", // giờ muộn nhất cho form đặt bàn
  location: "Tầng trệt nhà hàng BBQ, khuôn viên Diamond House, 115A Võ Nguyên Giáp, Mũi Né",
  payment: "Tiền mặt hoặc chuyển khoản. Giá đã gồm VAT.",
  phone: "0946 037 117",
  phoneHref: "tel:+84946037117",
  zalo: "https://zalo.me/0946037117",
  email: "info@diamondhouse.info",
};

// Phiếu mục 13 câu 5 chưa chốt có hiện giá trên website hay không.
// Đổi thành true để hiện giá trong thực đơn.
export const showPrices = false;

export const outlets = [
  {
    id: "bbq",
    name: "BBQ nướng tại bàn",
    tagline: "Hải sản, bò Mỹ, heo và gà nướng ngay tại bàn.",
    image: null,
    highlights: [
      "Bạch tuộc, mực, tôm, sò tươi",
      "Bò Mỹ: ba chỉ, gù, thăn ngoại, bắp",
      "Kèm rau, nấm, đậu hủ, viên thả nướng",
    ],
  },
  {
    id: "lau",
    name: "Lẩu Tứ Xuyên",
    tagline: "Nồi cay tê kiểu Tứ Xuyên, chọn cấp cay theo ý bạn.",
    image: null,
    highlights: [
      "Nồi một ngăn hoặc uyên ương hai ngăn",
      "Năm cấp cay, từ nhẹ đến đặc biệt",
      "Hải sản, bò Mỹ, viên, rau và nấm nhúng lẩu",
    ],
  },
];

// Các bước chọn nồi — giống luồng gọi món bằng QR tại bàn.
// CHƯA CÓ TRONG PHIẾU: loại nồi, giá nồi và danh sách nước lẩu (mục 5.1, 5.2).
// Danh sách dưới đây là tạm, cần thay khi nhà hàng gửi.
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

// Cấp cay: theo phiếu mục 5.3.
export const spiceLevels = [
  { level: 1, name: "Nhẹ" },
  { level: 2, name: "Vừa" },
  { level: 3, name: "Cay" },
  { level: 4, name: "Rất cay" },
  { level: 5, name: "Đặc biệt" },
];

// Thực đơn theo phiếu mục 4, 5.4, 6. Giá tính bằng đồng (đã gồm VAT).
// unit để trống = phiếu ghi "Phần" hoặc chưa ghi khẩu phần.
const it = (name, price, unit = "") => ({ name, price, unit });

export const menu = {
  bbq: [
    { group: "Hải sản", items: [
      it("Bạch tuộc", 100000, "180g / đĩa"),
      it("Mực", 100000, "180g / đĩa"),
      it("Tôm", 100000, "180g / đĩa"),
      it("Sò nướng", 90000),
      it("Bao tử cá basa", 45000, "130g / đĩa"),
    ]},
    { group: "Bò Mỹ", items: [
      it("Ba chỉ bò Mỹ", 100000, "180g / đĩa"),
      it("Gù bò Mỹ", 120000, "180g / đĩa"),
      it("Thăn ngoại bò Mỹ", 140000, "180g / đĩa"),
      it("Bắp bò Mỹ", 80000, "120g / đĩa"),
      it("Bò cuộn nấm kim châm", 100000, "180g / đĩa"),
      it("Lá sách bò", 80000, "130g / đĩa"),
    ]},
    { group: "Heo & gà", items: [
      it("Ba rọi heo", 80000, "180g / đĩa"),
      it("Nạc nọng heo", 90000, "180g / đĩa"),
      it("Cánh gà", 60000, "200g / đĩa"),
    ]},
    { group: "Viên & đậu hủ", items: [
      it("Đậu hủ phô mai", 45000),
      it("Thanh cua", 45000),
      it("Cá viên", 45000),
      it("Bò viên", 45000),
      it("Túi phúc", 60000),
      it("Đậu hủ ki", 30000),
      it("Đậu hủ non", 30000),
    ]},
    { group: "Rau & nấm", items: [
      it("Rau thập cẩm", 60000),
      it("Nấm thập cẩm", 60000),
      it("Nấm kim châm", 30000),
      it("Nấm đông cô", 30000),
      it("Mồng tơi", 30000),
      it("Tần ô", 20000),
      it("Cải thìa", 20000),
      it("Rau muống", 20000),
      it("Cải thảo", 20000),
      it("Bông cải trắng", 20000),
    ]},
    { group: "Tinh bột & món thêm", items: [
      it("Khoai tây", 20000),
      it("Miến", 30000),
      it("Mì", 10000),
      it("Kim chi", 20000, "1 chén"),
    ]},
  ],
  lau: [
    { group: "Hải sản & thịt", items: [
      it("Bạch tuộc", 100000),
      it("Tôm", 100000),
      it("Ba chỉ bò Mỹ", 100000),
      it("Gù bò Mỹ", 120000),
      it("Bắp bò Mỹ", 90000),
      it("Lá sách bò", 90000),
      it("Ba rọi heo", 80000),
      it("Bao tử cá basa", 45000),
    ]},
    { group: "Viên & đậu hủ", items: [
      it("Đậu hủ phô mai", 45000),
      it("Thanh cua", 45000),
      it("Cá viên", 45000),
      it("Bò viên", 45000),
      it("Túi phúc", 60000),
      it("Đậu hủ ki", 30000),
      it("Đậu hủ non", 30000),
    ]},
    { group: "Rau, nấm & tinh bột", items: [
      it("Rau thập cẩm", 60000),
      it("Nấm thập cẩm", 60000),
      it("Nấm kim châm", 30000),
      it("Nấm đùi gà", 30000),
      it("Nấm đông cô", 30000),
      it("Mồng tơi", 20000),
      it("Tần ô", 20000),
      it("Cải thìa", 20000),
      it("Cải thảo", 20000),
      it("Rau muống", 20000),
      it("Bông cải trắng", 20000),
      it("Khoai tây", 20000),
      it("Miến", 20000),
      it("Mì", 10000),
      it("Kim chi", 20000, "1 chén"),
    ]},
  ],
  drink: [
    { group: "Cà phê", items: [
      it("Cà phê sữa", 25000),
      it("Cà phê đen", 20000),
      it("Cà phê không đường", 20000),
      it("Bạc xỉu", 25000),
    ]},
    { group: "Trà & nước ép", items: [
      it("Lục trà nho xanh", 45000),
      it("Lục trà vải", 45000),
      it("Lục trà bưởi", 45000),
      it("Lục trà mãng cầu", 45000),
      it("Trà quả mộng khế", 45000),
      it("Trà quả mộng mãng cầu", 45000),
      it("Trà quả mộng dâu tằm", 45000),
      it("Hồng trà truyền thống", 45000),
      it("Trà sữa ô long", 45000),
      it("Cam vắt", 30000),
      it("Cam vắt không đá", 45000),
      it("Nước cam (lớn)", 40000),
      it("Nước cam (nhỏ)", 20000),
      it("Nước chanh (lớn)", 30000),
      it("Nước chanh (nhỏ)", 20000),
    ]},
    { group: "Bia & nước đóng chai", items: [
      it("Bia Tiger nâu", 25000),
      it("Bia Tiger bạc", 27000),
      it("Bia Heineken", 26000, "250ml"),
      it("Coca-Cola", 17000),
      it("Fanta cam", 17000),
      it("Nutri dâu", 17000),
      it("Trà Fuze vải", 17000),
      it("Nước suối", 10000),
    ]},
  ],
};

export const notes = [
  { title: "Thanh toán", desc: "Tiền mặt hoặc chuyển khoản. Giá trên thực đơn đã gồm VAT." },
  { title: "Gọi món tại bàn", desc: "Quét mã QR trên bàn để xem giá, gọi món và theo dõi món đang lên." },
  { title: "Nhóm đông", desc: "Nhóm đông vui lòng gọi trước để nhà hàng ghép bàn và chuẩn bị chỗ." },
];
