import { contact } from "../../lib/data";

// Toàn bộ nội dung trang Ẩm thực nằm ở file này — sửa tên món, giá, giờ mở
// cửa... tại đây, không cần đụng vào giao diện.
//
// Nguồn: menu chính thức (12/2026) và "Phiếu thu thập thông tin nhà hàng".
// Những chỗ chưa xác nhận được đánh dấu "CHƯA XÁC NHẬN".
//
// Ảnh nằm trong public/images/dining và đang là ảnh minh họa. Khi có ảnh thật:
// thay file ảnh, rồi đổi illustrativePhotos thành false để bỏ chú thích.

export const illustrativePhotos = true;

export const info = {
  hours: "8:00 – 22:00 hằng ngày",
  lastOrder: "Nhận món cuối lúc 21:30",
  openTime: "08:00", // giờ sớm nhất cho form đặt bàn
  lastOrderTime: "21:30", // giờ muộn nhất cho form đặt bàn
  location: "Tầng trệt nhà hàng BBQ, khuôn viên Diamond House, 115A Võ Nguyên Giáp, Mũi Né",
  payment: "Tiền mặt hoặc chuyển khoản. Giá đã gồm VAT.",
  phone: "0946 037 117",
  phoneHref: "tel:+84946037117",
  zalo: contact.zalo, // Zalo OA chính thức, sửa trong lib/data.js
  email: contact.email,
};

// Phiếu mục 13 câu 5 chưa chốt có hiện giá trên website hay không.
// Đổi thành true để hiện giá trong thực đơn.
export const showPrices = false;

export const outlets = [
  {
    id: "bbq",
    name: "BBQ nướng tại bàn",
    tagline: "Set nướng cho 2 người hoặc gọi lẻ từng món nướng.",
    image: "/images/dining/bbq.webp",
    highlights: [
      "Hai set nướng cho 2 người",
      "Bò Mỹ, heo, gà, hải sản gọi lẻ theo đĩa",
      "Kèm cơm chiên bò kim chi, salad, rau ăn kèm",
    ],
  },
  {
    id: "lau",
    name: "Lẩu Tứ Xuyên",
    tagline: "Nồi hai ngăn: một ngăn cay tê Tứ Xuyên, một ngăn nước thanh.",
    image: "/images/dining/lau.webp",
    highlights: [
      "Set lẩu cho 2 người",
      "Năm cấp cay, từ nhẹ đến đặc biệt",
      "Bò Mỹ, hải sản, viên, rau và nấm nhúng lẩu",
    ],
  },
];

// Nồi lẩu theo menu chính thức: Nước lẩu Tứ Xuyên 2 ngăn.
// CHƯA XÁC NHẬN: ngăn thứ hai là nước gì (đang ghi "Nước thanh").
export const pots = [
  { id: "twin", name: "Nồi 2 ngăn", desc: "Một nồi, hai vị" },
];

export const broths = [
  { id: "spicy", name: "Cay Tứ Xuyên", desc: "Bơ bò, ớt khô, tiêu hoa", color: "#B3232C", spicy: true },
  { id: "clear", name: "Nước thanh", desc: "Ngọt dịu, không cay", color: "#E2C46A", spicy: false },
];

// Món gợi ý ở bước "Món nhúng thêm". Tên phải trùng với tên trong thực đơn bên dưới.
export const potToppings = [
  "Ba chỉ bò Mỹ", "Bắp bò Mỹ", "Tôm", "Bạch tuộc",
  "Cá viên", "Nấm thập cẩm", "Rau thập cẩm", "Miến",
];

// Cấp cay: theo phiếu mục 5.3.
export const spiceLevels = [
  { level: 1, name: "Nhẹ" },
  { level: 2, name: "Vừa" },
  { level: 3, name: "Cay" },
  { level: 4, name: "Rất cay" },
  { level: 5, name: "Đặc biệt" },
];

// Thực đơn theo menu chính thức (12/2026). Giá tính bằng đồng, đã gồm VAT.
// desc: mô tả dưới tên món. unit: khẩu phần.
const it = (name, price, unit = "", desc = "") => ({ name, price, unit, desc });

export const menuTabs = [
  { id: "set", label: "Set 2 người" },
  { id: "topping", label: "Nướng & nhúng lẩu" },
  { id: "mon", label: "Món ăn" },
  { id: "drink", label: "Đồ uống" },
];

export const menu = {
  set: [
    { group: "Set nướng 2 người", items: [
      it("Set nướng 1", 400000, "", "Cơm chiên bò kim chi, ba chỉ bò Mỹ cuộn nấm, gù bò Mỹ, ba chỉ heo, cánh gà, xúc xích, kim chi, rau ăn kèm, salad giấm"),
      it("Set nướng 2", 500000, "", "Như set 1, thêm bạch tuộc và tôm"),
    ]},
    { group: "Set lẩu 2 người", items: [
      it("Set lẩu Tứ Xuyên", 550000, "", "Nước lẩu 2 ngăn, ba chỉ bò Mỹ, bắp bò Mỹ, lá sách bò, thanh cua, cá viên chiên, nấm thập cẩm, rau thập cẩm, miến hoặc mì, đậu hủ ki"),
      it("Nước lẩu Tứ Xuyên", 100000, "", "Gọi riêng nồi lẩu 2 ngăn, chọn thêm món nhúng"),
    ]},
  ],
  topping: [
    { group: "Bò Mỹ", items: [
      it("Ba chỉ bò Mỹ", 100000, "180g"),
      it("Gù bò Mỹ", 120000, "180g"),
      it("Thăn ngoại bò Mỹ", 140000, "180g"),
      it("Bắp bò Mỹ", 90000, "120g"),
      it("Bò cuộn nấm", 100000, "180g"),
      it("Lá sách bò", 90000, "120g"),
    ]},
    { group: "Heo, gà & hải sản", items: [
      it("Ba rọi heo", 80000, "180g"),
      it("Nạc nọng heo", 90000, "180g"),
      it("Cánh gà", 60000, "200g"),
      it("Bạch tuộc", 100000, "180g"),
      it("Mực", 100000, "180g"),
      it("Tôm", 100000, "180g"),
      it("Sò nướng", 90000, "1 phần"),
      it("Bao tử cá basa", 45000, "1 phần"),
    ]},
    { group: "Viên & đậu hủ", items: [
      it("Thanh cua", 45000, "1 phần"),
      it("Cá viên", 45000, "1 phần"),
      it("Bò viên", 45000, "1 phần"),
      it("Túi phúc", 60000, "1 phần"),
      it("Đậu hủ phô mai", 45000),
      it("Đậu hủ ki", 30000),
      it("Đậu hủ non", 20000),
    ]},
    { group: "Nấm", items: [
      it("Nấm thập cẩm", 60000),
      it("Nấm kim châm", 30000),
      it("Nấm đùi gà", 30000),
      it("Nấm đông cô", 30000),
    ]},
    { group: "Rau", items: [
      it("Rau thập cẩm", 60000),
      it("Mồng tơi", 20000),
      it("Tần ô", 20000),
      it("Cải thìa", 20000),
      it("Cải thảo", 20000),
      it("Rau muống", 20000),
      it("Bông cải trắng", 20000),
      it("Khoai tây", 20000),
    ]},
    { group: "Tinh bột & món thêm", items: [
      it("Miến", 20000),
      it("Mì", 10000),
      it("Cơm trắng", 10000),
      it("Kim chi", 20000),
    ]},
  ],
  mon: [
    { group: "Món ăn", items: [
      it("Bò lúc lắc khoai tây chiên", 170000, "", "Beef tenderloin & french fries"),
      it("Nui bò lúc lắc", 170000, "", "Beef penne pasta"),
      it("Cánh gà sốt bơ tỏi", 100000, "", "Garlic butter chicken wings"),
      it("Cơm chiên hải sản", 100000, "", "Seafood fried rice"),
      it("Mì xào hải sản", 150000, "", "Seafood stir-fried noodles"),
      it("Xúc xích chiên", 80000, "", "Fried sausage"),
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
  // Khi Web Vận hành (gọi món QR) chạy thật, thêm lưu ý "Gọi món tại bàn" ở đây.
  { title: "Nhóm đông", desc: "Nhóm đông vui lòng gọi trước để nhà hàng ghép bàn và chuẩn bị chỗ." },
];
