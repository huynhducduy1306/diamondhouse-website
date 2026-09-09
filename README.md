# Diamond House — Next.js

Trang chủ khách sạn Diamond House, dựng bằng Next.js (App Router).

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
```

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
