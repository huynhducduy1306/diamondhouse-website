// Dữ liệu theo Menu V2 trên website (components/dining/sets.js và data.js),
// file định lượng set nướng (LẨU_NƯỚNG_TỨ_XUYÊN.xlsx) và phiếu thu thập
// thông tin: 20 bàn nướng, 20 bàn lẩu.
// Sửa menu website thì sửa cả file này (hai app chạy riêng, chưa dùng chung dữ liệu).
// Số "allocation" (cấp phát buổi sáng) là SỐ DEMO — chưa có định mức kho.
// Còn tạm: định lượng set lẩu, món ăn bếp, cơm trưa và đồ pha chế; ngăn thứ hai
// của nồi lẩu; số ghế mỗi bàn (4).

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
// TẠM: định lượng set lẩu lấy 1 khẩu phần gọi lẻ cho mỗi món, chờ nhà hàng gửi.
const LAU_BASE = [["nam_tc", 1], ["rau_tc", 1], ["mien", 1], ["dh_ki", 1], ["thanh_cua", 1], ["bo_bap", 120], ["bo_gu", 180], ["bo_bachi", 180]];
export const POTS = {
  broth: { name: "Nước lẩu Tứ Xuyên", sides: 2, price: 100000, perSideMl: 1500, recipe: [] },
  lau01: {
    name: "Lẩu 01", sides: 2, price: 550000, perSideMl: 1500, guests: "2–3 khách",
    includes: "Nấm thập cẩm, rau thập cẩm, miến/mì, bắp bò Mỹ, gù bò Mỹ, ba chỉ bò Mỹ, cá viên, đậu hũ ky, thanh cua",
    recipe: [...LAU_BASE, ["ca_vien", 1]],
  },
  lau02: {
    name: "Lẩu 02", sides: 2, price: 850000, perSideMl: 1500, guests: "3–4 khách",
    includes: "Nấm thập cẩm, rau thập cẩm, miến/mì, bắp bò Mỹ, gù bò Mỹ, ba chỉ bò Mỹ, bò viên, đậu hũ ky, thanh cua, túi phúc, đậu hũ phô mai",
    recipe: [...LAU_BASE, ["bo_vien", 1], ["tui_phuc", 1], ["dh_phomai", 1]],
  },
  lau03: {
    name: "Lẩu 03", sides: 2, price: 1200000, perSideMl: 1500, guests: "4–6 khách",
    includes: "Nấm thập cẩm, rau thập cẩm, miến/mì, bắp bò Mỹ, lá sách bò, ba chỉ bò Mỹ, gù bò Mỹ, đậu hũ ky, đậu hũ phô mai, bạch tuộc, bò viên, cá viên, tôm phỉ thúy, túi phúc",
    recipe: [["nam_tc", 1], ["rau_tc", 1], ["mien", 1], ["dh_ki", 1], ["bo_bap", 120], ["la_sach", 120], ["bo_bachi", 180], ["bo_gu", 180],
      ["dh_phomai", 1], ["bachtuoc", 180], ["bo_vien", 1], ["ca_vien", 1], ["tom", 180], ["tui_phuc", 1]],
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

// Set nướng Nướng 01–06 (Menu V2). Định lượng theo file LẨU_NƯỚNG_TỨ_XUYÊN.xlsx.
// Chỉ trừ kho phần đạm, kim chi, salad, cơm, nấm kim châm; rau ăn kèm
// (xà lách, cà rốt, dưa leo, tía tô, cà tím) chưa theo dõi.
// "Bò chiên cơm" trong file tính vào ba chỉ bò Mỹ (cùng đơn giá).
const GRILL_SETS = [
  { id: "nuong01", name: "Nướng 01 (2 người)", price: 400000,
    desc: "Ba chỉ bò Mỹ, gù bò Mỹ, ba chỉ heo, cánh gà, xúc xích, kim chi, salad giấm, cơm, rau ăn kèm",
    recipe: [["bo_bachi", 100], ["nam_kc", 0.5], ["bo_gu", 150], ["heo_baroi", 150], ["canh_ga", 200], ["salad", 1], ["com", 1], ["xuc_xich", 100], ["kimchi", 2]] },
  { id: "nuong02", name: "Nướng 02 (2 người)", price: 500000,
    desc: "Ba chỉ bò Mỹ, gù bò Mỹ, ba chỉ heo, cánh gà, tôm, bạch tuộc, kim chi, salad giấm, cơm, rau ăn kèm",
    recipe: [["bo_bachi", 100], ["nam_kc", 0.5], ["bo_gu", 150], ["heo_baroi", 150], ["canh_ga", 200], ["salad", 1], ["com", 1], ["kimchi", 2], ["tom", 150], ["bachtuoc", 150]] },
  { id: "nuong03", name: "Nướng 03 (4 người)", price: 800000,
    desc: "Ba chỉ bò Mỹ, gù bò Mỹ, ba chỉ heo, cánh gà, nạc nọng heo, bạch tuộc, cơm chiên bò, kim chi, salad giấm, rau ăn kèm",
    recipe: [["bo_bachi", 300], ["nam_kc", 1], ["bo_gu", 200], ["heo_baroi", 200], ["canh_ga", 400], ["salad", 1], ["com", 1], ["heo_nong", 200], ["bachtuoc", 200], ["kimchi", 2]] },
  { id: "nuong04", name: "Nướng 04 (4 người)", price: 1000000,
    desc: "Ba chỉ bò Mỹ, gù bò Mỹ, ba chỉ heo, cánh gà, nạc nọng heo, bạch tuộc, tôm, sò nướng, cơm chiên bò, kim chi, salad giấm, rau ăn kèm",
    recipe: [["bo_bachi", 300], ["nam_kc", 1], ["bo_gu", 180], ["heo_baroi", 180], ["canh_ga", 200], ["salad", 1], ["com", 1], ["heo_nong", 180], ["bachtuoc", 180], ["kimchi", 2], ["so", 1], ["tom", 200]] },
  { id: "nuong05", name: "Nướng 05 (6 người)", price: 1200000,
    desc: "Ba chỉ bò Mỹ, gù bò Mỹ, ba chỉ heo, cánh gà, nạc nọng heo, bạch tuộc, cơm chiên bò, kim chi, salad giấm, rau ăn kèm",
    recipe: [["bo_bachi", 400], ["nam_kc", 1], ["bo_gu", 400], ["heo_baroi", 400], ["canh_ga", 500], ["salad", 1], ["com", 1], ["heo_nong", 400], ["bachtuoc", 400], ["kimchi", 2]] },
  { id: "nuong06", name: "Nướng 06 (6 người)", price: 1500000,
    desc: "Cơm chiên bò kim chi, ba chỉ bò Mỹ cuộn nấm, gù bò Mỹ, ba chỉ heo, nạc nọng heo, cánh gà, bạch tuộc, tôm, sò nướng, rau ăn kèm, salad dầu giấm",
    recipe: [["bo_bachi", 400], ["nam_kc", 1], ["bo_gu", 400], ["heo_baroi", 400], ["canh_ga", 500], ["salad", 1], ["com", 1], ["heo_nong", 400], ["bachtuoc", 400], ["kimchi", 2], ["tom", 400], ["so", 1]] },
];

// Cơm Việt (Menu V2, phục vụ bữa trưa), giá mỗi khách. Chưa có định lượng nên chưa trừ kho.
const LUNCH = [
  ["01", "Salad dầu giấm, rau muống xào tỏi, gà xào sả ớt, cá kho, canh cải thịt bằm, cơm trắng, tráng miệng"],
  ["02", "Salad dầu giấm, rau luộc kho quẹt, sườn ram mặn, cá diêu hồng chiên sốt xoài, canh bí đỏ thịt bằm, cơm trắng, tráng miệng"],
  ["03", "Salad dầu giấm, cải thìa xào dầu hào, mực xào chua ngọt, thịt kho trứng, canh bầu tôm/thịt, cơm trắng, tráng miệng"],
  ["04", "Rau xào, salad trộn, cá kho tộ/cá chiên, trứng chiên hành, canh cải thịt bằm, cơm trắng"],
  ["05", "Rau xào, salad trộn, gà kho, trứng chiên hành, canh chua, cơm trắng"],
  ["06", "Rau xào, salad trộn, thịt kho, trứng chiên hành, canh cải thịt bằm, cơm trắng"],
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
// Nhóm hiển thị trên menu QR (app/qr/[table]). Món không có nhóm rơi vào "Ăn kèm".
const TOPPING_GROUP = {
  "Bò": ["bo_bachi", "bo_gu", "bo_than", "bo_bap", "bo_cuon", "la_sach"],
  "Heo, gà": ["heo_baroi", "heo_nong", "canh_ga"],
  "Hải sản": ["bachtuoc", "muc", "tom", "so", "basa"],
  "Viên, đậu hủ": ["thanh_cua", "ca_vien", "bo_vien", "tui_phuc", "dh_phomai", "dh_ki", "dh_non"],
  "Nấm, rau": ["nam_tc", "nam_kc", "nam_dg", "nam_dc", "rau_tc", "mong_toi", "tan_o", "cai_thia", "cai_thao", "rau_muong", "bong_cai", "khoai_tay"],
};
const toppingGroup = (ing) => Object.keys(TOPPING_GROUP).find((g) => TOPPING_GROUP[g].includes(ing)) || "Ăn kèm";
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
const drinkGroup = (id) => (/^(cf_|bac_xiu)/.test(id) ? "Cà phê" : /^(cam_|nuoc_cam|chanh)/.test(id) ? "Nước trái cây" : "Trà");
// Bia, nước đóng chai: waiter tự lấy, trừ kho ngay khi xác nhận.
const BOTTLED = [
  ["tiger_nau", 25000], ["tiger_bac", 27000], ["heineken", 26000], ["coca", 17000],
  ["fanta", 17000], ["nutri", 17000], ["fuze", 17000], ["nuoc_suoi", 10000],
];

// outlet: bbq (set nướng, bàn bếp nướng) | lau (nồi, bàn bếp từ) | topping, lunch, dish, drink (mọi bàn)
// needsPot: ở bàn đã gọi nồi, topping chờ nồi ra trước rồi mới làm.
const MENU = [
  ...GRILL_SETS.map((x) => ({ ...x, id: "set_" + x.id, outlet: "bbq", station: "kitchen", unit: "1 set" })),
  { id: "pot", name: "Nồi lẩu", outlet: "lau", station: "kitchen", kind: "pot", price: 0, unit: "1 nồi", recipe: [] },
  ...TOPPINGS.map(([ing, price, q]) => ({
    id: "tp_" + ing, name: ingName(ing), outlet: "topping", group: toppingGroup(ing), station: "kitchen", needsPot: true, price, unit: unitOf(ing, q), recipe: [[ing, q]],
  })),
  ...LUNCH.map(([n, desc]) => ({ id: "lunch_" + n, name: "Cơm Việt Set " + n, outlet: "lunch", station: "kitchen", price: 100000, unit: "1 khách", desc, recipe: [] })),
  ...DISHES.map(([id, name, price]) => ({ id: "dish_" + id, name, outlet: "dish", station: "kitchen", price, unit: "1 đĩa", recipe: [] })),
  ...MADE.map(([id, name, price]) => ({ id: "dr_" + id, name, outlet: "drink", group: drinkGroup(id), station: "kitchen", price, unit: "ly", recipe: [] })),
  ...BOTTLED.map(([ing, price]) => ({
    id: "dr_" + ing, name: ingName(ing), outlet: "drink", group: "Bia, nước đóng chai", station: "none", price, unit: "chai", recipe: [[ing, 1]],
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
    // Tài khoản theo vai trò; mã PIN đặt trong biến môi trường (xem lib/auth.js).
    // Waiter phục vụ cả hai khu. Muốn giới hạn lại thì bớt khu trong "zones".
    staff: [
      ...[1, 2, 3, 4, 5, 6].map((n) => ({ id: "w" + n, name: "Phục vụ " + n, role: "waiter", zones: ["B1", "L1"] })),
      ...[1, 2, 3, 4].map((n) => ({ id: "k" + n, name: "Bếp " + n, role: "kitchen", stations: ["kitchen"] })),
      { id: "m1", name: "Quản lý", role: "manager" },
    ],
    ingredients: INGREDIENTS,
    menu: MENU,
  };
}
