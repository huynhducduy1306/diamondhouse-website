"use client";

import TopBar from "../TopBar";
import { useState } from "react";
import { useStaffState, money, act } from "@/lib/client";

const fmt = (n, unit) => (unit === "ml" ? `${(n / 1000).toLocaleString("vi-VN")} L` : unit === "g" ? `${(n / 1000).toLocaleString("vi-VN")} kg` : `${n} ${unit}`);
const METHOD = { cash: "Tiền mặt", transfer: "Chuyển khoản" };

function NewDay({ day, online }) {
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const go = async () => {
    if (!confirm("Bắt đầu ngày mới? Kho cấp phát lại từ đầu, bỏ hết trạng thái hết món, xóa phiếu in.")) return;
    setBusy(true);
    try {
      await act("rollDay");
      setMsg("Đã bắt đầu ngày mới.");
    } catch (e) {
      setMsg(e.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
      <span className="muted small">Số liệu ngày {day || "—"}. Hệ thống tự sang ngày mới lúc 4 giờ sáng.</span>
      <button className="btn sm ghost" disabled={!online || busy} onClick={go}>Bắt đầu ngày mới ngay</button>
      <a className="btn sm ghost" href="/ma-qr" target="_blank" rel="noreferrer">In mã QR các bàn</a>
      {msg && <span className="small">{msg}</span>}
    </div>
  );
}

export default function StockPage() {
  const { data, online } = useStaffState();
  if (!data) return <div className="app"><TopBar title="Kho ngày" online={online} /><main className="main muted">Đang tải…</main></div>;
  if (!data.stock) return <div className="app"><TopBar title="Kho ngày" me={data.me} online={online} /><main className="main"><div className="empty">Chỉ quản lý ca xem được kho.</div></main></div>;

  return (
    <div className="app">
      <TopBar title="Kho ngày hôm nay" me={data.me} online={online} />
      <main className="main" style={{ display: "grid", gap: 20 }}>
        <NewDay day={data.day} online={online} />
        <p className="muted small">Còn bán được = Cấp phát − Đã bán − Đang giữ chỗ − Hao hụt. Số cấp phát đang là số mẫu trong lib/seed.js.</p>
        <div className="tablewrap">
          <table>
            <thead>
              <tr><th>Nguyên liệu</th><th className="n">Cấp phát</th><th className="n">Đã bán</th><th className="n">Giữ chỗ</th><th className="n">Hao hụt</th><th className="n">Còn bán được</th></tr>
            </thead>
            <tbody>
              {data.stock.map((k) => {
                const ratio = k.available / k.allocated;
                return (
                  <tr key={k.id} className={k.available <= 0 ? "zero" : ratio < 0.2 ? "low" : ""}>
                    <td>{k.name}</td>
                    <td className="n">{fmt(k.allocated, k.unit)}</td>
                    <td className="n">{fmt(k.deducted, k.unit)}</td>
                    <td className="n">{fmt(k.reserved, k.unit)}</td>
                    <td className="n">{fmt(k.waste, k.unit)}</td>
                    <td className="n"><b>{fmt(k.available, k.unit)}</b></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <section>
          <h2 className="sec">Bill trong ca · {data.bills.length}</h2>
          {data.bills.length === 0 ? (
            <div className="empty">Chưa có bill nào.</div>
          ) : (
            <div className="tablewrap">
              <table>
                <thead><tr><th>Bàn</th><th>Giờ</th><th>Hình thức</th><th>Trạng thái</th><th className="n">Tổng</th></tr></thead>
                <tbody>
                  {data.bills.map((b) => (
                    <tr key={b.id}>
                      <td>{b.tableId}</td>
                      <td>{new Date(b.at).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}</td>
                      <td>{METHOD[b.method]}</td>
                      <td>Đã thu</td>
                      <td className="n">{money(b.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
