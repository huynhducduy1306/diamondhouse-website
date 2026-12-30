// Đăng nhập nhân viên bằng mã PIN theo vai trò, cookie có chữ ký HMAC.
//
// Biến môi trường (đặt trên Render, không ghi vào code):
//   OPS_SECRET   chuỗi bí mật ký cookie (Render tự sinh)
//   PIN_WAITER   mã PIN cho tài khoản Phục vụ
//   PIN_KITCHEN  mã PIN cho tài khoản Bếp
//   PIN_MANAGER  mã PIN cho tài khoản Quản lý
// Khi chạy trên máy (npm run dev) mà chưa đặt PIN thì không cần PIN.
// Khi chạy thật (NODE_ENV=production) mà thiếu PIN hoặc OPS_SECRET thì không ai đăng nhập được.

import { createHmac, timingSafeEqual } from "node:crypto";

const PROD = process.env.NODE_ENV === "production";
const DEV_SECRET = "dev-only-secret";
const SESSION_HOURS = 14;

const secret = () => process.env.OPS_SECRET || (PROD ? null : DEV_SECRET);
const PIN_VAR = { waiter: "PIN_WAITER", kitchen: "PIN_KITCHEN", manager: "PIN_MANAGER" };

export const pinRequired = () => PROD || Object.values(PIN_VAR).some((k) => process.env[k]);

const same = (a, b) => {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
};

// Trả về lỗi (chuỗi) hoặc null nếu đúng PIN.
export function checkPin(role, pin) {
  if (!secret()) return "Máy chủ chưa cấu hình OPS_SECRET.";
  if (!pinRequired()) return null;
  const want = process.env[PIN_VAR[role]];
  if (!want) return "Máy chủ chưa đặt mã PIN cho vai trò này.";
  if (!same(String(pin ?? "").trim(), want)) return "Sai mã PIN.";
  return null;
}

const sign = (body) => createHmac("sha256", secret()).update(body).digest("base64url");

export function makeToken(staffId, now = Date.now()) {
  const body = `${staffId}.${now + SESSION_HOURS * 3600 * 1000}`;
  return `${body}.${sign(body)}`;
}

export function readToken(token, now = Date.now()) {
  if (!token || !secret()) return null;
  const i = token.lastIndexOf(".");
  if (i < 0) return null;
  const body = token.slice(0, i);
  if (!same(token.slice(i + 1), sign(body))) return null;
  const [staffId, exp] = body.split(".");
  return Number(exp) > now ? staffId : null;
}

export const COOKIE_MAX_AGE = SESSION_HOURS * 3600;

// Chống dò PIN: tối đa 8 lần sai mỗi 10 phút cho mỗi địa chỉ IP.
const fails = new Map();
export function tooManyFails(ip, now = Date.now()) {
  const list = (fails.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  fails.set(ip, list);
  return list.length >= 8;
}
export function noteFail(ip, now = Date.now()) {
  fails.set(ip, [...(fails.get(ip) || []), now]);
}
