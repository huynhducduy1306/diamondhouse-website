export const money = (n) => new Intl.NumberFormat("vi-VN").format(n) + " ₫";
export const cx = (...names) => names.filter(Boolean).join(" ");

// Bỏ dấu để khách gõ "ba chi bo" vẫn tìm ra "Ba chỉ bò"
export const plain = (t) =>
  t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");

// 1000000 -> "1.000" (đơn vị nghìn đồng)
export const thousands = (n) => new Intl.NumberFormat("vi-VN").format(n / 1000);
