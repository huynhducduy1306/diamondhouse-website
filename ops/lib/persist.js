// Lưu trạng thái Web Vận hành ra file để khởi động lại (deploy, Render restart)
// không mất bàn đang mở và đơn trong ngày.
//
// DATA_DIR: thư mục lưu (trên Render là ổ đĩa gắn vào, ví dụ /var/data).
// Không đặt thì lưu vào ops/.data khi chạy trên máy.

import fs from "node:fs";
import path from "node:path";

const dir = () => process.env.DATA_DIR || path.join(process.cwd(), ".data");
const file = () => path.join(dir(), "state.json");

export function load() {
  try {
    return JSON.parse(fs.readFileSync(file(), "utf8"));
  } catch (e) {
    if (e.code !== "ENOENT") console.error("[persist] Không đọc được state.json, bắt đầu từ đầu:", e.message);
    return null;
  }
}

// Ghi ra file tạm rồi đổi tên, để mất điện giữa chừng cũng không hỏng file cũ.
export function save(snap) {
  fs.mkdirSync(dir(), { recursive: true });
  const tmp = file() + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(snap));
  fs.renameSync(tmp, file());
}

// Ngày làm việc theo giờ Việt Nam, dạng YYYY-MM-DD.
export const vnDay = (t = Date.now()) => new Date(t + 7 * 3600 * 1000).toISOString().slice(0, 10);
