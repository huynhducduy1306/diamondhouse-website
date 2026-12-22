import Dining from "../../components/dining/Dining";

export const metadata = {
  title: "BBQ & Lẩu Tứ Xuyên · Nhà hàng Diamond House, Mũi Né",
  description:
    "BBQ nướng tại bàn và lẩu Tứ Xuyên hai ngăn trong khuôn viên Diamond House Resort, Mũi Né. Xem thực đơn, chọn nồi lẩu và đặt bàn.",
  // Bản demo: chưa cho Google lập chỉ mục. Khi ra mắt, xóa dòng dưới và đổi link
  // "Ẩm thực" trong lib/data.js từ "#dining" thành "/am-thuc".
  robots: { index: false, follow: false },
};

export const viewport = { themeColor: "#241a17" };

export default function DiningPage() {
  return <Dining />;
}
