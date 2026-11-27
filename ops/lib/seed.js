// Dữ liệu demo: 2 khu, 12 bàn, 23 nguyên liệu, menu BBQ + Lẩu + đồ uống, 6 tài khoản.
// Số "allocation" là lượng quản lý cấp phát buổi sáng cho ngày hôm nay.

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

export const POTS = {
  single: { name: "Một ngăn", price: 99000, perSideMl: 2500 },
  twin: { name: "Uyên ương", price: 129000, perSideMl: 1500 },
};

export function seed() {
  return {
    config: {
      confirmTargetMin: 5, // V2: 5 phút xác nhận
      readyTargetMin: 5, // V2: 5 phút ra món
    },
    zones: [
      { id: "B1", name: "Sân vườn BBQ", stove: "grill" },
      { id: "L1", name: "Trong nhà Lẩu", stove: "induction" },
    ],
    tables: [
      ...["B01", "B02", "B03", "B04", "B05", "B06"].map((id) => ({ id, zone: "B1", seats: 6 })),
      ...["L01", "L02", "L03", "L04", "L05", "L06"].map((id) => ({ id, zone: "L1", seats: 4 })),
    ],
    staff: [
      // Waiter phục vụ cả hai khu. Muốn giới hạn lại thì bớt khu trong "zones".
      { id: "w_minh", name: "Minh", role: "waiter", zones: ["B1", "L1"] },
      { id: "w_lan", name: "Lan", role: "waiter", zones: ["B1", "L1"] },
      { id: "k_bep", name: "Bếp", role: "kitchen", stations: ["kitchen"] },
      { id: "m_ca", name: "Quản lý ca", role: "manager" },
    ],
    ingredients: [
      { id: "bo_bachi", name: "Ba chỉ bò Mỹ (nướng)", unit: "g", allocation: 8000 },
      { id: "suon_bo", name: "Sườn bò ướp", unit: "g", allocation: 5000 },
      { id: "heo_bachi", name: "Ba chỉ heo", unit: "g", allocation: 6000 },
      { id: "ga", name: "Đùi gà rút xương", unit: "g", allocation: 4000 },
      { id: "tom", name: "Tôm sú", unit: "con", allocation: 60 },
      { id: "muc", name: "Mực trứng", unit: "g", allocation: 3000 },
      { id: "bo_lat", name: "Ba chỉ bò Mỹ lát", unit: "g", allocation: 6000 },
      { id: "heo_lat", name: "Thăn heo lát", unit: "g", allocation: 4000 },
      { id: "la_sach", name: "Lá sách bò", unit: "g", allocation: 300 },
      { id: "vien_tom", name: "Viên tôm phô mai", unit: "viên", allocation: 120 },
      { id: "dau_hu", name: "Đậu hũ cá", unit: "miếng", allocation: 80 },
      { id: "rau", name: "Rau tổng hợp", unit: "rổ", allocation: 30 },
      { id: "nam", name: "Nấm tổng hợp", unit: "đĩa", allocation: 30 },
      { id: "mien", name: "Miến khoai lang", unit: "phần", allocation: 30 },
      { id: "cot_cay", name: "Cốt lẩu cay Tứ Xuyên", unit: "ml", allocation: 20000 },
      { id: "cot_nam", name: "Cốt lẩu nấm", unit: "ml", allocation: 12000 },
      { id: "cot_cachua", name: "Cốt lẩu cà chua", unit: "ml", allocation: 9000 },
      { id: "cot_xuong", name: "Nước hầm xương", unit: "ml", allocation: 9000 },
      { id: "tra_base", name: "Cốt trà đào", unit: "ml", allocation: 6000 },
      { id: "chanh", name: "Chanh tươi", unit: "quả", allocation: 60 },
      { id: "bia", name: "Bia Tiger", unit: "chai", allocation: 48 },
      { id: "coca", name: "Coca-Cola", unit: "lon", allocation: 48 },
      { id: "nuoc", name: "Nước suối", unit: "chai", allocation: 48 },
    ],
    // outlet: bbq (bàn bếp nướng) | lau (bàn bếp từ) | drink (mọi bàn)
    menu: [
      { id: "bbq_bachi_bo", name: "Ba chỉ bò Mỹ", outlet: "bbq", station: "kitchen", price: 189000, unit: "200g", recipe: [["bo_bachi", 200]] },
      { id: "bbq_suon_bo", name: "Sườn bò ướp sốt Hàn", outlet: "bbq", station: "kitchen", price: 229000, unit: "250g", recipe: [["suon_bo", 250]] },
      { id: "bbq_bachi_heo", name: "Ba chỉ heo nướng", outlet: "bbq", station: "kitchen", price: 129000, unit: "250g", recipe: [["heo_bachi", 250]] },
      { id: "bbq_ga", name: "Đùi gà rút xương", outlet: "bbq", station: "kitchen", price: 119000, unit: "250g", recipe: [["ga", 250]] },
      { id: "bbq_tom", name: "Tôm sú nướng muối ớt", outlet: "bbq", station: "kitchen", price: 169000, unit: "6 con", recipe: [["tom", 6]] },
      { id: "bbq_muc", name: "Mực trứng nướng", outlet: "bbq", station: "kitchen", price: 159000, unit: "300g", recipe: [["muc", 300]] },

      { id: "pot", name: "Nồi lẩu", outlet: "lau", station: "kitchen", kind: "pot", price: 0, unit: "1 nồi", recipe: [] },
      { id: "lau_bo", name: "Ba chỉ bò Mỹ lát", outlet: "lau", station: "kitchen", needsPot: true, price: 149000, unit: "150g", recipe: [["bo_lat", 150]] },
      { id: "lau_heo", name: "Thăn heo lát", outlet: "lau", station: "kitchen", needsPot: true, price: 99000, unit: "150g", recipe: [["heo_lat", 150]] },
      { id: "lau_lasach", name: "Lá sách bò", outlet: "lau", station: "kitchen", needsPot: true, price: 89000, unit: "150g", recipe: [["la_sach", 150]] },
      { id: "lau_vientom", name: "Viên tôm phô mai", outlet: "lau", station: "kitchen", needsPot: true, price: 69000, unit: "6 viên", recipe: [["vien_tom", 6]] },
      { id: "lau_dauhu", name: "Đậu hũ cá", outlet: "lau", station: "kitchen", needsPot: true, price: 49000, unit: "8 miếng", recipe: [["dau_hu", 8]] },
      { id: "lau_rau", name: "Rau tổng hợp", outlet: "lau", station: "kitchen", needsPot: true, price: 49000, unit: "1 rổ", recipe: [["rau", 1]] },
      { id: "lau_nam", name: "Nấm tổng hợp", outlet: "lau", station: "kitchen", needsPot: true, price: 59000, unit: "1 đĩa", recipe: [["nam", 1]] },
      { id: "lau_mien", name: "Miến khoai lang", outlet: "lau", station: "kitchen", needsPot: true, price: 29000, unit: "1 phần", recipe: [["mien", 1]] },

      { id: "dr_tradao", name: "Trà đào cam sả", outlet: "drink", station: "kitchen", price: 49000, unit: "ly", recipe: [["tra_base", 200]] },
      { id: "dr_chanh", name: "Nước chanh tươi", outlet: "drink", station: "kitchen", price: 35000, unit: "ly", recipe: [["chanh", 2]] },
      { id: "dr_bia", name: "Bia Tiger", outlet: "drink", station: "none", price: 30000, unit: "chai", recipe: [["bia", 1]] },
      { id: "dr_coca", name: "Coca-Cola", outlet: "drink", station: "none", price: 25000, unit: "lon", recipe: [["coca", 1]] },
      { id: "dr_nuoc", name: "Nước suối", outlet: "drink", station: "none", price: 15000, unit: "chai", recipe: [["nuoc", 1]] },
    ],
  };
}
