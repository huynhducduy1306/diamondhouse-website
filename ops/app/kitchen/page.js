"use client";

import { useMemo, useState } from "react";
import TopBar from "../TopBar";
import { useToast } from "../useToast";
import { useStaffState, useNow, act, age, level } from "@/lib/client";

const OUTLET = { bbq: "Set nướng", group: "Set đoàn", lau: "Lẩu", topping: "Topping", dish: "Món ăn", drink: "Nước" };
// Trong một phiếu: nồi lẩu trước, rồi set nướng, topping, món bếp, nước.
const rank = (i) => (i.menuId === "pot" ? 0 : ["bbq", "group"].includes(i.outlet) ? 1 : i.outlet === "topping" ? 2 : i.outlet === "dish" ? 3 : 4);

function Ticket({ t, now, target, online, toast }) {
  const [busy, setBusy] = useState(false);
  const wait = now - t.confirmedAt;
  const allHeld = t.items.every((i) => i.held || i.cancelRequest);
  const doable = t.items.filter((i) => !i.cancelRequest);

  const run = async (fn, msg) => {
    setBusy(true);
    try {
      await fn();
      if (msg) toast(msg);
    } catch (e) {
      toast(e.message, true);
    } finally {
      setBusy(false);
    }
  };
  // Làm nồi trước để đồ nhúng hết "chờ nồi".
  const doneAll = () =>
    run(async () => {
      for (const i of doable) await act("ready", { itemId: i.id });
    }, `Xong phiếu ${t.tableId}, đang in và báo waiter`);

  return (
    <div className={"tk " + (allHeld ? "held" : level(wait, target))}>
      <div className="hd">
        <span>
          {t.tableId} · đợt {t.round}
        </span>
        <span className="age num">{allHeld ? "chờ nồi" : age(wait)}</span>
      </div>
      <ul className="kitems">
        {t.items.map((i) =>
          i.cancelRequest ? (
            <li key={i.id} className="cx">
              <span className="q num">×{i.qty}</span>
              <span>
                <s>{i.name}</s>
                <span className="nt">Waiter yêu cầu hủy: {i.cancelRequest.reason}</span>
              </span>
              <span className="cxa">
                <span className="small muted">Món này đã làm chưa?</span>
                <button className="btn ghost sm" disabled={!online || busy} onClick={() => run(() => act("resolveCancel", { itemId: i.id, made: false }), "Đã hủy, trả lại kho")}>
                  Chưa làm
                </button>
                <button className="btn danger sm" disabled={!online || busy} onClick={() => run(() => act("resolveCancel", { itemId: i.id, made: true }), "Đã hủy, ghi hao hụt")}>
                  Đã làm
                </button>
              </span>
            </li>
          ) : (
            <li key={i.id} className={i.held ? "hold" : ""}>
              <span className="q num">×{i.qty}</span>
              <span>
                <span className={"otag " + i.outlet}>{OUTLET[i.outlet]}</span> {i.name}
                {i.note && <span className="nt">{i.note}</span>}
                {i.held && <span className="nt muted">Chờ nồi ra trước</span>}
              </span>
              <button className={"btn sm " + (i.held ? "ghost" : "ok")} disabled={!online || busy} onClick={() => run(() => act("ready", { itemId: i.id }), `${i.name} xong · in phiếu ra món`)}>
                Xong
              </button>
            </li>
          ),
        )}
      </ul>
      {doable.length > 1 && (
        <button className="btn ok" disabled={!online || busy} onClick={doneAll}>
          Xong cả phiếu
        </button>
      )}
    </div>
  );
}

export default function KitchenPage() {
  const { data, online } = useStaffState();
  const now = useNow();
  const [toast, toastNode] = useToast();
  const [showOuts, setShowOuts] = useState(false);

  const tickets = useMemo(() => {
    if (!data) return [];
    const list = Object.values(
      data.items
        .filter((i) => i.status === "CONFIRMED")
        .reduce((m, i) => {
          (m[i.requestId] ||= { id: i.requestId, tableId: i.tableId, round: i.round, confirmedAt: i.confirmedAt, items: [] }).items.push(i);
          return m;
        }, {}),
    );
    for (const t of list) t.items.sort((a, b) => rank(a) - rank(b));
    const held = (t) => Number(t.items.every((i) => i.held || i.cancelRequest));
    return list.sort((a, b) => held(a) - held(b) || a.confirmedAt - b.confirmedAt);
  }, [data]);

  if (!data) return <div className="app"><TopBar title="Bếp" online={online} /><main className="main muted">Đang tải…</main></div>;

  const nowS = now + (data.now - Date.now());
  const allDay = Object.entries(
    data.items
      .filter((i) => i.status === "CONFIRMED" && !i.cancelRequest && i.station !== "none")
      .reduce((m, i) => ((m[i.name] = (m[i.name] || 0) + i.qty), m), {}),
  ).sort((a, b) => b[1] - a[1]);

  const toggleOut = async (m, on) => {
    try {
      await act("soldOut", { menuId: m.id, on });
      toast(on ? `${m.name}: đã báo hết, menu QR đã khóa món` : `${m.name}: mở bán lại`);
    } catch (e) {
      toast(e.message, true);
    }
  };

  return (
    <div className="app">
      <TopBar title={data.me.name === "Bếp" ? "Bếp" : `Bếp · ${data.me.name}`} me={data.me} online={online} />
      <main className="main" style={{ display: "grid", gap: 14, alignContent: "start" }}>
        <div className="row" style={{ alignItems: "center" }}>
          <h2 className="sec" style={{ margin: 0 }}>Chờ làm · {tickets.length} phiếu</h2>
          <span style={{ flex: 1 }} />
          <button className={"btn sm " + (showOuts ? "" : "ghost")} onClick={() => setShowOuts((v) => !v)}>
            Báo hết món
          </button>
        </div>

        {allDay.length > 0 && (
          <div className="alld" aria-label="Tổng đang chờ theo món">
            {allDay.map(([n, q]) => (
              <span key={n}>
                {n}
                <b className="num">×{q}</b>
              </span>
            ))}
          </div>
        )}

        {showOuts && (
          <section className="zone">
            <h2 className="sec">Bấm để báo hết / mở bán lại</h2>
            <div className="kds">
              {Object.entries(OUTLET).map(([o, label]) => (
                <div key={o} className="outs">
                  <b className="small muted">{label}</b>
                  {data.menu
                    .filter((m) => m.outlet === o)
                    .map((m) => (
                      <label key={m.id}>
                        <span>
                          {m.name}
                          {m.out && !m.manualOut && m.kind !== "pot" && <span className="auto"> · hết theo kho</span>}
                        </span>
                        <input type="checkbox" checked={m.manualOut} disabled={!online} onChange={(e) => toggleOut(m, e.target.checked)} aria-label={`Báo hết ${m.name}`} />
                      </label>
                    ))}
                </div>
              ))}
            </div>
          </section>
        )}

        {tickets.length === 0 ? (
          <div className="empty">Không có món chờ làm.</div>
        ) : (
          <div className="kds">
            {tickets.map((t) => (
              <Ticket key={t.id} t={t} now={nowS} target={data.config.readyTargetMin} online={online} toast={toast} />
            ))}
          </div>
        )}
      </main>
      {toastNode}
    </div>
  );
}
