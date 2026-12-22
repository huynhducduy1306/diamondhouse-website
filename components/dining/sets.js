// Set menu theo file "Diamond-House-Menu-V2.pdf". Sửa món, giá tại đây.
//
// Tên tiếng Anh của từng món khai báo một lần trong bảng en, các set chỉ ghi
// tên tiếng Việt. Thêm món mới thì thêm vào bảng en trước.
// price tính bằng đồng. unit: chữ sau giá.

export const en = {
  "Salad dầu giấm": "Garden salad with vinaigrette",
  "Rau muống xào tỏi": "Garlic water spinach",
  "Gà xào sả ớt": "Lemongrass & chili chicken",
  "Cá kho": "Braised fish",
  "Canh cải thịt bằm": "Mustard green & minced pork soup",
  "Cơm trắng": "Steamed rice",
  "Tráng miệng": "Dessert",
  "Rau luộc kho quẹt": "Boiled vegetables with kho quẹt dip",
  "Sườn ram mặn": "Caramelized pork ribs",
  "Cá diêu hồng chiên sốt xoài": "Fried red tilapia with mango sauce",
  "Canh bí đỏ thịt bằm": "Pumpkin & minced pork soup",
  "Cải thìa xào dầu hào": "Bok choy in oyster sauce",
  "Mực xào chua ngọt": "Sweet & sour squid",
  "Thịt kho trứng": "Braised pork & eggs",
  "Canh bầu tôm / thịt": "Bottle gourd soup with shrimp or pork",
  "Rau xào": "Stir-fried vegetables",
  "Salad trộn": "Mixed salad",
  "Cá kho tộ / Cá chiên": "Clay pot fish or fried fish",
  "Trứng chiên hành": "Scallion omelet",
  "Gà kho": "Braised chicken",
  "Canh chua": "Vietnamese sour soup",
  "Thịt kho": "Braised pork",
  "Cơm chiên bò kim chi": "Beef & kimchi fried rice",
  "Ba chỉ bò Mỹ cuộn nấm": "US beef short plate rolls with mushrooms",
  "Gù bò Mỹ": "US beef hump",
  "Ba chỉ heo": "Pork belly",
  "Cánh gà": "Chicken wings",
  "Xúc xích": "Sausages",
  "Kim chi": "Kimchi",
  "Rau ăn kèm": "Fresh greens",
  "Bạch tuộc": "Octopus",
  "Tôm": "Shrimp",
  "Nước lẩu 2 ngăn": "Dual-broth hot pot",
  "Nấm thập cẩm": "Assorted mushrooms",
  "Rau thập cẩm": "Mixed vegetables",
  "Miến / Mì": "Glass noodles or wheat noodles",
  "Đậu hũ ky": "Bean curd skin",
  "Ba chỉ bò Mỹ": "US beef short plate",
  "Bắp bò Mỹ": "US beef shank",
  "Lá sách bò": "Beef omasum",
  "Thanh cua": "Crab sticks",
  "Cá viên chiên": "Fried fish balls",
  "Gỏi bò bóp thấu": "Vietnamese beef salad",
  "Mực xào sa tế": "Squid stir-fried with chili paste",
  "Chả giò hải sản": "Crispy seafood spring rolls",
  "Tôm hấp nước dừa": "Shrimp steamed in coconut water",
  "Cơm chiên cá mặn": "Salted fish fried rice",
  "Lẩu hải sản": "Seafood hot pot",
  "Súp hải sản": "Seafood soup",
  "Mực chiên giòn": "Crispy fried squid",
  "Cơm chiên sốt X.O": "XO sauce fried rice",
  "Cá chim hấp giấy bạc": "Foil-steamed pomfret",
  "Lẩu gà": "Chicken hot pot",
  "Ốc hương hấp sả": "Babylon snails steamed with lemongrass",
  "Gà hấp lá chanh": "Chicken steamed with lime leaves",
  "Cơm chiên hải sản": "Seafood fried rice",
  "Lẩu cá bớp": "Cobia hot pot",
  "Gỏi gà": "Vietnamese chicken salad",
  "Cá chim nướng giấy bạc": "Foil-grilled pomfret",
  "Tôm hấp bia": "Beer-steamed shrimp",
  "Lẩu nấm thập cẩm": "Mixed mushroom hot pot",
  "Gỏi ngó sen tôm thịt": "Lotus stem salad with shrimp & pork",
  "Mực chiên xù": "Breaded fried squid",
  "Cá mú chưng tương": "Grouper steamed with soybean paste",
  "Lẩu Tứ Xuyên": "Sichuan hot pot",
  "Gỏi hải sản": "Seafood salad",
  "Cháo hàu": "Oyster congee",
};

const set = (name, price, dishes) => ({ name, price, dishes });

// Mỗi mục là một nút chọn; mỗi row là một trang trong file PDF.
export const setMenus = [
  {
    id: "com-viet",
    title: "Cơm Việt",
    subtitle: "Vietnamese set menus",
    note: "Phục vụ bữa trưa.",
    unit: "",
    rows: [
      {
        sets: [
          set("Set 01", 100000, ["Salad dầu giấm", "Rau muống xào tỏi", "Gà xào sả ớt", "Cá kho", "Canh cải thịt bằm", "Cơm trắng", "Tráng miệng"]),
          set("Set 02", 100000, ["Salad dầu giấm", "Rau luộc kho quẹt", "Sườn ram mặn", "Cá diêu hồng chiên sốt xoài", "Canh bí đỏ thịt bằm", "Cơm trắng", "Tráng miệng"]),
          set("Set 03", 100000, ["Salad dầu giấm", "Cải thìa xào dầu hào", "Mực xào chua ngọt", "Thịt kho trứng", "Canh bầu tôm / thịt", "Cơm trắng", "Tráng miệng"]),
        ],
      },
      {
        note: "Set 04 đến Set 06 áp dụng cho đoàn từ 2 khách.",
        sets: [
          set("Set 04", 100000, ["Rau xào", "Salad trộn", "Cá kho tộ / Cá chiên", "Trứng chiên hành", "Canh cải thịt bằm", "Cơm trắng"]),
          set("Set 05", 100000, ["Rau xào", "Salad trộn", "Gà kho", "Trứng chiên hành", "Canh chua", "Cơm trắng"]),
          set("Set 06", 100000, ["Rau xào", "Salad trộn", "Thịt kho", "Trứng chiên hành", "Canh cải thịt bằm", "Cơm trắng"]),
        ],
      },
    ],
  },
  {
    id: "nuong-lau",
    title: "Nướng & Lẩu",
    subtitle: "Grill & hot pot",
    note: "Mỗi set dành cho 2 người.",
    unit: "",
    rows: [
      {
        sets: [
          set("Nướng 01", 400000, ["Cơm chiên bò kim chi", "Ba chỉ bò Mỹ cuộn nấm", "Gù bò Mỹ", "Ba chỉ heo", "Cánh gà", "Xúc xích", "Kim chi", "Rau ăn kèm", "Salad dầu giấm"]),
          set("Nướng 02", 500000, ["Cơm chiên bò kim chi", "Ba chỉ bò Mỹ cuộn nấm", "Gù bò Mỹ", "Ba chỉ heo", "Cánh gà", "Xúc xích", "Kim chi", "Bạch tuộc", "Tôm", "Rau ăn kèm", "Salad dầu giấm"]),
          set("Lẩu hai ngăn", 550000, ["Nước lẩu 2 ngăn", "Nấm thập cẩm", "Rau thập cẩm", "Miến / Mì", "Đậu hũ ky", "Ba chỉ bò Mỹ", "Bắp bò Mỹ", "Lá sách bò", "Thanh cua", "Cá viên chiên"]),
        ],
      },
    ],
  },
  {
    id: "tiec-hai-san",
    title: "Tiệc hải sản",
    subtitle: "Seafood party menus · 2026–2027",
    note: "Phục vụ bữa trưa và bữa tối. Giá tính theo khách.",
    unit: "/ khách",
    rows: [
      {
        sets: [
          set("Set 01", 250000, ["Gỏi bò bóp thấu", "Mực xào sa tế", "Chả giò hải sản", "Tôm hấp nước dừa", "Cơm chiên cá mặn", "Lẩu hải sản", "Tráng miệng"]),
          set("Set 02", 250000, ["Súp hải sản", "Mực chiên giòn", "Tôm hấp nước dừa", "Cơm chiên sốt X.O", "Cá chim hấp giấy bạc", "Lẩu gà", "Tráng miệng"]),
        ],
      },
      {
        sets: [
          set("Set 01", 300000, ["Súp hải sản", "Ốc hương hấp sả", "Tôm hấp nước dừa", "Gà hấp lá chanh", "Cơm chiên hải sản", "Lẩu cá bớp", "Tráng miệng"]),
          set("Set 02", 300000, ["Gỏi gà", "Mực xào sa tế", "Cơm chiên hải sản", "Cá chim nướng giấy bạc", "Tôm hấp bia", "Lẩu nấm thập cẩm", "Tráng miệng"]),
        ],
      },
      {
        sets: [
          set("Set 01", 400000, ["Gỏi ngó sen tôm thịt", "Mực chiên xù", "Chả giò hải sản", "Ốc hương hấp sả", "Cá mú chưng tương", "Tôm hấp nước dừa", "Lẩu Tứ Xuyên", "Tráng miệng"]),
          set("Set 02", 400000, ["Gỏi hải sản", "Cá mú chưng tương", "Chả giò hải sản", "Tôm hấp nước dừa", "Cháo hàu", "Gà hấp lá chanh", "Lẩu hải sản", "Tráng miệng"]),
        ],
      },
    ],
  },
];
