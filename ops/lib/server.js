import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createStore, OpsError } from "./store.js";

// Một store cho cả tiến trình (giữ qua hot-reload khi dev).
export function getStore() {
  if (!globalThis.__dhOpsStore) globalThis.__dhOpsStore = createStore();
  return globalThis.__dhOpsStore;
}

export const STAFF_COOKIE = "dh_staff";
export const currentStaffId = () => cookies().get(STAFF_COOKIE)?.value || null;

const STATUS = { AUTH: 401, FORBIDDEN: 403, NOT_FOUND: 404, STATE: 409, SOLD_OUT: 409, TABLE_NOT_OPEN: 409, INVALID: 400 };

export function handle(fn) {
  try {
    return NextResponse.json(fn() ?? { ok: true });
  } catch (e) {
    if (e instanceof OpsError)
      return NextResponse.json({ error: e.message, code: e.code, detail: e.detail }, { status: STATUS[e.code] || 400 });
    console.error(e);
    return NextResponse.json({ error: "Lỗi máy chủ." }, { status: 500 });
  }
}
