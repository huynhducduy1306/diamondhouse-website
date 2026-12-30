import "./globals.css";

export const metadata = {
  title: "Diamond House Resort · Mũi Né — Nghỉ dưỡng Dome giữa thiên nhiên",
  description:
    "Diamond House Resort Mũi Né: 45 căn Dome riêng tư, hồ bơi Organic lọc tự nhiên, nhà hàng và lễ tân 24/7. Đặt phòng qua Zalo 0946 037 117.",
};

export const viewport = { themeColor: "#f3eee5" };

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@300;400;500&family=Noto+Serif+Display:ital,wght@0,300;0,400;1,300;1,400&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
