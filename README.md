# Diamond House — Next.js

Trang chủ Diamond House Resort · Mũi Né, dựng bằng Next.js (App Router).

## Chạy thử trên máy

```bash
npm install
npm run dev
```

Mở http://localhost:3000 để xem.

## Sửa nội dung

Hầu hết chữ, giá phòng, thông tin liên hệ và danh sách ảnh nằm trong **`lib/data.js`**.

## Cấu trúc dự án

```
app/
  layout.js        — layout gốc, load font (Noto Serif Display + Be Vietnam Pro)
  page.js          — trang chủ: hero, giới thiệu, tiện ích, ẩm thực, sự kiện, CTA, footer
  globals.css      — toàn bộ style (biến màu ở đầu file)
components/
  Nav.js           — thanh menu (trong suốt trên hero, đặc lại khi cuộn; menu điện thoại)
  HeroVideo.js     — video giới thiệu làm nền phần mở đầu + nút bật âm thanh
  Rooms.js         — danh sách phòng + album ảnh từng phòng
  Gallery.js       — thư viện ảnh
  Lightbox.js      — khung xem ảnh phóng to (dùng chung)
  Reveal.js        — hiệu ứng hiện dần khi cuộn
  ui.js            — ảnh responsive (Img) và bộ icon
lib/
  data.js          — nội dung website
public/
  images/v2/       — ảnh WebP: "<tên>.webp" (2200px) và "<tên>-sm.webp" (900px)
  video/           — intro.mp4 (1080p), intro-sm.mp4 (720p, cho điện thoại), poster
```

## Trang nhà hàng (/am-thuc)

- Món gọi lẻ, giờ phục vụ nằm trong `components/dining/data.js`; set menu (theo Diamond-House-Menu-V2.pdf) trong `components/dining/sets.js`.
- Đổi `showPrices` thành `true` để hiện giá, `showUnits` để hiện định lượng.
- Ảnh trong `public/images/dining/` là ảnh minh họa; thay bằng ảnh thật rồi đổi `illustrativePhotos` thành `false`.
- Đặt bàn: khách gọi hoặc nhắn Zalo, trang không có form.
- Style nằm riêng trong `components/dining/dining.module.css`.

## Thêm / đổi ảnh

1. Xuất ảnh sang WebP thành 2 bản: `ten-anh.webp` (rộng ~2200px) và `ten-anh-sm.webp` (rộng ~900px).
2. Đặt vào `public/images/v2/`.
3. Dùng tên `ten-anh` trong `lib/data.js`.

Thư mục `Image/` (ảnh gốc từ Google Drive, ~7 GB) không được đưa lên git.

## Deploy

Website chạy trên Render và tự deploy khi có commit mới trên nhánh `main` của GitHub.

## Web Vận hành

Thư mục `ops/` là app riêng cho nhân viên nhà hàng (khách gọi món bằng QR,
phục vụ xác nhận, bếp ra món, trừ kho). App này chạy trên Render tại
`vanhanh.diamondhouse.info`, cấu hình trong `render.yaml`. Website chính trên
Vercel không bị ảnh hưởng. Xem `ops/README.md`.
