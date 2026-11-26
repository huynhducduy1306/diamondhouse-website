# Diamond House — Next.js

Trang chủ khách sạn Diamond House, dựng bằng Next.js (App Router).

Thư mục `ops/` là **Web Vận hành** nhà hàng (app riêng, chạy độc lập) — xem `ops/README.md`.

## Chạy thử trên máy

```bash
npm install
npm run dev
```

Mở http://localhost:3000 để xem.

## Cấu trúc dự án

```
app/
  layout.js       — layout gốc, load font
  page.js         — trang chủ, ghép các component
  globals.css     — toàn bộ style (biến màu, section...)
components/
  Nav.js          — thanh điều hướng
  Hero.js         — banner đầu trang
  Intro.js        — giới thiệu khách sạn
  Rooms.js        — danh sách phòng (sửa mảng `rooms` để đổi tên/giá)
  Amenities.js    — tiện ích (sửa mảng `amenities`)
  Gallery.js      — thư viện ảnh (đang là placeholder màu, xem hướng dẫn trong file)
  Contact.js      — thông tin liên hệ (sửa địa chỉ, số điện thoại, email)
  Footer.js       — chân trang
  DiningTeaser.js — khối "Ẩm thực" trên trang chủ, dẫn sang /am-thuc
  dining/         — trang Ẩm thực (BBQ & Lẩu Tứ Xuyên)
    data.js       — TOÀN BỘ nội dung: giờ mở cửa, món, nước lẩu, cấp cay, ảnh
    DiningHero.js, Outlets.js, PotBuilder.js, MenuTabs.js, Notes.js, Reservation.js
app/am-thuc/page.js — route /am-thuc
```

## Trang Ẩm thực (/am-thuc)

- Sửa món, giờ phục vụ, nước lẩu… trong `components/dining/data.js`.
- Ảnh nhà hàng: điền `image: "/images/ten-anh.jpg"` cho từng nhà hàng trong
  `outlets`; để `null` thì hiện khối màu thay thế.
- Form đặt bàn chưa có backend: soạn nội dung rồi gửi qua Zalo (sao chép +
  mở Zalo) hoặc email. Khi có Web Vận hành, nối form vào API đặt bàn.

## Thay ảnh thật

Trong `components/Gallery.js` có hướng dẫn ngay trong comment: đặt ảnh vào
`public/gallery/`, rồi dùng `next/image` để hiển thị thay cho khối màu.

## Deploy lên Vercel

1. Đẩy thư mục này lên một repo GitHub mới.
2. Vào https://vercel.com, đăng nhập bằng GitHub, chọn "Import Project" và
   trỏ tới repo vừa tạo. Vercel tự nhận diện đây là dự án Next.js.
3. Sau khi deploy xong, vào **Project Settings → Domains**, thêm
   `diamondhouse.info`. Vercel sẽ hiện bản ghi DNS (A record hoặc CNAME)
   cần cập nhật ở nơi bạn quản lý tên miền.
4. Sau khi DNS trỏ đúng, Vercel tự cấp SSL (https) miễn phí.
