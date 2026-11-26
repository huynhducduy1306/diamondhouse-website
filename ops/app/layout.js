import "./globals.css";

export const metadata = {
  title: "Diamond House · Vận hành",
  description: "Web Vận hành nhà hàng BBQ & Lẩu Tứ Xuyên",
};

export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0D0E10" };

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
