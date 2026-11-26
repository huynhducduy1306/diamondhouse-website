"use client";

import { useMemo, useState } from "react";
import TopBar from "../TopBar";
import { useToast } from "../useToast";
import { useStaffState, useNow, act, age, level, money, TABLE_STATUS, ITEM_STATUS } from "@/lib/client";

const REJECT_REASONS = ["Khách đổi ý", "Gọi trùng", "Hết món", "Khách gọi nhầm bàn"];
const CANCEL_REASONS = ["Khách đổi ý", "Ra nhầm món", "Món lâu quá", "Món có vấn đề"];

function RequestCard({ r, target, now, disabled, onDone, toast }) {
  const [drop, setDrop] = useState([]);
  const [bad, setBad] = useState([]);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const wait = now - r.createdAt;

  const run = async (fn, okMsg) => {
    setBusy(true);
    try {
      await fn();
      toast(okMsg);
      onDone?.();
    } catch (e) {
      if (e.code === "SOLD_OUT") {
        const names = e.detail?.items || [];
        const idx = r.lineView.map((l, i) => (names.includes(l.label) ? i : -1)).filter((i) => i >= 0);
        setBad(idx);
        setDrop((d) => [...new Set([...d, ...idx])]);
      }
      toast(e.message, true);
    } finally {
      setBusy(false);
    }
  };

  const keepCount = r.lineView.length - drop.length;
  return (
    <div className={"card " + level(wait, target)}>
      <div className="hd">
        <b>
          {r.tableId} · đợt {r.round}
        </b>
        <span className="age num">{age(wait)}</span>
      </div>
      <ul className="lines">
        {r.lineView.map((l, i) => (
          <li key={i} className={(drop.includes(i) ? "drop " : "") + (bad.includes(i) ? "bad" : "")}>
            <label>
              <input
                type="checkbox"
                checked={!drop.includes(i)}
                onChange={() => setDrop((d) => (d.includes(i) ? d.filter((x) => x !== i) : [...d, i]))}
                aria-label={`Giữ ${l.label}`}
              />
              <span className="q num">×{l.qty}</span>
              <span>
                {l.label}
                {l.note && <span className="nt">{l.note}</span>}
              </span>
            </label>
          </li>
        ))}
      </ul>
      {!rejecting ? (
        <div className="row">
          <button
            className="btn ok grow"
            disabled={disabled || busy || keepCount === 0}
            onClick={() => run(() => act("confirm", { requestId: r.id, drop }), `Đã xác nhận ${r.tableId}, đang in phiếu`)}
          >
            {drop.length ? `Xác nhận ${keepCount} món` : "Xác nhận"}
          </button>
          <button className="btn danger" disabled={disabled || busy} onClick={() => setRejecting(true)}>
            Từ chối
          </button>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 8 }}>
          <div className="reasons">
            {REJECT_REASONS.map((x) => (
              <button key={x} className={reason === x ? "on" : ""} onClick={() => setReason(x)}>
                {x}
              </button>
            ))}
          </div>
          <input placeholder="Lý do khác" value={REJECT_REASONS.includes(reason) ? "" : reason} onChange={(e) => setReason(e.target.value)} aria-label="Lý do từ chối" />
          <div className="row">
            <button
              className="btn danger grow"
              disabled={disabled || busy || !reason.trim()}
              onClick={() => run(() => act("reject", { requestId: r.id, reason }), `Đã từ chối yêu cầu ${r.tableId}`)}
            >
              Từ chối yêu cầu
            </button>
            <button className="btn ghost" onClick={() => setRejecting(false)}>
              Quay lại
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function TableSheet({ t, close, online, toast }) {
  const [method, setMethod] = useState("cash");
  const [room, setRoom] = useState("");
  const [cancelId, setCancelId] = useState(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  const run = async (type, payload, msg, after) => {
    setBusy(true);
    try {
      await act(type, payload);
      toast(msg);
      after?.();
    } catch (e) {
      toast(e.message, true);
    } finally {
      setBusy(false);
    }
  };
  const items = (t.items || []).slice().sort((a, b) => a.round - b.round);
  const dis = !online || busy;

  return (
    <div className="sheet" onClick={(e) => e.target === e.currentTarget && close()}>
      <div role="dialog" aria-label={`Bàn ${t.id}`}>
        <div className="hd">
          <h3>Bàn {t.id}</h3>
          <button className="btn ghost sm" onClick={close}>
            Đóng
          </button>
        </div>
        <div className="muted">
          {TABLE_STATUS[t.status]} · {t.stove === "grill" ? "Bếp nướng" : "Bếp từ"}
          {t.session && ` · mở lúc ${new Date(t.session.openedAt).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}`}
        </div>

        {t.status === "AVAILABLE" && (
          <button className="btn ok block" disabled={dis} onClick={() => run("openTable", { tableId: t.id }, `Đã mở bàn ${t.id}, QR đã bật`)}>
            Mở bàn
          </button>
        )}
        {t.status === "CLEANING" && (
          <button className="btn ok block" disabled={dis} onClick={() => run("cleaned", { tableId: t.id }, `Bàn ${t.id} đã sẵn sàng`, close)}>
            Dọn xong
          </button>
        )}
        {t.session && (
          <a className="btn ghost block" href={`/qr/${t.id}`} target="_blank" rel="noreferrer">
            Mở menu QR của bàn
          </a>
        )}

        {items.length > 0 && (
          <ul className="items">
            {items.map((i) => (
              <li key={i.id}>
                <span>
                  ×{i.qty} {i.name}
                  {i.note && <span className="muted small"> · {i.note}</span>}
                </span>
                <span className="num">{i.status === "CANCELLED" ? "—" : money(i.price * i.qty)}</span>
                <span className={"s " + i.status}>
                  Đợt {i.round} · {i.cancelRequest && i.status === "CONFIRMED" ? "Chờ bếp xử lý hủy" : ITEM_STATUS[i.status]}
                  {i.held ? " · chờ nồi" : ""}
                </span>
                <span>
                  {i.status === "READY" && (
                    <button className="btn ok sm" disabled={dis} onClick={() => run("served", { itemIds: [i.id] }, "Đã mang")}>
                      Đã mang
                    </button>
                  )}{" "}
                  {["CONFIRMED", "READY", "SERVED"].includes(i.status) && !(i.status === "CONFIRMED" && i.cancelRequest) && (
                    <button className="btn danger sm" disabled={dis} onClick={() => { setCancelId(i.id); setReason(""); }}>
                      Hủy
                    </button>
                  )}
                </span>
                {cancelId === i.id && (
                  <div style={{ gridColumn: "1/-1", display: "grid", gap: 8, paddingTop: 6 }}>
                    <div className="reasons">
                      {CANCEL_REASONS.map((x) => (
                        <button key={x} className={reason === x ? "on" : ""} onClick={() => setReason(x)}>
                          {x}
                        </button>
                      ))}
                    </div>
                    <div className="row">
                      <button
                        className="btn danger grow"
                        disabled={dis || !reason}
                        onClick={() =>
                          run(
                            "cancel",
                            { itemId: i.id, reason },
                            i.status === "CONFIRMED" ? "Đã gửi yêu cầu hủy cho bếp" : "Đã hủy, ghi hao hụt",
                            () => setCancelId(null),
                          )
                        }
                      >
                        {i.status === "CONFIRMED" ? "Gửi hủy cho bếp" : "Hủy (ghi hao hụt)"}
                      </button>
                      <button className="btn ghost" onClick={() => setCancelId(null)}>
                        Thôi
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}

        {t.session && (
          <div className="total">
            <span>Tạm tính</span>
            <span className="num">{money(t.bill)}</span>
          </div>
        )}

        {["SEATED", "DINING"].includes(t.status) && (
          <button className="btn ghost block" disabled={dis} onClick={() => run("requestPayment", { tableId: t.id }, `Bàn ${t.id} chuyển sang thanh toán`)}>
            Chuyển thanh toán
          </button>
        )}

        {t.status === "PAYMENT" && (
          <div style={{ display: "grid", gap: 10 }}>
            <div className="methods">
              {[
                ["cash", "Tiền mặt"],
                ["transfer", "Chuyển khoản"],
                ["card", "Thẻ"],
                ["room", "Ghi phòng"],
              ].map(([k, v]) => (
                <button key={k} className={method === k ? "on" : ""} onClick={() => setMethod(k)}>
                  {v}
                </button>
              ))}
            </div>
            {method === "room" && <input placeholder="Số phòng" value={room} onChange={(e) => setRoom(e.target.value)} aria-label="Số phòng" />}
            <button
              className="btn ok block"
              disabled={dis || (method === "room" && !room.trim())}
              onClick={() => run("pay", { tableId: t.id, method, room }, method === "room" ? "Đã ghi phòng, bill chờ thu khi checkout" : "Đã thu tiền", close)}
            >
              {method === "room" ? `Ghi phòng ${money(t.bill)}` : `Đã thu ${money(t.bill)}`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function WaiterPage() {
  const { data, online, reload } = useStaffState();
  const now = useNow();
  const [toast, toastNode] = useToast();
  const [sel, setSel] = useState(null);
  const [busy, setBusy] = useState(false);

  const zones = useMemo(() => {
    if (!data) return [];
    return data.zones
      .map((z) => ({ ...z, tables: data.tables.filter((t) => t.zone === z.id) }))
      .filter((z) => z.tables.length);
  }, [data]);

  if (!data) return <div className="app"><TopBar title="Waiter" online={online} /><main className="main muted">Đang tải…</main></div>;

  const skew = data.now - Date.now();
  const nowS = now + skew;
  const target = data.config.confirmTargetMin;
  const requests = data.requests.slice().sort((a, b) => a.createdAt - b.createdAt);
  const ready = data.items.filter((i) => i.status === "READY").sort((a, b) => a.readyAt - b.readyAt);
  const readyByTable = Object.entries(
    ready.reduce((m, i) => ((m[i.tableId] ||= []).push(i), m), {}),
  );
  const selTable = sel && data.tables.find((t) => t.id === sel);

  const serveAll = async (ids, table) => {
    setBusy(true);
    try {
      await act("served", { itemIds: ids });
      toast(`Đã mang món cho ${table}`);
    } catch (e) {
      toast(e.message, true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="app">
      <TopBar title={`Waiter · ${data.me.name}`} me={data.me} online={online} />
      <main className="main waiter">
        <div>
          {zones.map((z) => (
            <section className="zone" key={z.id}>
              <h2 className="sec">
                <span className="dot" style={{ background: z.stove === "grill" ? "var(--bbq)" : "var(--lau)" }} />
                {z.name} · {z.id}
              </h2>
              <div className="tables">
                {z.tables.map((t) => {
                  const mins = t.session ? nowS - t.session.openedAt : 0;
                  return (
                    <button key={t.id} className={`tb ${t.status}` + (sel === t.id ? " sel" : "")} onClick={() => setSel(t.id)}>
                      <span className="no">{t.id}</span>
                      <span className="sub">
                        {t.session ? `${age(mins)} · ${money(t.bill)}` : t.stove === "grill" ? "Bếp nướng" : "Bếp từ"}
                      </span>
                      <span className="st">{TABLE_STATUS[t.status]}</span>
                      <span className="badges">
                        {t.pendingRequests > 0 && <span className="badge req" title="Chờ xác nhận">{t.pendingRequests}</span>}
                        {t.readyCount > 0 && <span className="badge rdy" title="Món chờ mang">{t.readyCount}</span>}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        <aside className="queue" aria-label="Việc cần làm">
          <h2 className="sec">Chờ xác nhận · {requests.length}</h2>
          {requests.length === 0 && <div className="empty">Chưa có yêu cầu gọi món mới.</div>}
          {requests.map((r) => (
            <RequestCard key={r.id} r={r} target={target} now={nowS} disabled={!online} onDone={reload} toast={toast} />
          ))}

          <h2 className="sec" style={{ marginTop: 8 }}>Món chờ mang · {ready.length}</h2>
          {readyByTable.length === 0 && <div className="empty">Không có món nào đang chờ mang.</div>}
          {readyByTable.map(([table, list]) => {
            const wait = nowS - list[0].readyAt;
            return (
              <div key={table} className={"card " + level(wait, data.config.readyTargetMin)}>
                <div className="hd">
                  <b>Mang ra {table}</b>
                  <span className="age num">{age(wait)}</span>
                </div>
                <ul className="lines">
                  {list.map((i) => (
                    <li key={i.id}>
                      <span className="q num">×{i.qty}</span>
                      <span>
                        {i.name}
                        {i.station === "none" && <span className="nt">Tự lấy tại quầy</span>}
                      </span>
                    </li>
                  ))}
                </ul>
                <button className="btn ok" disabled={!online || busy} onClick={() => serveAll(list.map((i) => i.id), table)}>
                  Đã mang tất cả
                </button>
              </div>
            );
          })}
        </aside>
      </main>
      {selTable && <TableSheet t={selTable} close={() => setSel(null)} online={online} toast={toast} />}
      {toastNode}
    </div>
  );
}
