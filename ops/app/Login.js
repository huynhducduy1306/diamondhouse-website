"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const ROLE = { waiter: "Phục vụ", kitchen: "Bếp", manager: "Quản lý" };
const HOME = { waiter: "/waiter", kitchen: "/kitchen", manager: "/waiter" };

export default function Login({ staff, tables, needPin }) {
  const router = useRouter();
  const [err, setErr] = useState("");
  const [who, setWho] = useState(null);
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const login = async (p, code) => {
    setErr("");
    setBusy(true);
    try {
      const r = await fetch("/api/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ staffId: p.id, pin: code }) });
      if (!r.ok) {
        setPin("");
        return setErr((await r.json().catch(() => ({}))).error || "Không đăng nhập được.");
      }
      const back = new URLSearchParams(window.location.search).get("ve");
      router.push(back === "print" ? "/print" : HOME[p.role]);
    } finally {
      setBusy(false);
    }
  };
  const pick = (p) => (needPin ? (setWho(p), setPin(""), setErr("")) : login(p));
  return (
    <div className="app">
      <div className="top"><h1>Diamond House · Vận hành</h1></div>
      <main className="main">
        <div className="login">
          <section>
            <h2 className="sec">Chọn người dùng</h2>
            <div className="who">
              {staff.map((p) => (
                <button key={p.id} className={who?.id === p.id ? "on" : ""} onClick={() => pick(p)}>
                  <b>{p.name}</b>
                  <span className="muted small">
                    {ROLE[p.role]}
                    {p.zones ? ` · khu ${p.zones.join(", ")}` : ""}
                  </span>
                </button>
              ))}
            </div>
            {who && (
              <form
                className="pinform"
                onSubmit={(e) => {
                  e.preventDefault();
                  login(who, pin);
                }}
              >
                <label htmlFor="pin">Mã PIN của {who.name}</label>
                <input id="pin" type="password" inputMode="numeric" autoComplete="off" autoFocus value={pin} onChange={(e) => setPin(e.target.value)} />
                <button className="btn" disabled={busy || !pin}>Đăng nhập</button>
              </form>
            )}
            {err && <p className="err">{err}</p>}
            {!needPin && (
              <p className="muted small" style={{ marginTop: 10 }}>
                Đang chạy trên máy, chưa đặt PIN nên không cần nhập. Bản chạy thật cần PIN.
              </p>
            )}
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
