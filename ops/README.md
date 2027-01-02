# Diamond House · Web Vận hành

Web cho nhân viên chạy ca nhà hàng BBQ & Lẩu Tứ Xuyên: khách gọi món qua QR,
waiter xác nhận, bếp/trạm ra món, trừ kho theo định lượng, in phiếu.
Theo tài liệu "Tổng thể hệ thống V2", bước 3–5 của lộ trình demo.

## Chạy thật trên Render

Web Vận hành chạy trên Render, website chính vẫn chạy trên Vercel. Cấu hình nằm
trong `render.yaml` ở thư mục gốc repo.

1. Vào https://render.com, đăng nhập bằng GitHub.
2. **New → Blueprint**, chọn repo `diamondhouse-website`, nhánh `main`.
   Render đọc `render.yaml` và tạo dịch vụ `diamondhouse-vanhanh`.
3. Render hỏi ba mã PIN, bạn tự đặt (ví dụ 4–6 số, mỗi vai trò một mã khác nhau):
   - `PIN_WAITER`: nhân viên phục vụ
   - `PIN_KITCHEN`: bếp
   - `PIN_MANAGER`: quản lý (xem kho, hóa đơn, in mã QR). Chỉ quản lý biết mã này.
4. Bấm **Apply**. Lần đầu build mất khoảng 3–5 phút. Xong sẽ có địa chỉ dạng
   `https://diamondhouse-vanhanh.onrender.com`.
5. Gắn tên miền con: trong dịch vụ trên Render vào **Settings → Custom Domains →
   Add**, nhập `nhahang.diamondhouse.info`. Render hiện một bản ghi **CNAME**.
   Vào trang quản lý DNS ở nơi bạn thuê tên miền, thêm bản ghi đó
   (Tên/Host: `nhahang`, Giá trị: `diamondhouse-vanhanh.onrender.com`).
   Vài phút đến vài giờ sau Render tự cấp https.
6. Mở `https://nhahang.diamondhouse.info`, đăng nhập **Quản lý** → **Kho ngày** →
   **In mã QR các bàn**. In khổ A4, cắt và dán lên từng bàn. In **sau** khi đã gắn
   tên miền, vì mã QR chứa địa chỉ của trang đang mở.

Chi phí: gói Starter khoảng 7 USD/tháng + ổ đĩa 1 GB khoảng 0,25 USD/tháng.
Gói Free không dùng được: server ngủ sau 15 phút không ai dùng và không có ổ đĩa
nên mất đơn khi khởi động lại.

Mỗi lần code mới vào nhánh `main`, Render tự build lại. Khi deploy, Web Vận hành
ngừng khoảng 1 phút (vì có ổ đĩa), nên đẩy code mới ngoài giờ phục vụ. Dữ liệu
đang mở vẫn còn sau khi deploy.

Đổi mã PIN: Render → dịch vụ → **Environment**, sửa giá trị rồi lưu (Render tự
khởi động lại). Đổi `OPS_SECRET` thì mọi người phải đăng nhập lại.

## Chạy trên máy

```bash
cd ops
npm install
npm run dev
```

Mở http://localhost:3001 → chọn người dùng. Khi chạy trên máy mà chưa đặt PIN
thì không cần nhập PIN. Dữ liệu lưu trong `ops/.data/state.json`.

Thử đủ luồng (mở mỗi vai một cửa sổ / thiết bị):

1. Đăng nhập **Phục vụ 1** (không cần mở bàn, khách gửi món là bàn tự vào phục vụ).
2. Mở **http://localhost:3001/qr/L01** (vai khách) → chọn nước lẩu hoặc set lẩu, nước từng ngăn, cấp cay → thêm topping, đồ uống → **Gửi**.
3. Màn phục vụ hiện yêu cầu ngay → **Xác nhận** (bỏ tick món nào không nhận).
4. **Bếp 1** → một phiếu L01 gồm nồi và topping (mờ, "chờ nồi"); bia không có vì phục vụ tự lấy → **Xong** nồi → topping sáng lên → **Xong**.
5. Phục vụ thấy "Mang ra L01" → **Đã mang tất cả**. Khách thấy món "Đã lên bàn".
6. **Máy in** xem phiếu bàn và phiếu ra món. **Quản lý** → **Kho ngày** xem tồn, in mã QR.

Muốn thử trên iPad/điện thoại cùng mạng Wi-Fi: chạy `npm run dev -- -H 0.0.0.0`
rồi mở `http://<IP máy tính>:3001`.

Kiểm tra nghiệp vụ: `npm test`.

## Tài khoản

Phục vụ 1–6, Bếp 1–4, Quản lý. Mỗi vai trò dùng chung một mã PIN. Thêm hoặc đổi
tên tài khoản trong `lib/seed.js` (mục `staff`).

## Dữ liệu

`lib/seed.js` lấy theo Menu V2 trên website (`components/dining/sets.js`,
`components/dining/data.js`), file định lượng set nướng và phiếu thu thập thông
tin: 20 bàn nướng (B01–B20), 20 bàn lẩu (L01–L20). Hai app chạy riêng, nên sửa
menu website thì sửa cả `lib/seed.js`.

- Bàn nướng: Nướng 01–06 (2, 4, 6 người), trừ kho theo định lượng file Excel (chưa theo dõi rau ăn kèm).
- Bàn lẩu: Nước lẩu Tứ Xuyên 2 ngăn, hoặc Lẩu 01/02/03 (chọn nước từng ngăn + cấp cay).
- Mọi bàn: Cơm trưa (Cơm Việt Set 01–06), Topping (nướng hoặc nhúng), Món ăn, Đồ uống.
- Thanh toán tiền mặt hoặc chuyển khoản. Tiệc hải sản (Menu V2) đặt trước, không gọi qua QR.

Còn là số tạm: định lượng set lẩu (đang lấy 1 khẩu phần gọi lẻ mỗi món), ngăn
không cay của nồi lẩu, số ghế mỗi bàn, lượng cấp phát kho mỗi ngày, định lượng
món ăn bếp, cơm trưa và đồ uống pha chế (chưa trừ kho).

Mỗi ngày lúc 4 giờ sáng (giờ Việt Nam) hệ thống tự cấp phát kho lại, bỏ trạng
thái hết món và dọn phiếu in; bàn đang phục vụ giữ nguyên. Quản lý cũng có nút
**Bắt đầu ngày mới ngay** ở trang Kho ngày. Hóa đơn giữ 60 ngày.

## Đã có

| Phần | Nội dung |
|---|---|
| Bàn | AVAILABLE → SEATED → DINING → PAYMENT → CLEANING → AVAILABLE; bàn tự vào SEATED khi khách gửi món đầu tiên, trả về trống được nếu không có món; waiter phục vụ cả khu BBQ và khu Lẩu |
| QR khách | Menu theo loại bàn (bếp nướng / bếp từ), chọn nồi 3 bước, món hết tự mờ, theo dõi trạng thái từng món |
| Waiter | Hàng đợi xác nhận (đổi màu theo 5 phút), bỏ bớt món, từ chối kèm lý do, món chờ mang, hủy món, thanh toán (tiền mặt hoặc chuyển khoản) |
| Bếp | Một khu bếp chung làm cả món nướng, nồi lẩu, đồ nhúng và nước pha chế; phiếu theo bàn/đợt có nhãn BBQ/Lẩu/Nước; tổng chờ theo món; đồ nhúng chờ nồi; xử lý hủy "chưa làm / đã làm"; báo hết món. Muốn tách trạm (ví dụ Bar riêng) xem chú thích đầu `lib/seed.js` |
| Kho ngày | Xác nhận = giữ chỗ, Xong = trừ thật; nước đóng chai trừ ngay; hao hụt khi hủy |
| Kỹ thuật | Chống gửi trùng (mã yêu cầu từ điện thoại), xác nhận phần cuối chỉ một người được, realtime SSE + tải lại toàn bộ khi nối lại, báo "Mất kết nối – chưa lưu" |

## Giới hạn hiện tại

- Dữ liệu lưu thành một file JSON trên ổ đĩa Render, đủ cho một nhà hàng. Muốn
  báo cáo dài hạn hoặc chạy nhiều server thì chuyển `lib/store.js` sang
  PostgreSQL; mỗi hàm thao tác trong file đó tương ứng một giao dịch DB.
- Mã PIN theo vai trò (không phải từng người), nên nhật ký ghi theo tài khoản.
- **Máy in giả** (`/print`); chưa có print agent nối máy in nhiệt.
- Số cấp phát kho lấy từ `lib/seed.js`; Web Quản lý (nhập cấp phát, menu, định
  lượng, báo cáo) chưa làm.

## Cấu trúc

```
lib/seed.js      dữ liệu mẫu: khu, bàn, nhân viên, nguyên liệu, menu, định lượng
lib/store.js     toàn bộ quy tắc nghiệp vụ (trạng thái, kho, quyền)
lib/server.js    store dùng chung, lưu file, tự sang ngày mới, xử lý lỗi API
lib/auth.js      mã PIN, cookie có chữ ký, chống dò PIN
lib/persist.js   đọc/ghi state.json (DATA_DIR)
lib/client.js    hook realtime, gọi thao tác, định dạng
app/api/*        login, state, action, qr/[table], stream (SSE), health
app/ma-qr        trang in mã QR các bàn (quản lý)
app/waiter       màn waiter
app/kitchen      màn bếp/trạm
app/qr/[table]   menu QR cho khách
app/print        máy in giả
app/stock        kho ngày + bill (quản lý ca)
test/            test nghiệp vụ (node --test)
```
