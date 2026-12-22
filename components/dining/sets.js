// Set menu: sửa món, giá, thêm bớt set tại đây.
//
// Nguồn: poster "Thực đơn set menu 100K", bảng Menu 1-2-3 ăn trưa và file
// "SET MENU PARTY Hai San.docx" (2026-2027).
//
// price: giá bằng đồng, null = khách hỏi giá. unit: chữ sau giá.
// lunchOnly: true = chỉ nhận giờ trong khung lunchHours.
// image: ảnh thẻ; menu có image riêng thì popup dùng ảnh đó.
// minGuests: số khách tối thiểu để đặt set.

import { menu, outlets } from "./data";

// CHƯA XÁC NHẬN: khung giờ ăn trưa nhà hàng nhận set trưa.
export const lunchHours = { from: "10:30", to: "14:00", suggest: "11:30" };

// Bữa ăn khách chọn. suggest: giờ điền sẵn vào form khi đặt set từ bữa đó.
export const meals = [
  { id: "trua", label: "Ăn trưa", suggest: lunchHours.suggest },
  { id: "toi", label: "Ăn tối", suggest: "18:30" },
];

// meals của mỗi nhóm: nhóm đó phục vụ bữa nào.
export const setGroups = [
  {
    id: "trua",
    title: "Cơm trưa",
    label: "Set cơm trưa",
    meals: ["trua"],
    packages: [
      {
        id: "trua-100",
        name: "Set trưa 100K",
        image: "/images/dining/set-1.webp",
        price: 100000,
        unit: "",
        note: "Áp dụng cho đoàn từ 2 khách.",
        lunchOnly: true,
        minGuests: 2,
        menus: [
          { name: "Set 1", image: "/images/dining/set-1.webp", dishes: ["Rau xào", "Salad trộn", "Cá kho tộ hoặc cá chiên", "Trứng chiên hành", "Canh cải thịt bằm", "Cơm trắng"] },
          { name: "Set 2", image: "/images/dining/set-2.webp", dishes: ["Rau xào", "Salad trộn", "Gà kho", "Trứng chiên hành", "Canh chua", "Cơm trắng"] },
          { name: "Set 3", image: "/images/dining/set-3.webp", dishes: ["Rau xào", "Salad trộn", "Thịt kho", "Trứng chiên hành", "Canh cải thịt bằm", "Cơm trắng"] },
        ],
      },
      {
        id: "trua-7-mon",
        name: "Set trưa 7 món",
        image: "/images/v2/restaurant-table-sm.webp",
        price: null, // CHƯA XÁC NHẬN: bảng menu không ghi giá
        unit: "",
        note: "Đã gồm cơm trắng và tráng miệng.",
        lunchOnly: true,
        minGuests: 1,
        menus: [
          { name: "Menu 1", dishes: ["Salad dầu giấm", "Rau muống xào tỏi", "Gà xào sả ớt", "Cá kho", "Canh cải thịt bằm", "Cơm trắng", "Tráng miệng"] },
          { name: "Menu 2", dishes: ["Salad dầu giấm", "Rau luộc kho quẹt", "Sườn ram mặn", "Cá diêu hồng chiên sốt xoài", "Canh bí đỏ thịt bằm", "Cơm trắng", "Tráng miệng"] },
          { name: "Menu 3", dishes: ["Salad dầu giấm", "Cải thìa xào dầu hào", "Mực xào chua ngọt", "Thịt kho trứng", "Canh bầu tôm hoặc thịt", "Cơm trắng", "Tráng miệng"] },
        ],
      },
    ],
  },
  {
    id: "party",
    title: "Party hải sản",
    label: "Party hải sản (trưa hoặc tối)",
    meals: ["trua", "toi"],
    packages: [
      {
        id: "party-250",
        name: "Party hải sản 250K",
        image: "/images/v2/restaurant-terrace-sm.webp",
        price: 250000,
        unit: "/ khách",
        note: "Bảy món, đã gồm lẩu và tráng miệng.",
        minGuests: 1,
        menus: [
          { name: "Menu 1", dishes: ["Gỏi bò bóp thấu", "Mực xào sa tế", "Chả giò hải sản", "Tôm hấp nước dừa", "Cơm chiên cá mặn", "Lẩu hải sản", "Tráng miệng"] },
          { name: "Menu 2", dishes: ["Súp hải sản", "Mực chiên giòn", "Tôm hấp nước dừa", "Cơm chiên sốt X.O", "Cá chim hấp giấy bạc", "Lẩu gà", "Tráng miệng"] },
        ],
      },
      {
        id: "party-300",
        name: "Party hải sản 300K",
        image: "/images/v2/event-dinner-sm.webp",
        price: 300000,
        unit: "/ khách",
        note: "Bảy món, đã gồm lẩu và tráng miệng.",
        minGuests: 1,
        menus: [
          { name: "Menu 1", dishes: ["Súp hải sản", "Ốc hương hấp sả", "Tôm hấp nước dừa", "Gà hấp lá chanh", "Cơm chiên hải sản", "Lẩu cá bớp", "Tráng miệng"] },
          { name: "Menu 2", dishes: ["Gỏi gà", "Mực xào sa tế", "Cơm chiên hải sản", "Cá chim nướng giấy bạc", "Tôm hấp bia", "Lẩu nấm thập cẩm", "Tráng miệng"] },
        ],
      },
      {
        id: "party-400",
        name: "Party hải sản 400K",
        image: "/images/v2/event-table-sm.webp",
        price: 400000,
        unit: "/ khách",
        note: "Tám món, đã gồm lẩu và tráng miệng.",
        minGuests: 1,
        menus: [
          { name: "Menu 1", dishes: ["Gỏi ngó sen tôm thịt", "Mực chiên xù", "Chả giò hải sản", "Ốc hương hấp sả", "Cá mú chưng tương", "Tôm hấp nước dừa", "Lẩu Tứ Xuyên", "Tráng miệng"] },
          { name: "Menu 2", dishes: ["Gỏi hải sản", "Cá mú chưng tương", "Chả giò hải sản", "Tôm hấp nước dừa", "Cháo hàu", "Gà hấp lá chanh", "Lẩu hải sản", "Tráng miệng"] },
        ],
      },
    ],
  },
];

// BBQ và lẩu gọi món lẻ, chỉ hiện ở trang chủ. Tên, ảnh, món lấy từ data.js;
// ở đây chỉ chọn nhóm món nào nằm trong popup nào.
const alaCarteGroups = {
  bbq: ["Bò Mỹ", "Heo, gà & hải sản", "Nấm", "Rau"],
  lau: ["Bò Mỹ", "Heo, gà & hải sản", "Viên & đậu hủ", "Nấm", "Rau", "Tinh bột & món thêm"],
};
export const alaCarte = {
  id: "bbq-lau",
  title: "BBQ & Lẩu",
  packages: outlets.map((o) => ({
    id: o.id,
    name: o.name,
    image: o.image,
    note: o.tagline,
    alaCarte: true,
    menus: alaCarteGroups[o.id].map((name) => ({
      name,
      dishes: menu.topping.find((g) => g.group === name).items.map((x) => x.name),
    })),
  })),
};

export const packages = setGroups.flatMap((g) => g.packages);

// Mã lựa chọn dùng chung giữa thẻ set và form đặt bàn, ví dụ "party-250:0"
// BBQ và lẩu gọi lẻ thì mã chỉ là "bbq" hoặc "lau"
export const choiceId = (pkg, index) => (pkg.alaCarte ? pkg.id : `${pkg.id}:${index}`);
export const isChoice = (id) =>
  alaCarte.packages.some((p) => p.id === id) || !!findChoice(id)?.menu;
export const findChoice = (id) => {
  const [pkgId, index] = id.split(":");
  const pkg = packages.find((p) => p.id === pkgId);
  return pkg ? { pkg, menu: pkg.menus[Number(index)] } : null;
};
