import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createStore } from "./store.js";
import { readToken } from "./auth.js";
import { load, save, vnDay } from "./persist.js";

// Một store cho cả tiến trình (giữ qua hot-reload khi dev).
// Lúc khởi động: đọc lại file đã lưu. Mỗi lần dữ liệu đổi: ghi file (gộp trong 300ms).
export function getStore() {
  if (globalThis.__dhOpsStore) return globalThis.__dhOpsStore;
  const store = createStore();
  if (store.restore(load())) console.log("[persist] Đã khôi phục dữ liệu, ngày", store.day());
  let timer = null;
  const flush = () => {
    timer = null;
    try {
      save(store.snapshot());
    } catch (e) {
      console.error("[persist] Không ghi được dữ liệu:", e.message);
    }
  };
  store.subscribe(() => {
    if (!timer) timer = setTimeout(flush, 300);
  });
  // Sang ngày mới (sau 4 giờ sáng giờ Việt Nam) thì tự cấp phát kho lại.
  const roll = () => {
    const vnHour = new Date(Date.now() + 7 * 3600 * 1000).getUTCHours();
    if (store.day() !== vnDay() && (store.day() === null || vnHour >= 4)) store.rollDay(vnDay());
  };
  roll();
  setInterval(roll, 10 * 60 * 1000).unref?.();
  process.once("SIGTERM", () => {
    if (timer) clearTimeout(timer);
    flush();
    process.exit(0);
  });
  globalThis.__dhOpsStore = store;
  return store;
}

export const STAFF_COOKIE = "dh_staff";
export const currentStaffId = () => {
  const id = readToken(cookies().get(STAFF_COOKIE)?.value);
  return id && getStore().staffList().some((p) => p.id === id) ? id : null;
};

const STATUS = { AUTH: 401, FORBIDDEN: 403, NOT_FOUND: 404, STATE: 409, SOLD_OUT: 409, TABLE_PAYING: 409, INVALID: 400 };

export function handle(fn) {
  try {
    return NextResponse.json(fn() ?? { ok: true });
  } catch (e) {
    // So theo tên, không dùng instanceof: store sống lâu hơn một lần nạp module,
    // nên lỗi của nó có thể thuộc một bản khác của class.
    if (e?.name === "OpsError")
      return NextResponse.json({ error: e.message, code: e.code, detail: e.detail }, { status: STATUS[e.code] || 400 });
    console.error(e);
    return NextResponse.json({ error: "Lỗi máy chủ." }, { status: 500 });
  }
}
