// Dữ liệu theo "Phiếu thu thập thông tin nhà hàng" (12/2026): 20 bàn nướng,
// 20 bàn lẩu, menu và giá thật.
// Số "allocation" (cấp phát buổi sáng) là SỐ DEMO — phiếu chưa có định mức kho.
// Phiếu chưa có: loại nồi + giá nồi, nước lẩu, khẩu phần món lẩu (tạm lấy
// khẩu phần BBQ), số ghế mỗi bàn (tạm 4), công thức đồ uống pha chế (chưa trừ kho).

// Hiện chỉ có MỘT trạm "Bếp" làm tất cả: món nướng, nồi lẩu, đồ nhúng, nước pha chế.
// Nước đóng chai không qua trạm (waiter tự lấy).
// Muốn tách trạm sau này: thêm trạm vào đây (ví dụ bar: "Bar"), đổi "station"
// của các món tương ứng và thêm tài khoản có stations: ["bar"].
export const STATIONS = {
  kitchen: "Bếp",
  none: "Không qua trạm",
};

export const BROTHS = [
  { id: "spicy", name: "Cay Tứ Xuyên", ing: "cot_cay", spicy: true, color: "#C8202F" },
  { id: "mushroom", name: "Nấm thanh", ing: "cot_nam", spicy: false, color: "#C9A86A" },
  { id: "tomato", name: "Cà chua", ing: "cot_cachua", spicy: false, color: "#D9552E" },
  { id: "bone", name: "Xương hầm", ing: "cot_xuong", spicy: false, color: "#E6D9BE" },
];

// CHƯA CÓ TRONG PHIẾU: giá nồi và nước lẩu là số tạm.
export const POTS = {
  single: { name: "Một ngăn", price: 99000, perSideMl: 2500 },
  twin: { name: "Uyên ương", price: 129000, perSideMl: 1500 },
};

const range = (n) => Array.from({ length: n }, (_, i) => String(i + 1).padStart(2, "0"));

// [id nguyên liệu, tên, đơn vị, cấp phát demo]
const ING = [
  ["bachtuoc", "Bạch tuộc", "g", 5000], ["muc", "Mực", "g", 3000], ["tom", "Tôm", "g", 5000],
  ["so", "Sò", "phần", 20], ["basa", "Bao tử cá basa", "g", 3000],
  ["bo_bachi", "Ba chỉ bò Mỹ", "g", 8000], ["bo_gu", "Gù bò Mỹ", "g", 4000], ["bo_than", "Thăn ngoại bò Mỹ", "g", 3000],
  ["bo_bap", "Bắp bò Mỹ", "g", 3000], ["bo_cuon", "Bò cuộn nấm kim châm", "g", 3000], ["la_sach", "Lá sách bò", "g", 300],
  ["heo_baroi", "Ba rọi heo", "g", 6000], ["heo_nong", "Nạc nọng heo", "g", 3000], ["canh_ga", "Cánh gà", "g", 4000],
  ["dh_phomai", "Đậu hủ phô mai", "phần", 30], ["thanh_cua", "Thanh cua", "phần", 30], ["ca_vien", "Cá viên", "phần", 30],
  ["bo_vien", "Bò viên", "phần", 30], ["tui_phuc", "Túi phúc", "phần", 20], ["dh_ki", "Đậu hủ ki", "phần", 30], ["dh_non", "Đậu hủ non", "phần", 30],
  ["rau_tc", "Rau thập cẩm", "phần", 30], ["nam_tc", "Nấm thập cẩm", "phần", 30], ["nam_kc", "Nấm kim châm", "phần", 30],
  ["nam_dc", "Nấm đông cô", "phần", 30], ["nam_dg", "Nấm đùi gà", "phần", 30], ["mong_toi", "Mồng tơi", "phần", 30],
  ["tan_o", "Tần ô", "phần", 30], ["cai_thia", "Cải thìa", "phần", 30], ["rau_muong", "Rau muống", "phần", 30],
  ["cai_thao", "Cải thảo", "phần", 30], ["bong_cai", "Bông cải trắng", "phần", 30], ["khoai_tay", "Khoai tây", "phần", 30],
  ["mien", "Miến", "phần", 30], ["mi", "Mì", "phần", 40], ["kimchi", "Kim chi", "chén", 40],
  // Cốt lẩu (tạm, chờ nhà hàng chốt các vị nước lẩu)
  ["cot_cay", "Cốt lẩu cay Tứ Xuyên", "ml", 20000], ["cot_nam", "Cốt lẩu nấm", "ml", 12000],
  ["cot_cachua", "Cốt lẩu cà chua", "ml", 9000], ["cot_xuong", "Nước hầm xương", "ml", 9000],
  ["tiger_nau", "Bia Tiger nâu", "chai", 48], ["tiger_bac", "Bia Tiger bạc", "chai", 48], ["heineken", "Bia Heineken 250ml", "chai", 48],
  ["coca", "Coca-Cola", "chai", 24], ["fanta", "Fanta cam", "chai", 24], ["nutri", "Nutri dâu", "chai", 24],
  ["fuze", "Trà Fuze vải", "chai", 24], ["nuoc_suoi", "Nước suối", "chai", 48],
];
const INGREDIENTS = ING.map(([id, name, unit, allocation]) => ({ id, name, unit, allocation }));

// Món ăn: [hậu tố id, tên, nguyên liệu, khẩu phần, giá BBQ, giá Lẩu]. null = không bán ở bên đó.
// Món tính theo gam: khẩu phần là gam (Lẩu tạm dùng khẩu phần BBQ). Món theo phần: 1 phần.
const FOOD = [
  ["bachtuoc", "Bạch tuộc", "bachtuoc", 180, 100000, 100000],
  ["muc", "Mực", "muc", 180, 100000, null],
  ["tom", "Tôm", "tom", 180, 100000, 100000],
  ["so", "Sò nướng", "so", 1, 90000, null],
  ["basa", "Bao tử cá basa", "basa", 130, 45000, 45000],
  ["bachi_bo", "Ba chỉ bò Mỹ", "bo_bachi", 180, 100000, 100000],
  ["gu_bo", "Gù bò Mỹ", "bo_gu", 180, 120000, 120000],
  ["than_bo", "Thăn ngoại bò Mỹ", "bo_than", 180, 140000, null],
  ["bap_bo", "Bắp bò Mỹ", "bo_bap", 120, 80000, 90000],
  ["bo_cuon", "Bò cuộn nấm kim châm", "bo_cuon", 180, 100000, null],
  ["lasach", "Lá sách bò", "la_sach", 130, 80000, 90000],
  ["baroi", "Ba rọi heo", "heo_baroi", 180, 80000, 80000],
  ["nong_heo", "Nạc nọng heo", "heo_nong", 180, 90000, null],
  ["canh_ga", "Cánh gà", "canh_ga", 200, 60000, null],
  ["dh_phomai", "Đậu hủ phô mai", "dh_phomai", 1, 45000, 45000],
  ["thanh_cua", "Thanh cua", "thanh_cua", 1, 45000, 45000],
  ["ca_vien", "Cá viên", "ca_vien", 1, 45000, 45000],
  ["bo_vien", "Bò viên", "bo_vien", 1, 45000, 45000],
  ["tui_phuc", "Túi phúc", "tui_phuc", 1, 60000, 60000],
  ["dh_ki", "Đậu hủ ki", "dh_ki", 1, 30000, 30000],
  ["dh_non", "Đậu hủ non", "dh_non", 1, 30000, 30000],
  ["rau_tc", "Rau thập cẩm", "rau_tc", 1, 60000, 60000],
  ["nam_tc", "Nấm thập cẩm", "nam_tc", 1, 60000, 60000],
  ["nam_kc", "Nấm kim châm", "nam_kc", 1, 30000, 30000],
  ["nam_dc", "Nấm đông cô", "nam_dc", 1, 30000, 30000],
  ["nam_dg", "Nấm đùi gà", "nam_dg", 1, null, 30000],
  ["mong_toi", "Mồng tơi", "mong_toi", 1, 30000, 20000],
  ["tan_o", "Tần ô", "tan_o", 1, 20000, 20000],
  ["cai_thia", "Cải thìa", "cai_thia", 1, 20000, 20000],
  ["rau_muong", "Rau muống", "rau_muong", 1, 20000, 20000],
  ["cai_thao", "Cải thảo", "cai_thao", 1, 20000, 20000],
  ["bong_cai", "Bông cải trắng", "bong_cai", 1, 20000, 20000],
  ["khoai_tay", "Khoai tây", "khoai_tay", 1, 20000, 20000],
  ["mien", "Miến", "mien", 1, 30000, 20000],
  ["mi", "Mì", "mi", 1, 10000, 10000],
];
const unitOf = (ing, q) => (INGREDIENTS.find((i) => i.id === ing).unit === "g" ? `${q}g` : "1 phần");

// Đồ uống pha chế: Bếp làm, chưa có công thức nên chưa trừ kho.
const MADE = [
  ["cf_sua", "Cà phê sữa", 25000], ["cf_den", "Cà phê đen", 20000], ["cf_kd", "Cà phê không đường", 20000],
  ["bac_xiu", "Bạc xỉu", 25000], ["lt_nho", "Lục trà nho xanh", 45000], ["lt_vai", "Lục trà vải", 45000],
  ["lt_buoi", "Lục trà bưởi", 45000], ["lt_mangcau", "Lục trà mãng cầu", 45000], ["tq_khe", "Trà quả mộng khế", 45000],
  ["tq_mangcau", "Trà quả mộng mãng cầu", 45000], ["tq_dautam", "Trà quả mộng dâu tằm", 45000],
  ["hong_tra", "Hồng trà truyền thống", 45000], ["tra_sua", "Trà sữa ô long", 45000],
  ["cam_vat", "Cam vắt", 30000], ["cam_vat_kd", "Cam vắt không đá", 45000],
  ["nuoc_cam_l", "Nước cam (lớn)", 40000], ["nuoc_cam_n", "Nước cam (nhỏ)", 20000],
  ["chanh_l", "Nước chanh (lớn)", 30000], ["chanh_n", "Nước chanh (nhỏ)", 20000],
];
// Bia, nước đóng chai: waiter tự lấy, trừ kho ngay khi xác nhận.
const BOTTLED = [
  ["tiger_nau", 25000], ["tiger_bac", 27000], ["heineken", 26000], ["coca", 17000],
  ["fanta", 17000], ["nutri", 17000], ["fuze", 17000], ["nuoc_suoi", 10000],
];

const MENU = [
  ...FOOD.filter((f) => f[4]).map(([id, name, ing, q, price]) => ({
    id: "bbq_" + id, name, outlet: "bbq", station: "kitchen", price, unit: unitOf(ing, q), recipe: [[ing, q]],
  })),
  { id: "pot", name: "Nồi lẩu", outlet: "lau", station: "kitchen", kind: "pot", price: 0, unit: "1 nồi", recipe: [] },
  ...FOOD.filter((f) => f[5]).map(([id, name, ing, q, , price]) => ({
    id: "lau_" + id, name, outlet: "lau", station: "kitchen", needsPot: true, price, unit: unitOf(ing, q), recipe: [[ing, q]],
  })),
  { id: "side_kimchi", name: "Kim chi", outlet: "side", station: "kitchen", price: 20000, unit: "1 chén", recipe: [["kimchi", 1]] },
  ...MADE.map(([id, name, price]) => ({ id: "dr_" + id, name, outlet: "drink", station: "kitchen", price, unit: "ly", recipe: [] })),
  ...BOTTLED.map(([ing, price]) => ({
    id: "dr_" + ing, name: INGREDIENTS.find((i) => i.id === ing).name, outlet: "drink", station: "none", price, unit: "chai", recipe: [[ing, 1]],
  })),
];

export function seed() {
  return {
    config: {
      confirmTargetMin: 5, // V2: 5 phút xác nhận
      readyTargetMin: 5, // V2: 5 phút ra món
    },
    zones: [
      { id: "B1", name: "Khu BBQ", stove: "grill" },
      { id: "L1", name: "Khu Lẩu", stove: "induction" },
    ],
    tables: [
      ...range(20).map((n) => ({ id: "B" + n, zone: "B1", seats: 4 })),
      ...range(20).map((n) => ({ id: "L" + n, zone: "L1", seats: 4 })),
    ],
    staff: [
      // Waiter phục vụ cả hai khu. Muốn giới hạn lại thì bớt khu trong "zones".
      // Tên demo. Mỗi ca thật có 3 waiter + 2 bếp.
      { id: "w_minh", name: "Minh", role: "waiter", zones: ["B1", "L1"] },
      { id: "w_lan", name: "Lan", role: "waiter", zones: ["B1", "L1"] },
      { id: "k_bep", name: "Bếp", role: "kitchen", stations: ["kitchen"] },
      { id: "m_ca", name: "Quản lý ca", role: "manager" },
    ],
    ingredients: INGREDIENTS,
    // outlet: bbq (bàn bếp nướng) | lau (bàn bếp từ) | drink, side (mọi bàn)
    menu: MENU,
  };
}
