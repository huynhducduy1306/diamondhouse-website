"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const ROLE = { waiter: "Waiter", kitchen: "Trạm", manager: "Quản lý ca" };
const HOME = { waiter: "/waiter", kitchen: "/kitchen", manager: "/waiter" };

export default function Login({ staff, tables }) {
  const router = useRouter();
  const [err, setErr] = useState("");
  const login = async (p) => {
    const r = await fetch("/api/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ staffId: p.id }) });
    if (!r.ok) return setErr((await r.json()).error);
    router.push(HOME[p.role]);
  };
  return (
    <div className="app">
      <div className="top"><h1>Diamond House · Vận hành</h1></div>
      <main className="main">
        <div className="login">
          <section>
            <h2 className="sec">Chọn người dùng</h2>
            <div className="who">
              {staff.map((p) => (
                <button key={p.id} onClick={() => login(p)}>
                  <b>{p.name}</b>
                  <span className="muted small">
                    {ROLE[p.role]}
                    {p.zones ? ` · khu ${p.zones.join(", ")}` : ""}
                  </span>
                </button>
              ))}
            </div>
            {err && <p className="err">{err}</p>}
            <p className="muted small" style={{ marginTop: 10 }}>
              Bản demo chưa có mật khẩu. Khi chạy thật mỗi người có mã PIN riêng.
            </p>
          </section>
          <section>
            <h2 className="sec">Menu QR của khách (mở trên điện thoại)</h2>
            <div className="links">
              {tables.map((t) => (
                <a key={t.id} href={`/qr/${t.id}`} target="_blank" rel="noreferrer">
                  Bàn {t.id}
                </a>
              ))}
            </div>
          </section>
          <section>
            <h2 className="sec">Máy in giả</h2>
            <div className="links">
              <a href="/print">Xem phiếu in</a>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
