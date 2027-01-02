"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import TopBar from "../TopBar";
import { useToast } from "../useToast";
import { useStaffState, act } from "@/lib/client";
import s from "./print.module.css";

// Trang tự in cho PC Windows cắm máy in nhiệt. Mở bằng Chrome/Edge có cờ
// --kiosk-printing thì phiếu ra thẳng máy in mặc định, không hỏi lại.
// Hướng dẫn cài: ops/README.md, mục "Máy in phiếu bếp".

const FRESH_MIN = 10; // phiếu cũ hơn thì không tự in, để bật máy lên không tuôn phiếu cũ
// Bề ngang đầu in thật sự in được, hẹp hơn khổ giấy.
const PRINTABLE = { 80: 72, 58: 48 };
const CFG = "dh_print_cfg";
const DONE = "dh_print_done";
const read = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? d;
  } catch {
    return d;
  }
};
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const jobKey = (j) => `${j.id}@${j.createdAt}`;
const time = (t) => new Date(t).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const TEST = () => ({
  id: "test",
  type: "ORDER",
  createdAt: Date.now(),
  payload: {
    table: "THỬ",
    round: 1,
    waiter: "In thử",
    lines: [
      { name: "Lẩu 01: Cay Tứ Xuyên + Nước thanh", qty: 1, note: "Cay cấp 2/5" },
      { name: "Ba chỉ bò Mỹ", qty: 2, note: "cắt mỏng" },
      { name: "Nước suối", qty: 1, note: "", self: true },
    ],
  },
});

function Slip({ job }) {
  const p = job.payload;
  const ready = job.type === "READY";
  const line = (l, i) => (
    <li key={i}>
      <b>{l.qty}</b>
      <span>{l.name}{l.note && <em>{l.note}</em>}</span>
    </li>
  );
  const cook = ready ? [p] : p.lines.filter((l) => !l.self);
  const self = ready ? [] : p.lines.filter((l) => l.self);
  return (
    <>
      <h2>{ready ? `RA MÓN ${p.table}` : `BÀN ${p.table}`}</h2>
      <div className={s.meta}>
        <span>{ready ? p.station : `Lần ${p.round}`}</span>
        <span>{new Date(job.createdAt).toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" })}</span>
      </div>
      {cook.length > 0 && <ul>{cook.map(line)}</ul>}
      {self.length > 0 && (
        <>
          <h3>Phục vụ tự lấy</h3>
          <ul>{self.map(line)}</ul>
        </>
      )}
    </>
  );
}

export default function PrintPage() {
  const { data, online } = useStaffState("print");
  const [toast, toastNode] = useToast();
  const [cfg, setCfg] = useState({ auto: false, width: 80, ready: false });
  const [loaded, setLoaded] = useState(false);
  const [job, setJob] = useState(null); // phiếu đang đưa ra máy in
  const [page, setPage] = useState("");
  const [tick, setTick] = useState(0);
  const slipRef = useRef(null);
  const busy = useRef(false);

  useEffect(() => {
    setCfg((c) => ({ ...c, ...read(CFG, {}) }));
    setLoaded(true);
    const t = setInterval(() => setTick((n) => n + 1), 5000); // thử lại khi mạng chập chờn
    return () => clearInterval(t);
  }, []);
  const change = (patch) => {
    const next = { ...cfg, ...patch };
    setCfg(next);
    write(CFG, next);
  };

  // Đưa một phiếu ra máy in. Chiều dài trang đo theo nội dung để không phí giấy.
  const output = useCallback(async (j) => {
    flushSync(() => setJob(j));
    const mm = (slipRef.current.getBoundingClientRect().height * 25.4) / 96;
    const width = PRINTABLE[read(CFG, {}).width] || PRINTABLE[80];
    // Trang phải cao hơn rộng, nếu không một số driver tự xoay ngang phiếu.
    flushSync(() => setPage(`@page{size:${width}mm ${Math.max(Math.ceil(mm) + 4, width + 1)}mm;margin:0}`));
    await wait(50);
    const after = new Promise((r) => window.addEventListener("afterprint", r, { once: true }));
    window.print();
    await Promise.race([after, wait(15000)]);
    setJob(null);
  }, []);

  const printJob = useCallback(
    async (j, again = false) => {
      if (busy.current) return;
      busy.current = true;
      try {
        await act("claimPrint", { jobId: j.id, again });
        await output(j);
        // Ghi nhớ trên máy trước: mất mạng đúng lúc này cũng không in lại lần nữa.
        write(DONE, [...read(DONE, []), jobKey(j)].slice(-300));
        await act("printed", { jobId: j.id });
      } catch (e) {
        if (again) toast(e.message, true);
      } finally {
        busy.current = false;
        setTick((n) => n + 1);
      }
    },
    [output, toast],
  );

  useEffect(() => {
    if (!loaded || !data || !online || busy.current) return;
    const done = read(DONE, []);
    const unmarked = data.printJobs.find((j) => j.status !== "PRINTED" && done.includes(jobKey(j)) && data.now - (j.claimedAt || 0) > 20000);
    if (unmarked) {
      act("printed", { jobId: unmarked.id }).catch(() => {});
      return;
    }
    if (!cfg.auto) return;
    const next = data.printJobs
      .filter((j) => j.status === "QUEUED" && (j.type === "ORDER" || cfg.ready) && data.now - j.createdAt < FRESH_MIN * 60000 && !done.includes(jobKey(j)))
      .at(-1); // danh sách mới nhất trước → lấy phiếu cũ nhất
    if (next) printJob(next);
  }, [data, online, cfg, loaded, tick, printJob]);

  if (!data) return <div className="app"><TopBar title="Máy in" online={online} /><main className="main muted">Đang tải…</main></div>;

  const shown = data.printJobs.filter((j) => j.type === "ORDER" || cfg.ready);
  const missed = shown.filter(
    (j) => (j.status === "QUEUED" && data.now - j.createdAt >= FRESH_MIN * 60000) || (j.status === "PRINTING" && data.now - j.claimedAt > 30000),
  );
  const label = (j) => (j.status === "PRINTED" ? `Đã in ${time(j.printedAt)}` : j.status === "PRINTING" ? "Đang in hoặc in dở" : "Chưa in");
  const row = (j) => (
    <li key={j.id}>
      <b>{j.type === "READY" ? `Ra món ${j.payload.table}` : `Bàn ${j.payload.table}, lần ${j.payload.round}`}</b>
      <span className="muted small">{time(j.createdAt)} · {label(j)}</span>
      <button className="btn ghost sm" disabled={!online || !!job} onClick={() => printJob(j, true)}>{j.status === "QUEUED" ? "In" : "In lại"}</button>
    </li>
  );

  return (
    <>
      {page && <style>{page}</style>}
      <div className={`app ${s.screen}`}>
        <TopBar title="Máy in" me={data.me} online={online} />
        <main className={`main ${s.main}`}>
          <section className={`${s.state} ${cfg.auto ? s.on : ""}`}>
            <div>
              <h2>{cfg.auto ? "Đang tự in" : "Tự in đang tắt"}</h2>
              <p className="muted">
                {cfg.auto ? "Giữ trang này mở. Nhân viên xác nhận đơn là phiếu ra máy in." : "Chỉ bật trên máy tính có cắm máy in, không bật trên điện thoại."}
              </p>
            </div>
            <button className={`btn ${cfg.auto ? "ghost" : "ok"}`} onClick={() => change({ auto: !cfg.auto })}>{cfg.auto ? "Tắt tự in" : "Bật tự in"}</button>
          </section>

          <section className={s.opts}>
            <label>
              Khổ giấy
              <select value={cfg.width} onChange={(e) => change({ width: Number(e.target.value) })}>
                <option value={80}>80 mm</option>
                <option value={58}>58 mm</option>
              </select>
            </label>
            <label className={s.check}>
              <input type="checkbox" checked={cfg.ready} onChange={(e) => change({ ready: e.target.checked })} />
              In thêm phiếu ra món khi bếp bấm Xong
            </label>
            <button
              className="btn ghost"
              disabled={!!job}
              onClick={async () => {
                if (busy.current) return;
                busy.current = true;
                await output(TEST()).finally(() => (busy.current = false));
              }}
            >
              In thử
            </button>
          </section>

          {missed.length > 0 && (
            <section>
              <h2 className="sec">Phiếu cần xem lại · {missed.length}</h2>
              <p className="muted small">Phiếu quá {FRESH_MIN} phút hoặc in dở nên không tự in. Bếp chưa nhận thì bấm in.</p>
              <ul className={s.jobs}>{missed.map(row)}</ul>
            </section>
          )}
          <section>
            <h2 className="sec">Phiếu gần đây</h2>
            {shown.length ? <ul className={s.jobs}>{shown.filter((j) => !missed.includes(j)).map(row)}</ul> : <div className="empty">Chưa có phiếu nào hôm nay.</div>}
          </section>
        </main>
        {toastNode}
      </div>
      <div ref={slipRef} className={s.slip} style={{ width: `${PRINTABLE[cfg.width] || PRINTABLE[80]}mm` }} aria-hidden="true">{job && <Slip job={job} />}</div>
    </>
  );
}
