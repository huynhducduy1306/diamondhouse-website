// Dữ liệu theo menu chính thức (12/2026), file định lượng set nướng
// (LẨU_NƯỚNG_TỨ_XUYÊN.xlsx) và "Phiếu thu thập thông tin nhà hàng":
// 20 bàn nướng, 20 bàn lẩu.
// Số "allocation" (cấp phát buổi sáng) là SỐ DEMO — chưa có định mức kho.
// Còn tạm: định lượng set nướng 1/2, set lẩu và món ăn bếp, ngăn thứ hai của nồi lẩu,
// số ghế mỗi bàn (4), công thức đồ uống pha chế (chưa trừ kho).

export const STATIONS = {
  kitchen: "Bếp",
  none: "Không qua trạm",
};

// Nồi lẩu 2 ngăn: khách chọn nước cho từng ngăn + cấp cay.
// CHƯA XÁC NHẬN: ngăn không cay là nước gì (đang ghi "Nước thanh").
export const BROTHS = [
  { id: "spicy", name: "Cay Tứ Xuyên", ing: "cot_cay", spicy: true, color: "#C8202F" },
  { id: "clear", name: "Nước thanh", ing: "cot_thanh", spicy: false, color: "#E2C46A" },
];

// Mỗi "nồi" là một món có chọn nước lẩu. Set lẩu cũng là nồi, kèm thêm món.
// recipe: nguyên liệu kèm theo nồi (ngoài nước lẩu).
export const POTS = {
  broth: { name: "Nước lẩu Tứ Xuyên", sides: 2, price: 100000, perSideMl: 1500, recipe: [] },
  set2: {
    name: "Set lẩu 2 người",
    sides: 2,
    price: 550000,
    perSideMl: 1500,
    includes: "Ba chỉ bò Mỹ, bắp bò Mỹ, lá sách bò, thanh cua, cá viên chiên, nấm thập cẩm, rau thập cẩm, miến/mì, đậu hủ ki",
    // TẠM: lấy khẩu phần gọi lẻ, chờ nhà hàng gửi định lượng set lẩu.
    recipe: [["bo_bachi", 180], ["bo_bap", 120], ["la_sach", 120], ["thanh_cua", 1], ["ca_vien", 1], ["nam_tc", 1], ["rau_tc", 1], ["mien", 1], ["dh_ki", 1]],
  },
};

const range = (n) => Array.from({ length: n }, (_, i) => String(i + 1).padStart(2, "0"));

// [id nguyên liệu, tên, đơn vị, cấp phát demo]
const ING = [
  ["bachtuoc", "Bạch tuộc", "g", 5000], ["muc", "Mực", "g", 3000], ["tom", "Tôm", "g", 5000],
  ["so", "Sò", "phần", 20], ["basa", "Bao tử cá basa", "phần", 30],
  ["bo_bachi", "Ba chỉ bò Mỹ", "g", 8000], ["bo_gu", "Gù bò Mỹ", "g", 5000], ["bo_than", "Thăn ngoại bò Mỹ", "g", 3000],
  ["bo_bap", "Bắp bò Mỹ", "g", 3000], ["bo_cuon", "Bò cuộn nấm", "g", 3000], ["la_sach", "Lá sách bò", "g", 300],
  ["heo_baroi", "Ba rọi heo", "g", 6000], ["heo_nong", "Nạc nọng heo", "g", 3000], ["canh_ga", "Cánh gà", "g", 5000],
  ["xuc_xich", "Xúc xích", "g", 2000],
  ["dh_phomai", "Đậu hủ phô mai", "phần", 30], ["thanh_cua", "Thanh cua", "phần", 30], ["ca_vien", "Cá viên", "phần", 30],
  ["bo_vien", "Bò viên", "phần", 30], ["tui_phuc", "Túi phúc", "phần", 20], ["dh_ki", "Đậu hủ ki", "phần", 30], ["dh_non", "Đậu hủ non", "phần", 30],
  ["rau_tc", "Rau thập cẩm", "phần", 30], ["nam_tc", "Nấm thập cẩm", "phần", 30], ["nam_kc", "Nấm kim châm", "phần", 30],
  ["nam_dc", "Nấm đông cô", "phần", 30], ["nam_dg", "Nấm đùi gà", "phần", 30], ["mong_toi", "Mồng tơi", "phần", 30],
  ["tan_o", "Tần ô", "phần", 30], ["cai_thia", "Cải thìa", "phần", 30], ["rau_muong", "Rau muống", "phần", 30],
  ["cai_thao", "Cải thảo", "phần", 30], ["bong_cai", "Bông cải trắng", "phần", 30], ["khoai_tay", "Khoai tây", "phần", 30],
  ["mien", "Miến", "phần", 30], ["mi", "Mì", "phần", 40], ["com", "Cơm trắng", "phần", 40], ["kimchi", "Kim chi", "phần", 60],
  ["salad", "Salad giấm", "phần", 30],
  ["cot_cay", "Cốt lẩu cay Tứ Xuyên", "ml", 30000], ["cot_thanh", "Nước lẩu thanh", "ml", 20000],
  ["tiger_nau", "Bia Tiger nâu", "chai", 48], ["tiger_bac", "Bia Tiger bạc", "chai", 48], ["heineken", "Bia Heineken 250ml", "chai", 48],
  ["coca", "Coca-Cola", "chai", 24], ["fanta", "Fanta cam", "chai", 24], ["nutri", "Nutri dâu", "chai", 24],
  ["fuze", "Trà Fuze vải", "chai", 24], ["nuoc_suoi", "Nước suối", "chai", 48],
];
const INGREDIENTS = ING.map(([id, name, unit, allocation]) => ({ id, name, unit, allocation }));
const ingName = (id) => INGREDIENTS.find((i) => i.id === id).name;

// Set nướng trên menu in. CHƯA CÓ ĐỊNH LƯỢNG nên chưa trừ kho.
const SETS = [
  { id: "set_nuong1", name: "Set nướng 1 (2 người)", price: 400000,
    desc: "Cơm chiên bò kim chi, ba chỉ bò Mỹ cuộn nấm, gù bò Mỹ, ba chỉ heo, cánh gà, xúc xích, kim chi, rau ăn kèm, salad giấm",
    recipe: [] },
  { id: "set_nuong2", name: "Set nướng 2 (2 người)", price: 500000,
    desc: "Như set 1, thêm bạch tuộc và tôm",
    recipe: [] },
];

// Set đoàn: bán riêng, KHÔNG có trên menu in (không hiện trên website).
// Định lượng theo file LẨU_NƯỚNG_TỨ_XUYÊN.xlsx. Chỉ trừ kho phần đạm, kim chi,
// salad, cơm, nấm kim châm; rau ăn kèm (xà lách, cà rốt, dưa leo, tía tô, cà tím) chưa theo dõi.
// "Bò chiên cơm" trong file tính vào ba chỉ bò Mỹ (cùng đơn giá).
const GROUP_SETS = [
  { id: "doan2_a", name: "Set đoàn 2 người – Tiêu chuẩn", price: 400000,
    desc: "Ba chỉ bò Mỹ, gù bò Mỹ, ba chỉ heo, cánh gà, xúc xích, kim chi, salad giấm, cơm, rau ăn kèm",
    recipe: [["bo_bachi", 100], ["nam_kc", 0.5], ["bo_gu", 150], ["heo_baroi", 150], ["canh_ga", 200], ["salad", 1], ["com", 1], ["xuc_xich", 100], ["kimchi", 2]] },
  { id: "doan2_b", name: "Set đoàn 2 người – Hải sản", price: 500000,
    desc: "Ba chỉ bò Mỹ, gù bò Mỹ, ba chỉ heo, cánh gà, tôm, bạch tuộc, kim chi, salad giấm, cơm, rau ăn kèm",
    recipe: [["bo_bachi", 100], ["nam_kc", 0.5], ["bo_gu", 150], ["heo_baroi", 150], ["canh_ga", 200], ["salad", 1], ["com", 1], ["kimchi", 2], ["tom", 150], ["bachtuoc", 150]] },
  { id: "doan4_a", name: "Set đoàn 4 người – Tiêu chuẩn", price: 800000,
    desc: "Ba chỉ bò Mỹ, gù bò Mỹ, ba chỉ heo, cánh gà, nạc nọng heo, bạch tuộc, cơm chiên bò, kim chi, salad giấm, rau ăn kèm",
    recipe: [["bo_bachi", 300], ["nam_kc", 1], ["bo_gu", 200], ["heo_baroi", 200], ["canh_ga", 400], ["salad", 1], ["com", 1], ["heo_nong", 200], ["bachtuoc", 200], ["kimchi", 2]] },
  { id: "doan4_b", name: "Set đoàn 4 người – Hải sản", price: 1000000,
    desc: "Ba chỉ bò Mỹ, gù bò Mỹ, ba chỉ heo, cánh gà, nạc nọng heo, bạch tuộc, tôm, sò nướng, cơm chiên bò, kim chi, salad giấm, rau ăn kèm",
    recipe: [["bo_bachi", 300], ["nam_kc", 1], ["bo_gu", 180], ["heo_baroi", 180], ["canh_ga", 200], ["salad", 1], ["com", 1], ["heo_nong", 180], ["bachtuoc", 180], ["kimchi", 2], ["so", 1], ["tom", 200]] },
  { id: "doan6_a", name: "Set đoàn 6 người – Tiêu chuẩn", price: 1200000,
    desc: "Ba chỉ bò Mỹ, gù bò Mỹ, ba chỉ heo, cánh gà, nạc nọng heo, bạch tuộc, cơm chiên bò, kim chi, salad giấm, rau ăn kèm",
    recipe: [["bo_bachi", 400], ["nam_kc", 1], ["bo_gu", 400], ["heo_baroi", 400], ["canh_ga", 500], ["salad", 1], ["com", 1], ["heo_nong", 400], ["bachtuoc", 400], ["kimchi", 2]] },
  { id: "doan6_b", name: "Set đoàn 6 người – Hải sản", price: 1500000,
    desc: "Như set đoàn 6 người tiêu chuẩn, thêm tôm và sò nướng",
    recipe: [["bo_bachi", 400], ["nam_kc", 1], ["bo_gu", 400], ["heo_baroi", 400], ["canh_ga", 500], ["salad", 1], ["com", 1], ["heo_nong", 400], ["bachtuoc", 400], ["kimchi", 2], ["tom", 400], ["so", 1]] },
];

// Topping (nướng hoặc nhúng lẩu, gọi được ở mọi bàn): [id nguyên liệu, giá, khẩu phần]
const TOPPINGS = [
  ["bo_bachi", 100000, 180], ["bo_gu", 120000, 180], ["bo_than", 140000, 180], ["bo_bap", 90000, 120],
  ["bo_cuon", 100000, 180], ["la_sach", 90000, 120], ["heo_baroi", 80000, 180], ["heo_nong", 90000, 180],
  ["canh_ga", 60000, 200], ["bachtuoc", 100000, 180], ["muc", 100000, 180], ["tom", 100000, 180],
  ["so", 90000, 1], ["basa", 45000, 1],
  ["thanh_cua", 45000, 1], ["ca_vien", 45000, 1], ["bo_vien", 45000, 1], ["tui_phuc", 60000, 1],
  ["dh_phomai", 45000, 1], ["dh_ki", 30000, 1], ["dh_non", 20000, 1],
  ["nam_tc", 60000, 1], ["nam_kc", 30000, 1], ["nam_dg", 30000, 1], ["nam_dc", 30000, 1],
  ["rau_tc", 60000, 1], ["mong_toi", 20000, 1], ["tan_o", 20000, 1], ["cai_thia", 20000, 1], ["cai_thao", 20000, 1],
  ["rau_muong", 20000, 1], ["bong_cai", 20000, 1], ["khoai_tay", 20000, 1],
  ["mien", 20000, 1], ["mi", 10000, 1], ["com", 10000, 1], ["kimchi", 20000, 1],
];
const unitOf = (ing, q) => (INGREDIENTS.find((i) => i.id === ing).unit === "g" ? `${q}g` : "1 phần");

// Món ăn do Bếp nấu (mọi bàn). Chưa có định lượng nên chưa trừ kho.
const DISHES = [
  ["boluclac", "Bò lúc lắc khoai tây chiên", 170000], ["nui_bo", "Nui bò lúc lắc", 170000],
  ["canhga_bo", "Cánh gà sốt bơ tỏi", 100000], ["com_haisan", "Cơm chiên hải sản", 100000],
  ["mi_haisan", "Mì xào hải sản", 150000], ["xucxich_chien", "Xúc xích chiên", 80000],
];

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

// outlet: bbq (set nướng), group (set đoàn) — bàn bếp nướng | lau (nồi, bàn bếp từ) | topping, dish, drink (mọi bàn)
// needsPot: ở bàn đã gọi nồi, topping chờ nồi ra trước rồi mới làm.
const MENU = [
  ...SETS.map((x) => ({ ...x, outlet: "bbq", station: "kitchen", unit: "1 set" })),
  ...GROUP_SETS.map((x) => ({ ...x, id: "set_" + x.id, outlet: "group", station: "kitchen", unit: "1 set" })),
  { id: "pot", name: "Nồi lẩu", outlet: "lau", station: "kitchen", kind: "pot", price: 0, unit: "1 nồi", recipe: [] },
  ...TOPPINGS.map(([ing, price, q]) => ({
    id: "tp_" + ing, name: ingName(ing), outlet: "topping", station: "kitchen", needsPot: true, price, unit: unitOf(ing, q), recipe: [[ing, q]],
  })),
  ...DISHES.map(([id, name, price]) => ({ id: "dish_" + id, name, outlet: "dish", station: "kitchen", price, unit: "1 đĩa", recipe: [] })),
  ...MADE.map(([id, name, price]) => ({ id: "dr_" + id, name, outlet: "drink", station: "kitchen", price, unit: "ly", recipe: [] })),
  ...BOTTLED.map(([ing, price]) => ({
    id: "dr_" + ing, name: ingName(ing), outlet: "drink", station: "none", price, unit: "chai", recipe: [[ing, 1]],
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
    menu: MENU,
  };
}
