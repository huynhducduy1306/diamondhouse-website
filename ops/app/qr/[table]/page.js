"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useLive, money } from "@/lib/client";
import { useToast } from "../../useToast";
import PotBuilder, { PotIcon } from "./PotBuilder";
import Sheet from "./Sheet";
import s from "./menu.module.css";

const newKey = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID?.()) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

const ITEM = { CONFIRMED: "Đang làm", READY: "Đang mang ra", SERVED: "Đã lên bàn", CANCELLED: "Đã hủy" };
const REQ = { REQUESTED: "Chờ nhân viên xác nhận", CONFIRMED: "Đã xác nhận", REJECTED: "Không nhận" };
const MAX_QTY = 20;

// Bỏ dấu để gõ "ba chi" vẫn ra "Ba chỉ".
const plain = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();
const groupBy = (list, fn) => list.reduce((m, x) => ((m[fn(x)] ||= []).push(x), m), {});

// "Nướng 01 (2 người)" → tên "Nướng 01", số khách "2 người"
const splitName = (name) => {
  const m = name.match(/^(.*?)\s*\((.+)\)$/);
  return m ? [m[1], m[2]] : [name, ""];
};

function Stepper({ name, qty, onChange }) {
  return (
    <div className={s.step}>
      {qty > 0 && (
        <>
          <button onClick={() => onChange(-1)} aria-label={`Bớt ${name}`}>−</button>
          <b aria-live="polite">{qty}</b>
        </>
      )}
      <button className={s.add} disabled={qty >= MAX_QTY} onClick={() => onChange(1)} aria-label={`Thêm ${name}`}>+</button>
    </div>
  );
}

function Dish({ m, label, big, open, qty, onChange }) {
  return (
    <li className={`${s.dish} ${big ? s.big : ""} ${m.out ? s.out : ""} ${qty > 0 ? s.picked : ""}`}>
      <div>
        <h4>{label || m.name}</h4>
        {m.desc && <p>{m.desc}</p>}
        <div className={s.price}>
          {m.out ? <b>Hết món</b> : <><b>{money(m.price)}</b>{!big && <span>{m.unit}</span>}</>}
        </div>
      </div>
      {open && !m.out && <Stepper name={m.name} qty={qty} onChange={(d) => onChange(m, d)} />}
    </li>
  );
}

export default function QrMenu({ params }) {
  const table = params.table.toUpperCase();
  const { data, error, online } = useLive(`/api/qr/${table}`);
  const [toast, toastNode] = useToast();
  const [cart, setCart] = useState([]); // {key, menuId, qty, options, label, price, note}
  const [sending, setSending] = useState(false);
  const [sendErr, setSendErr] = useState("");
  const [sheet, setSheet] = useState(null); // "cart" | "orders"
  const [query, setQuery] = useState(null); // null = không tìm
  const [active, setActive] = useState(null);
  const keyRef = useRef(newKey());
  const navRef = useRef(null);

  // Giỏ đổi thì đổi mã gửi; bấm gửi lại cùng giỏ (mạng chập chờn) thì dùng mã cũ → server bỏ qua bản trùng.
  useEffect(() => {
    keyRef.current = newKey();
    setSendErr("");
  }, [cart]);

  const sections = useMemo(() => {
    if (!data) return [];
    const of = (o) => data.menu.filter((m) => m.outlet === o && m.kind !== "pot");
    const grill = data.table.stove === "grill";
    const out = [];
    if (data.menu.some((m) => m.kind === "pot")) out.push({ id: "lau", label: "Nồi lẩu", title: "Chọn nồi lẩu", pot: true });
    if (of("bbq").length) out.push({ id: "bbq", label: "Set nướng", title: "Set nướng", sub: "Chọn theo số người, giá cho cả set.", groups: groupBy(of("bbq"), (m) => `Cho ${splitName(m.name)[1]}`), big: true });
    Object.entries(groupBy(of("topping"), (m) => m.group || "Ăn kèm")).forEach(([g, items], i) =>
      out.push({ id: "tp" + i, label: g, title: g, sub: i === 0 ? `Gọi thêm theo đĩa để ${grill ? "nướng" : "nhúng lẩu"}.` : "", groups: { "": items } }),
    );
    if (of("dish").length) out.push({ id: "dish", label: "Món bếp", title: "Món bếp", sub: "Bếp nấu sẵn, mang ra ăn ngay.", groups: { "": of("dish") } });
    if (of("lunch").length) out.push({ id: "lunch", label: "Cơm trưa", title: "Cơm trưa", sub: "Phần cơm Việt cho một khách, phục vụ buổi trưa.", groups: { "": of("lunch") } });
    if (of("drink").length) out.push({ id: "drink", label: "Đồ uống", title: "Đồ uống", groups: groupBy(of("drink"), (m) => m.group || "Khác") });
    return out;
  }, [data]);

  // Thanh danh mục sáng theo phần đang xem.
  const ids = sections.map((x) => x.id).join();
  const searching = query !== null;
  useEffect(() => {
    if (!ids || searching) return;
    let raf = 0;
    const spy = () => {
      raf = 0;
      const list = ids.split(",");
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      const cur = atEnd ? list.at(-1) : list.filter((id) => document.getElementById(id)?.getBoundingClientRect().top <= 90).at(-1);
      setActive(cur || list[0]);
    };
    const onScroll = () => (raf ||= requestAnimationFrame(spy));
    spy();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [ids, searching]);
  useEffect(() => {
    const nav = navRef.current;
    const el = nav?.querySelector("[aria-current]");
    if (el) nav.scrollTo({ left: el.offsetLeft - (nav.clientWidth - el.offsetWidth) / 2 });
  }, [active, searching]);

  if (!data)
    return (
      <main className={s.page}>
        <div className={s.loading}>
          <h1>Bàn {table}</h1>
          <p>{error ? error.message : "Đang tải menu…"}</p>
        </div>
      </main>
    );

  const qtyOf = (id) => cart.filter((c) => c.menuId === id).reduce((a, c) => a + c.qty, 0);
  const bump = (key, d) =>
    setCart((c) => c.map((x) => (x.key === key ? { ...x, qty: Math.min(MAX_QTY, x.qty + d) } : x)).filter((x) => x.qty > 0));
  const add = (line) =>
    setCart((c) =>
      c.some((x) => x.key === line.key)
        ? c.map((x) => (x.key === line.key ? { ...x, qty: Math.min(MAX_QTY, x.qty + 1) } : x))
        : [...c, { qty: 1, options: {}, note: "", ...line }],
    );
  const change = (m, d) => (d > 0 ? add({ key: m.id, menuId: m.id, label: m.name, price: m.price }) : bump(m.id, d));
  const setNote = (key, note) => setCart((c) => c.map((x) => (x.key === key ? { ...x, note } : x)));

  const isOut = (c) =>
    c.menuId === "pot"
      ? data.menu.find((m) => m.id === "pot")?.out || [c.options.left, c.options.right].some((b) => b && data.broths.find((x) => x.id === b)?.out)
      : data.menu.find((m) => m.id === c.menuId)?.out;
  const count = cart.reduce((a, c) => a + c.qty, 0);
  const sum = cart.reduce((a, c) => a + c.qty * c.price, 0);
  const anyOut = cart.some(isOut);
  const waiting = data.requests.filter((r) => r.status === "REQUESTED").length;
  const hasOrders = data.requests.length > 0;

  const send = async () => {
    setSending(true);
    setSendErr("");
    try {
      const r = await fetch(`/api/qr/${table}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ clientKey: keyRef.current, lines: cart.map(({ menuId, qty, options, note }) => ({ menuId, qty, options, note })) }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "Gửi không được, thử lại.");
      setCart([]);
      setSheet("orders");
    } catch (e) {
      setSendErr(e instanceof TypeError ? "Mất mạng, chưa gửi được. Bấm gửi lại khi có mạng." : e.message);
    } finally {
      setSending(false);
    }
  };

  const goTo = (id) => document.getElementById(id)?.scrollIntoView();
  const q = plain((query || "").trim());
  const found = q ? data.menu.filter((m) => m.kind !== "pot" && plain(`${m.name} ${m.desc}`).includes(q)) : [];
  const dish = (m, big) => (
    <Dish key={m.id} m={m} big={big} label={big ? splitName(m.name)[0] : null} open={data.open} qty={qtyOf(m.id)} onChange={change} />
  );

  return (
    <main className={s.page}>
      <header className={s.head} style={{ backgroundImage: `url(/qr/${data.table.stove === "grill" ? "bbq" : "lau"}.webp)` }}>
        <span className={s.brand}>Diamond House</span>
        <div className={s.headRow}>
          <h1>Bàn {data.table.id}</h1>
          {hasOrders && (
            <button className={s.ordersBtn} onClick={() => setSheet("orders")}>Món đã gọi</button>
          )}
        </div>
      </header>

      {!online && <p className={`${s.notice} ${s.bad}`} role="status">Mất kết nối. Món trong giỏ vẫn còn, gửi lại khi có mạng.</p>}
      {online && !data.open && (
        <p className={s.notice}>
          {data.table.status === "PAYMENT"
            ? "Bàn đang thanh toán nên không nhận thêm món. Cần gọi thêm, báo nhân viên giúp mình."
            : "Bàn chưa mở. Bạn xem menu trước, nhân viên mở bàn là gọi được món."}
        </p>
      )}

      <div className={s.bar}>
        {searching ? (
          <div className={s.search}>
            <input autoFocus type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm món, ví dụ: ba chỉ" aria-label="Tìm món" />
            <button onClick={() => setQuery(null)}>Đóng</button>
          </div>
        ) : (
          <>
            <button className={s.searchBtn} onClick={() => setQuery("")} aria-label="Tìm món">
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>
            </button>
            <nav ref={navRef} aria-label="Danh mục">
              {sections.map((x) => (
                <button key={x.id} aria-current={active === x.id ? "true" : undefined} onClick={() => goTo(x.id)}>{x.label}</button>
              ))}
            </nav>
          </>
        )}
      </div>

      {searching && q ? (
        <section className={s.section} aria-live="polite">
          <h2>{found.length ? `${found.length} món` : "Không tìm thấy món"}</h2>
          {found.length ? <ul className={s.list}>{found.map((m) => dish(m))}</ul> : <p className={s.sub}>Thử tên ngắn hơn, ví dụ “bò” hoặc “nấm”.</p>}
        </section>
      ) : (
        sections.map((x) => (
          <section key={x.id} id={x.id} className={s.section}>
            <h2>{x.title}</h2>
            {x.sub && <p className={s.sub}>{x.sub}</p>}
            {x.pot ? (
              <PotBuilder
                data={data}
                onAdd={(line) => {
                  add(line);
                  toast("Đã thêm nồi vào giỏ");
                }}
              />
            ) : (
              Object.entries(x.groups).map(([g, items]) => (
                <div key={g} className={s.group}>
                  {g && <h3>{g}</h3>}
                  <ul className={s.list}>{items.map((m) => dish(m, x.big))}</ul>
                </div>
              ))
            )}
          </section>
        ))
      )}
      <p className={s.foot}>Ảnh đầu trang là ảnh minh họa.</p>

      {(count > 0 || hasOrders) && (
        <div className={s.dock}>
          {count > 0 ? (
            <button className={s.primary} onClick={() => setSheet("cart")}>
              <span>Xem giỏ · {count} món</span>
              <b>{money(sum)}</b>
            </button>
          ) : (
            <button className={s.secondary} onClick={() => setSheet("orders")}>
              <span>{waiting ? "Đang chờ nhân viên xác nhận" : "Món đã gọi"}</span>
              <b>{money(data.total)}</b>
            </button>
          )}
        </div>
      )}

      <Sheet open={sheet === "cart"} onClose={() => setSheet(null)} title="Giỏ của bàn">
        {cart.length === 0 ? (
          <p className={s.sub}>Giỏ đang trống.</p>
        ) : (
          <ul className={s.cart}>
            {cart.map((c) => (
              <li key={c.key}>
                <div className={s.cartRow}>
                  <div>
                    <h4>{c.options.left && <PotIcon left={c.options.left} right={c.options.right} broths={data.broths} />}{c.label}</h4>
                    {isOut(c) ? <b className={s.badText}>Vừa hết, bỏ khỏi giỏ để gửi</b> : <span className={s.muted}>{money(c.price * c.qty)}</span>}
                  </div>
                  <Stepper name={c.label} qty={c.qty} onChange={(d) => bump(c.key, d)} />
                </div>
                <input value={c.note} maxLength={120} onChange={(e) => setNote(c.key, e.target.value)} placeholder="Ghi chú, ví dụ: ít cay" aria-label={`Ghi chú cho ${c.label}`} />
              </li>
            ))}
          </ul>
        )}
        {cart.length > 0 && (
          <div className={s.sheetFoot}>
            {sendErr && <p className={s.badText} role="alert">{sendErr}</p>}
            <button className={s.primary} disabled={sending || !online || anyOut || !data.open} onClick={send}>
              <span>{sending ? "Đang gửi…" : `Gửi ${count} món`}</span>
              <b>{money(sum)}</b>
            </button>
            <p className={s.hint}>Nhân viên xác nhận rồi bếp mới làm.</p>
          </div>
        )}
      </Sheet>

      <Sheet open={sheet === "orders"} onClose={() => setSheet(null)} title="Món đã gọi">
        {data.requests.slice().reverse().map((r) => (
          <section key={r.id} className={s.round}>
            <header>
              <h3>Lần {r.round}</h3>
              <span className={s[r.status]}>{REQ[r.status]}</span>
            </header>
            <ul>
              {r.status === "CONFIRMED"
                ? data.items.filter((i) => i.round === r.round).map((i) => (
                    <li key={i.id}>
                      <span>{i.qty} × {i.name}{i.note && <small>{i.note}</small>}</span>
                      <span className={s[i.status]}>{ITEM[i.status]}</span>
                    </li>
                  ))
                : r.labels.map((l, i) => <li key={i}><span>{l}</span></li>)}
            </ul>
            {r.reason && <p className={s.badText}>Lý do: {r.reason}</p>}
            {r.dropped?.length > 0 && <p className={s.badText}>Không nhận: {r.dropped.join(", ")}</p>}
          </section>
        ))}
        <div className={s.sheetFoot}>
          <div className={s.total}><span>Tạm tính</span><b>{money(data.total)}</b></div>
          <p className={s.hint}>Chỉ tính món nhân viên đã xác nhận. Cần thanh toán, báo nhân viên.</p>
        </div>
      </Sheet>
      {toastNode}
    </main>
  );
}
