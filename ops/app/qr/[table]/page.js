"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useLive, money } from "@/lib/client";
import { useToast } from "../../useToast";

const newKey = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID?.()) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

const ITEM = { CONFIRMED: "Đang làm", READY: "Đang mang ra", SERVED: "Đã lên bàn", CANCELLED: "Đã hủy" };
const REQ = { REQUESTED: "Chờ nhân viên xác nhận", CONFIRMED: "Đã xác nhận", REJECTED: "Không nhận" };

export default function QrMenu({ params }) {
  const table = params.table.toUpperCase();
  const { data, error, online } = useLive(`/api/qr/${table}`);
  const [toast, toastNode] = useToast();
  const [tab, setTab] = useState(null);
  const [cart, setCart] = useState([]); // {key, menuId, qty, options, label, price}
  const [pot, setPot] = useState({ pot: "broth", left: "spicy", right: "clear", spice: 2 });
  const [sending, setSending] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const keyRef = useRef(newKey());

  // Giỏ đổi thì đổi mã gửi; bấm gửi lại cùng giỏ (mạng chập chờn) thì dùng mã cũ → server bỏ qua bản trùng.
  useEffect(() => {
    keyRef.current = newKey();
  }, [cart]);

  const groups = useMemo(() => {
    if (!data) return [];
    const has = (o) => data.menu.some((m) => m.outlet === o);
    return [
      has("lau") && { id: "lau", label: "Lẩu Tứ Xuyên" },
      has("bbq") && { id: "bbq", label: "Set nướng" },
      has("lunch") && { id: "lunch", label: "Cơm trưa" },
      has("topping") && { id: "topping", label: "Topping" },
      has("dish") && { id: "dish", label: "Món ăn" },
      { id: "drink", label: "Đồ uống" },
    ].filter(Boolean);
  }, [data]);
  const cur = tab || groups[0]?.id;

  if (error && !data) return <main className="qr"><header><h1>Bàn {table}</h1></header><div className="empty">{error.message}</div></main>;
  if (!data) return <main className="qr"><header><h1>Bàn {table}</h1></header><p className="muted">Đang tải menu…</p></main>;

  const qtyOf = (menuId) => cart.filter((c) => c.menuId === menuId).reduce((a, c) => a + c.qty, 0);
  const change = (m, d) =>
    setCart((c) => {
      const i = c.findIndex((x) => x.key === m.id);
      if (i < 0) return d > 0 ? [...c, { key: m.id, menuId: m.id, qty: 1, options: {}, label: m.name, price: m.price }] : c;
      const next = c.slice();
      next[i] = { ...next[i], qty: Math.min(20, next[i].qty + d) };
      return next.filter((x) => x.qty > 0);
    });

  const broth = (id) => data.broths.find((b) => b.id === id);
  const twin = data.pots[pot.pot]?.sides === 2;
  const spicy = broth(pot.left)?.spicy || (twin && broth(pot.right)?.spicy);
  const potOut = broth(pot.left).out || (twin && broth(pot.right).out);
  const addPot = () => {
    const o = { ...pot, right: twin ? pot.right : null, spice: spicy ? pot.spice : 0 };
    const name = data.pots[o.pot].name;
    const label = twin ? `${name}: ${broth(o.left).name} + ${broth(o.right).name}` : `${name}: ${broth(o.left).name}`;
    const key = "pot:" + JSON.stringify(o);
    setCart((c) => {
      const i = c.findIndex((x) => x.key === key);
      if (i >= 0) return c.map((x, j) => (j === i ? { ...x, qty: x.qty + 1 } : x));
      return [...c, { key, menuId: "pot", qty: 1, options: o, label: label + (o.spice ? ` · cay ${o.spice}/5` : ""), price: data.pots[o.pot].price }];
    });
    toast("Đã thêm nồi vào giỏ");
  };

  const count = cart.reduce((a, c) => a + c.qty, 0);
  const sum = cart.reduce((a, c) => a + c.qty * c.price, 0);

  const send = async () => {
    setSending(true);
    try {
      const r = await fetch(`/api/qr/${table}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ clientKey: keyRef.current, lines: cart.map(({ menuId, qty, options }) => ({ menuId, qty, options })) }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || "Gửi không được, thử lại.");
      setCart([]);
      setShowCart(false);
      toast("Đã gửi. Nhân viên sẽ xác nhận trong ít phút.");
    } catch (e) {
      toast(e.message === "Failed to fetch" ? "Mất mạng – chưa gửi được. Bấm gửi lại khi có mạng." : e.message, true);
    } finally {
      setSending(false);
    }
  };

  const menu = data.menu.filter((m) => m.outlet === cur && m.kind !== "pot");

  return (
    <main className="qr">
      <header>
        <div>
          <h1>Bàn {data.table.id}</h1>
          <div className="muted small">{data.table.zone}</div>
        </div>
        {!online ? <span className="pill down">Mất kết nối</span> : data.open ? <span className="pill live">Đang phục vụ</span> : <span className="pill">Chỉ xem menu</span>}
      </header>

      {!data.open && <div className="empty" style={{ marginBottom: 14 }}>Bàn chưa mở. Bạn vẫn xem được menu; gọi nhân viên để mở bàn và gọi món.</div>}

      <div className="qtabs" role="tablist">
        {groups.map((g) => (
          <button key={g.id} role="tab" aria-selected={cur === g.id} className={cur === g.id ? "on" : ""} onClick={() => setTab(g.id)}>
            {g.label}
          </button>
        ))}
      </div>

      {cur === "lau" && (
        <section className="builder" aria-label="Chọn nồi lẩu">
          <div className="lbl">Bước 1 · Chọn</div>
          <div className="opts">
            {Object.entries(data.pots).map(([k, p]) => (
              <button key={k} className={pot.pot === k ? "on" : ""} onClick={() => setPot((s) => ({ ...s, pot: k }))}>
                {p.name}{p.guests ? ` (${p.guests})` : ""} · {money(p.price)}
              </button>
            ))}
          </div>
          {data.pots[pot.pot]?.includes && <div className="muted small">Gồm nồi lẩu 2 ngăn, {data.pots[pot.pot].includes}</div>}
          {(twin ? ["left", "right"] : ["left"]).map((side) => (
            <div key={side} style={{ display: "grid", gap: 8 }}>
              <div className="lbl">Bước 2 · Nước lẩu{twin ? (side === "left" ? " ngăn trái" : " ngăn phải") : ""}</div>
              <div className="opts">
                {data.broths.map((b) => (
                  <button key={b.id} disabled={b.out} className={pot[side] === b.id ? "on" : ""} onClick={() => setPot((s) => ({ ...s, [side]: b.id }))}>
                    <i style={{ background: b.color }} />
                    {b.name}
                    {b.out ? " · hết" : ""}
                  </button>
                ))}
              </div>
            </div>
          ))}
          {spicy && (
            <>
              <div className="lbl">Bước 3 · Cấp cay</div>
              <div className="spice">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} className={pot.spice >= n ? "on" : ""} onClick={() => setPot((s) => ({ ...s, spice: n }))} aria-label={`Cay cấp ${n}`}>
                    {n}
                  </button>
                ))}
              </div>
            </>
          )}
          <button className="btn block" disabled={!data.open || potOut} onClick={addPot}>
            Thêm {data.pots[pot.pot].name.toLowerCase()} vào giỏ
          </button>
        </section>
      )}

      <div className="mitems">
        {menu.map((m) => (
          <div key={m.id} className={"mi" + (m.out ? " out" : "")}>
            <div>
              <div className="n">{m.name}</div>
              <div className="p">{m.out ? "Hết món" : `${money(m.price)} · ${m.unit}`}</div>
              {m.desc && <div className="muted small">{m.desc}</div>}
            </div>
            {data.open && !m.out && (
              <div className="qty">
                {qtyOf(m.id) > 0 && (
                  <>
                    <button onClick={() => change(m, -1)} aria-label={`Bớt ${m.name}`}>−</button>
                    <b className="num">{qtyOf(m.id)}</b>
                  </>
                )}
                <button onClick={() => change(m, 1)} aria-label={`Thêm ${m.name}`}>+</button>
              </div>
            )}
          </div>
        ))}
      </div>

      {(data.requests.length > 0 || data.items.length > 0) && (
        <section className="mine">
          <h2 className="sec">Món của bàn · tạm tính {money(data.total)}</h2>
          {data.requests.slice().reverse().map((r) => {
            const its = data.items.filter((i) => i.round === r.round);
            return (
              <div key={r.id} className="rq">
                <div className="hd">
                  <span>Đợt {r.round}</span>
                  <span className={"st-" + r.status}>{REQ[r.status]}</span>
                </div>
                {r.status === "CONFIRMED" ? (
                  its.map((i) => (
                    <div key={i.id} className="row" style={{ justifyContent: "space-between" }}>
                      <span>×{i.qty} {i.name}</span>
                      <span className="muted small">{ITEM[i.status]}</span>
                    </div>
                  ))
                ) : (
                  r.labels.map((l, i) => <div key={i} className="muted">{l}</div>)
                )}
                {r.reason && <div className="err">Lý do: {r.reason}</div>}
                {r.dropped?.length > 0 && <div className="err">Không nhận: {r.dropped.join(", ")}</div>}
              </div>
            );
          })}
        </section>
      )}

      {count > 0 && (
        <div className="cartbar">
          <div className="in">
            {showCart && (
              <div className="cartlist">
                {cart.map((c) => (
                  <div key={c.key}>
                    <span>×{c.qty} {c.label}</span>
                    <button className="muted" onClick={() => setCart((x) => x.filter((y) => y.key !== c.key))}>Bỏ</button>
                  </div>
                ))}
              </div>
            )}
            <div className="row">
              <button className="btn ghost" onClick={() => setShowCart((v) => !v)}>{showCart ? "Ẩn giỏ" : `Giỏ (${count})`}</button>
              <button className="send grow" disabled={sending || !online} onClick={send}>
                <span>{sending ? "Đang gửi…" : `Gửi ${count} món`}</span>
                <span className="num">{money(sum)}</span>
              </button>
            </div>
          </div>
        </div>
      )}
      {toastNode}
    </main>
  );
}
