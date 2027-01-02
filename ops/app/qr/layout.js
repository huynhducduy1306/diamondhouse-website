import { Be_Vietnam_Pro, Noto_Serif_Display } from "next/font/google";

// Trang khách dùng giao diện sáng và phông chữ của website, khác các màn nhân viên.
const body = Be_Vietnam_Pro({ subsets: ["latin", "vietnamese"], weight: ["400", "500", "600"], variable: "--qr-body" });
const display = Noto_Serif_Display({ subsets: ["latin", "vietnamese"], weight: ["400", "500"], variable: "--qr-display" });

export const metadata = {
  title: "Gọi món · Diamond House",
  description: "Menu BBQ và Lẩu Tứ Xuyên tại bàn",
};

export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#231c18" };

export default function QrLayout({ children }) {
  return <div className={`${body.variable} ${display.variable}`}>{children}</div>;
}
