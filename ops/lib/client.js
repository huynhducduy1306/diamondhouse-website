"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

// Tải dữ liệu + nghe realtime. Mỗi lần có thay đổi hoặc nối lại kết nối
// thì tải lại toàn bộ (quy tắc mục 8b tài liệu V2).
export function useLive(url) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [online, setOnline] = useState(true);
  const busy = useRef(false);
  const again = useRef(false);

  const load = useCallback(async () => {
    if (busy.current) {
      again.current = true;
      return;
    }
    busy.current = true;
    try {
      const r = await fetch(url, { cache: "no-store" });
      const j = await r.json();
      if (!r.ok) throw Object.assign(new Error(j.error || r.statusText), { status: r.status });
      setData(j);
      setError(null);
    } catch (e) {
      setError(e);
    } finally {
      busy.current = false;
      if (again.current) {
        again.current = false;
        load();
      }
    }
  }, [url]);

  useEffect(() => {
    load();
    const es = new EventSource("/api/stream");
    es.onopen = () => {
      setOnline(true);
      load();
    };
    es.onmessage = () => load();
    es.onerror = () => setOnline(false);
    const goOnline = () => load();
    window.addEventListener("online", goOnline);
    return () => {
      es.close();
      window.removeEventListener("online", goOnline);
    };
  }, [load]);

  return { data, error, online, reload: load };
}

// Đồng hồ cập nhật mỗi 10 giây để tính "đã chờ bao lâu".
export function useNow(step = 10000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), step);
    return () => clearInterval(t);
  }, [step]);
  return now;
}

export async function act(type, payload = {}) {
  const r = await fetch("/api/action", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ type, ...payload }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error || "Không thực hiện được."), { code: j.code, detail: j.detail });
  return j;
}

export const money = (n) => n.toLocaleString("vi-VN") + "đ";

export function age(ms) {
  const sec = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(sec / 60);
  return m < 60 ? `${m}'` : `${Math.floor(m / 60)}h${String(m % 60).padStart(2, "0")}`;
}

export function level(ms, targetMin) {
  const m = ms / 60000;
  if (m >= targetMin) return "late";
  if (m >= targetMin * 0.6) return "warn";
  return "ok";
}

export const TABLE_STATUS = {
  AVAILABLE: "Trống",
  SEATED: "Mới gọi",
  DINING: "Đang ăn",
  PAYMENT: "Thanh toán",
  CLEANING: "Đang dọn",
};
export const ITEM_STATUS = {
  CONFIRMED: "Đang làm",
  READY: "Chờ mang",
  SERVED: "Đã mang",
  CANCELLED: "Đã hủy",
};

// Dữ liệu cho màn hình nhân viên; chưa đăng nhập thì về trang chọn người dùng.
// back: trang cần quay lại sau khi đăng nhập (Login.js chỉ nhận trang có trong danh sách).
export function useStaffState(back = "") {
  const router = useRouter();
  const live = useLive("/api/state");
  useEffect(() => {
    if (live.error?.status === 401) router.replace(back ? `/?ve=${back}` : "/");
  }, [live.error, router, back]);
  return live;
}
