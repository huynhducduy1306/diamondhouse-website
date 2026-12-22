# Diamond House · Web Vận hành (bản demo)

Web cho nhân viên chạy ca nhà hàng BBQ & Lẩu Tứ Xuyên: khách gọi món qua QR,
waiter xác nhận, bếp/trạm ra món, trừ kho theo định lượng, in phiếu.
Theo tài liệu "Tổng thể hệ thống V2", bước 3–5 của lộ trình demo.

## Chạy trên máy

```bash
cd ops
npm install
npm run dev
```

Mở http://localhost:3001 → chọn người dùng.

Thử đủ luồng (mở mỗi vai một cửa sổ / thiết bị):

1. **Lan** (waiter) → bấm bàn **L01** → **Mở bàn**.
2. Mở **http://localhost:3001/qr/L01** (vai khách) → chọn nồi, nước lẩu, cấp cay → thêm thịt, đồ uống → **Gửi**.
3. Màn waiter hiện yêu cầu ngay → **Xác nhận** (bỏ tick món nào không nhận).
4. **Bếp** → một phiếu L01 gồm nồi, thịt (mờ, "chờ nồi") và bia không có vì bia waiter tự lấy → **Xong** nồi → thịt sáng lên → **Xong**.
5. Waiter thấy "Mang ra L01" → **Đã mang tất cả**. Khách thấy món "Đã lên bàn".
6. **Máy in** xem phiếu bàn và phiếu ra món. **Quản lý ca** → **Kho ngày** xem tồn.

Muốn thử trên iPad/điện thoại cùng mạng Wi-Fi: chạy `npm run dev -- -H 0.0.0.0`
rồi mở `http://<IP máy tính>:3001`.

Kiểm tra nghiệp vụ: `npm test`.

## Dữ liệu

`lib/seed.js` lấy theo menu chính thức (12/2026), file định lượng set nướng và
phiếu thu thập thông tin: 20 bàn nướng (B01–B20), 20 bàn lẩu (L01–L20).

- Bàn nướng: Set nướng 1, Set nướng 2 (menu in, chưa có định lượng nên chưa trừ kho).
- Bàn nướng, tab "Set đoàn": 6 set 2/4/6 người bán riêng, không có trên menu in hay
  website; trừ kho theo định lượng file Excel (chưa theo dõi rau ăn kèm).
- Bàn lẩu: Nước lẩu Tứ Xuyên 2 ngăn hoặc Set lẩu 2 người (chọn nước từng ngăn + cấp cay).
- Mọi bàn: Topping (nướng hoặc nhúng), Món ăn, Đồ uống. Thanh toán tiền mặt hoặc chuyển khoản.

Còn là số tạm: định lượng set nướng 1/2 và set lẩu (đang lấy khẩu phần gọi lẻ), ngăn không cay
của nồi lẩu, số ghế mỗi bàn, lượng cấp phát kho mỗi ngày, định lượng món ăn
bếp và đồ uống pha chế (chưa trừ kho).
Sửa seed xong phải tắt và chạy lại server.

## Đã có

| Phần | Nội dung |
|---|---|
| Bàn | AVAILABLE → SEATED → DINING → PAYMENT → CLEANING → AVAILABLE; waiter phục vụ cả khu BBQ và khu Lẩu |
| QR khách | Menu theo loại bàn (bếp nướng / bếp từ), chọn nồi 3 bước, món hết tự mờ, theo dõi trạng thái từng món |
| Waiter | Hàng đợi xác nhận (đổi màu theo 5 phút), bỏ bớt món, từ chối kèm lý do, món chờ mang, hủy món, thanh toán (tiền mặt hoặc chuyển khoản) |
| Bếp | Một khu bếp chung làm cả món nướng, nồi lẩu, đồ nhúng và nước pha chế; phiếu theo bàn/đợt có nhãn BBQ/Lẩu/Nước; tổng chờ theo món; đồ nhúng chờ nồi; xử lý hủy "chưa làm / đã làm"; báo hết món. Muốn tách trạm (ví dụ Bar riêng) xem chú thích đầu `lib/seed.js` |
| Kho ngày | Xác nhận = giữ chỗ, Xong = trừ thật; nước đóng chai trừ ngay; hao hụt khi hủy |
| Kỹ thuật | Chống gửi trùng (mã yêu cầu từ điện thoại), xác nhận phần cuối chỉ một người được, realtime SSE + tải lại toàn bộ khi nối lại, báo "Mất kết nối – chưa lưu" |

## Giới hạn của bản demo

- **Dữ liệu nằm trong bộ nhớ**: tắt server là mất, chạy lại từ đầu. Bước tiếp
  theo chuyển `lib/store.js` sang PostgreSQL/Supabase; mỗi hàm thao tác trong
  file đó tương ứng một giao dịch DB có khóa dòng.
- **Chưa có mật khẩu/PIN**: chọn tên là đăng nhập.
- **Máy in giả** (`/print`); chưa có print agent nối máy in nhiệt.
- Số cấp phát kho lấy từ `lib/seed.js`; Web Quản lý (nhập cấp phát, menu, định
  lượng, báo cáo) chưa làm.

## Cấu trúc

```
lib/seed.js      dữ liệu mẫu: khu, bàn, nhân viên, nguyên liệu, menu, định lượng
lib/store.js     toàn bộ quy tắc nghiệp vụ (trạng thái, kho, quyền)
lib/server.js    store dùng chung + xử lý lỗi API
lib/client.js    hook realtime, gọi thao tác, định dạng
app/api/*        login, state, action, qr/[table], stream (SSE)
app/waiter       màn waiter
app/kitchen      màn bếp/trạm
app/qr/[table]   menu QR cho khách
app/print        máy in giả
app/stock        kho ngày + bill (quản lý ca)
test/            test nghiệp vụ (node --test)
```
