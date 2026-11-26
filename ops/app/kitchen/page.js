"use client";

import { useEffect, useMemo, useState } from "react";
import TopBar from "../TopBar";
import { useToast } from "../useToast";
import { useStaffState, useNow, act, age, level } from "@/lib/client";

const ORDER = ["broth", "slice", "bbq", "bar"];

function Ticket({ t, now, target, online, toast }) {
  const [busy, setBusy] = useState(false);
  const wait = now - t.confirmedAt;
  const held = t.items.every((i) => i.held);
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
  const doneAll = () =>
    run(async () => {
      for (const i of doable) await act("ready", { itemId: i.id });
    }, `Xong phiếu ${t.tableId}, đang in và báo waiter`);

  return (
    <div className={"tk " + (held ? "held" : level(wait, target))}>
      <div className="hd">
        <span>
          {t.tableId} · đợt {t.round}
        </span>
        <span className="age num">{held ? "chờ nồi" : age(wait)}</span>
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
            <li key={i.id}>
              <span className="q num">×{i.qty}</span>
              <span>
                {i.name}
                {i.note && <span className="nt">{i.note}</span>}
              </span>
              <button className="btn ok sm" disabled={!online || busy} onClick={() => run(() => act("ready", { itemId: i.id }), `${i.name} xong · in phiếu ra món`)}>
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
      {held && <span className="small muted">Bàn chưa có nồi. Phiếu tự mở khi trạm nước lẩu bấm Xong nồi.</span>}
    </div>
  );
}

export default function KitchenPage() {
  const { data, online } = useStaffState();
  const now = useNow();
  const [toast, toastNode] = useToast();
  const [filter, setFilter] = useState("all");
  const [showOuts, setShowOuts] = useState(false);

  const myStations = useMemo(() => {
    if (!data) return [];
    const list = data.me.role === "manager" ? ORDER : ORDER.filter((s) => data.me.stations?.includes(s));
    return list;
  }, [data]);

  useEffect(() => {
    if (filter !== "all" && !myStations.includes(filter)) setFilter("all");
  }, [myStations, filter]);

  if (!data) return <div className="app"><TopBar title="Bếp" online={online} /><main className="main muted">Đang tải…</main></div>;

  const nowS = now + (data.now - Date.now());
  const shown = filter === "all" ? myStations : [filter];
  const confirmed = data.items.filter((i) => i.status === "CONFIRMED");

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
      <TopBar title={`Trạm · ${data.me.name}`} me={data.me} online={online} />
      <main className="main">
        <div className="stations">
          {myStations.length > 1 && (
            <button className={filter === "all" ? "on" : ""} onClick={() => setFilter("all")}>
              Tất cả trạm
            </button>
          )}
          {myStations.length > 1 &&
            myStations.map((s) => (
              <button key={s} className={filter === s ? "on" : ""} onClick={() => setFilter(s)}>
                {data.stations[s]}
              </button>
            ))}
          <span style={{ flex: 1 }} />
          <button className={showOuts ? "on" : ""} onClick={() => setShowOuts((v) => !v)}>
            Báo hết món
          </button>
        </div>

        {showOuts && (
          <section className="zone">
            <h2 className="sec">Bấm để báo hết / mở bán lại</h2>
            <div className="kds">
              {shown.map((s) => (
                <div key={s} className="outs">
                  <b className="small muted">{data.stations[s]}</b>
                  {data.menu
                    .filter((m) => m.station === s || (s === "bar" && m.station === "none"))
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

        <div className="kds">
          {shown.map((s) => {
            const items = confirmed.filter((i) => i.station === s);
            const tickets = Object.values(
              items.reduce((m, i) => {
                (m[i.requestId] ||= { id: i.requestId, tableId: i.tableId, round: i.round, confirmedAt: i.confirmedAt, items: [] }).items.push(i);
                return m;
              }, {}),
            ).sort((a, b) => Number(a.items.every((i) => i.held)) - Number(b.items.every((i) => i.held)) || a.confirmedAt - b.confirmedAt);
            const allDay = Object.entries(
              items.filter((i) => !i.cancelRequest).reduce((m, i) => ((m[i.name] = (m[i.name] || 0) + i.qty), m), {}),
            );
            return (
              <section key={s} className="kcol" aria-label={data.stations[s]}>
                <h2 className="sec">
                  {data.stations[s]} · {tickets.length} phiếu
                </h2>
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
                {tickets.length === 0 && <div className="empty">Không có món chờ làm.</div>}
                {tickets.map((t) => (
                  <Ticket key={t.id + s} t={t} now={nowS} target={data.config.readyTargetMin} online={online} toast={toast} />
                ))}
              </section>
            );
          })}
        </div>
      </main>
      {toastNode}
    </div>
  );
}
