// Lõi nghiệp vụ Web Vận hành: trạng thái bàn / yêu cầu / món, giữ chỗ và trừ kho.
//
// Bản demo giữ dữ liệu trong bộ nhớ của một tiến trình Node. Mỗi thao tác chạy
// đồng bộ từ đầu đến cuối nên không có hai thao tác nào chen nhau — tương đương
// "một giao dịch có khóa dòng" của mục 8b tài liệu V2. Khi chuyển sang
// PostgreSQL/Supabase, mỗi hàm public ở đây trở thành một giao dịch DB.

import { seed as defaultSeed, BROTHS, POTS, STATIONS } from "./seed.js";

export class OpsError extends Error {
  constructor(code, message, detail) {
    super(message);
    this.name = "OpsError";
    this.code = code;
    this.detail = detail;
  }
}
const fail = (code, msg, detail) => {
  throw new OpsError(code, msg, detail);
};

export function createStore({ data = defaultSeed(), clock = () => Date.now() } = {}) {
  const s = {
    config: data.config,
    zones: data.zones,
    tables: Object.fromEntries(data.tables.map((t) => [t.id, { ...t, status: "AVAILABLE", sessionId: null }])),
    staff: Object.fromEntries(data.staff.map((p) => [p.id, p])),
    ingredients: Object.fromEntries(data.ingredients.map((i) => [i.id, i])),
    menu: Object.fromEntries(data.menu.map((m) => [m.id, m])),
    stock: Object.fromEntries(
      data.ingredients.map((i) => [i.id, { allocated: i.allocation, deducted: 0, reserved: 0, waste: 0 }]),
    ),
    soldOut: new Set(), // món bị trạm bấm "Hết" thủ công
    sessions: {},
    requests: [],
    items: [],
    printJobs: [],
    bills: [],
    audit: [],
    clientKeys: new Map(),
    seq: 1,
    version: 1,
    day: null, // ngày làm việc (YYYY-MM-DD, giờ Việt Nam) của số liệu kho
    listeners: new Set(),
  };

  const newId = (p) => `${p}${s.seq++}`;
  const now = () => clock();
  const zoneOf = (tableId) => s.zones.find((z) => z.id === s.tables[tableId].zone);

  function bump() {
    s.version++;
    for (const fn of s.listeners) {
      try {
        fn(s.version);
      } catch {}
    }
  }
  function log(actor, action, detail) {
    s.audit.push({ at: now(), actor: actor?.id ?? actor, action, detail });
  }
  function print(type, payload) {
    s.printJobs.push({ id: newId("P"), type, payload, status: "QUEUED", createdAt: now() });
  }

  // ---------- quyền ----------
  function getStaff(staffId) {
    const p = s.staff[staffId];
    if (!p) fail("AUTH", "Chưa đăng nhập.");
    return p;
  }
  function getTable(tableId) {
    const t = s.tables[tableId];
    if (!t) fail("NOT_FOUND", `Không có bàn ${tableId}.`);
    return t;
  }
  const canZone = (p, zoneId) => p.role === "manager" || (p.role === "waiter" && p.zones.includes(zoneId));
  const canStation = (p, st) => p.role === "manager" || (p.role === "kitchen" && p.stations.includes(st));
  function needZone(p, table) {
    if (!canZone(p, table.zone)) fail("FORBIDDEN", `Bàn ${table.id} không thuộc khu của bạn.`);
  }
  function needStation(p, st) {
    if (!canStation(p, st)) fail("FORBIDDEN", `Bạn không phụ trách ${STATIONS[st]}.`);
  }

  // ---------- định lượng & tồn ----------
  function recipeFor(m, options) {
    if (m.kind !== "pot") return m.recipe;
    const pot = POTS[options.pot];
    const sides = pot.sides === 2 ? [options.left, options.right] : [options.left];
    return [...sides.map((b) => [BROTHS.find((x) => x.id === b).ing, pot.perSideMl]), ...(pot.recipe || [])];
  }
  function needsOf(lines) {
    const need = new Map();
    for (const l of lines) {
      for (const [ing, q] of recipeFor(s.menu[l.menuId], l.options)) {
        need.set(ing, (need.get(ing) || 0) + q * l.qty);
      }
    }
    return need;
  }
  // Còn bán được = Cấp phát − Đã trừ − Đang giữ chỗ − Hao hụt
  const available = (ing) => {
    const k = s.stock[ing];
    return k.allocated - k.deducted - k.reserved - k.waste;
  };
  function shortages(lines) {
    const need = needsOf(lines);
    const shortIng = [...need].filter(([ing, q]) => available(ing) < q).map(([ing]) => ing);
    const bad = lines.filter(
      (l) => s.soldOut.has(l.menuId) || recipeFor(s.menu[l.menuId], l.options).some(([ing]) => shortIng.includes(ing)),
    );
    return bad.map((l) => lineLabel(l));
  }
  const itemOut = (m) =>
    s.soldOut.has(m.id) || (m.kind !== "pot" && m.recipe.some(([ing, q]) => available(ing) < q));
  const brothOut = (b) => available(BROTHS.find((x) => x.id === b).ing) < Math.min(...Object.values(POTS).map((p) => p.perSideMl));

  function linePrice(l) {
    const m = s.menu[l.menuId];
    return m.kind === "pot" ? POTS[l.options.pot].price : m.price;
  }
  function lineLabel(l) {
    const m = s.menu[l.menuId];
    if (m.kind !== "pot") return m.name;
    const name = (b) => BROTHS.find((x) => x.id === b).name;
    const o = l.options;
    const pot = POTS[o.pot];
    return pot.sides === 2 ? `${pot.name}: ${name(o.left)} + ${name(o.right)}` : `${pot.name}: ${name(o.left)}`;
  }
  function lineNote(l) {
    const parts = [];
    const o = l.options || {};
    const spicy = [o.left, POTS[o.pot]?.sides === 2 ? o.right : null].some((b) => BROTHS.find((x) => x.id === b)?.spicy);
    if (spicy && o.spice) parts.push(`Cay cấp ${o.spice}/5`);
    if (l.note) parts.push(l.note);
    return parts.join(" · ");
  }

  // ---------- kiểm tra món khách gửi ----------
  function cleanLines(table, raw) {
    if (!Array.isArray(raw) || raw.length === 0) fail("INVALID", "Chưa chọn món nào.");
    if (raw.length > 30) fail("INVALID", "Một lần gửi tối đa 30 dòng món.");
    const stove = zoneOf(table.id).stove;
    return raw.map((r) => {
      const m = s.menu[r?.menuId];
      if (!m) fail("INVALID", "Có món không tồn tại.");
      if (m.outlet === "lau" && stove !== "induction") fail("INVALID", `${m.name} chỉ phục vụ ở bàn lẩu.`);
      if (m.outlet === "bbq" && stove !== "grill") fail("INVALID", `${m.name} chỉ phục vụ ở bàn nướng.`);
      const qty = Number(r.qty);
      if (!Number.isInteger(qty) || qty < 1 || qty > 20) fail("INVALID", `Số lượng ${m.name} phải từ 1 đến 20.`);
      let options = {};
      if (m.kind === "pot") {
        const o = r.options || {};
        const ok = (b) => BROTHS.some((x) => x.id === b);
        const twin = POTS[o.pot]?.sides === 2;
        if (!POTS[o.pot] || !ok(o.left) || (twin && !ok(o.right)))
          fail("INVALID", "Chọn nồi và nước lẩu trước khi gửi.");
        const spice = Number(o.spice ?? 0);
        if (!Number.isInteger(spice) || spice < 0 || spice > 5) fail("INVALID", "Cấp cay từ 0 đến 5.");
        options = { pot: o.pot, left: o.left, right: twin ? o.right : null, spice };
      }
      const note = typeof r.note === "string" ? r.note.trim().slice(0, 120) : "";
      return { menuId: m.id, qty, options, note };
    });
  }

  // ---------- bàn ----------
  function openTable(staffId, tableId) {
    const p = getStaff(staffId);
    const t = getTable(tableId);
    needZone(p, t);
    if (t.status !== "AVAILABLE") fail("STATE", `Bàn ${t.id} đang ở trạng thái ${t.status}, không mở được.`);
    const sess = startSession(t, p.id);
    bump();
    return sess;
  }
  function startSession(t, by) {
    const sess = { id: newId("S"), tableId: t.id, openedBy: by, openedAt: now(), closedAt: null, round: 0 };
    s.sessions[sess.id] = sess;
    t.status = "SEATED";
    t.sessionId = sess.id;
    log(by, "table.open", { table: t.id, session: sess.id });
    return sess;
  }

  // Trả bàn về trống khi không có món nào phải tính tiền (khách gửi nhầm, bị từ chối, đã hủy hết).
  function releaseTable(staffId, tableId) {
    const p = getStaff(staffId);
    const t = getTable(tableId);
    needZone(p, t);
    if (!["SEATED", "DINING"].includes(t.status)) fail("STATE", "Bàn không ở trạng thái đang phục vụ.");
    if (s.requests.some((r) => r.sessionId === t.sessionId && r.status === "REQUESTED")) fail("STATE", "Còn yêu cầu chờ xác nhận. Xác nhận hoặc từ chối trước.");
    if (s.items.some((i) => i.sessionId === t.sessionId && i.status !== "CANCELLED")) fail("STATE", "Bàn còn món, cần thanh toán.");
    s.sessions[t.sessionId].closedAt = now();
    t.status = "AVAILABLE";
    t.sessionId = null;
    log(p, "table.release", { table: t.id });
    bump();
  }

  // ---------- khách gửi yêu cầu (QR) ----------
  function submitRequest(tableId, { clientKey, lines }) {
    if (typeof clientKey !== "string" || clientKey.length < 8 || clientKey.length > 64)
      fail("INVALID", "Thiếu mã yêu cầu.");
    // Chống gửi trùng: cùng mã thì trả lại yêu cầu cũ, không tạo mới.
    const dupId = s.clientKeys.get(clientKey);
    if (dupId) return { request: s.requests.find((r) => r.id === dupId), duplicate: true };

    const t = getTable(tableId);
    if (t.status === "PAYMENT") fail("TABLE_PAYING", "Bàn đang thanh toán. Vui lòng báo nhân viên nếu muốn gọi thêm.");
    const clean = cleanLines(t, lines);
    const out = shortages(clean);
    if (out.length) fail("SOLD_OUT", `Đã hết: ${out.join(", ")}.`, { items: out });

    // Không cần nhân viên mở bàn: lần gửi đầu tiên tự mở phiên, nhân viên kiểm soát ở bước xác nhận.
    const sess = t.sessionId ? s.sessions[t.sessionId] : startSession(t, "guest");
    sess.round++;
    const req = {
      id: newId("R"),
      sessionId: sess.id,
      tableId: t.id,
      round: sess.round,
      lines: clean,
      status: "REQUESTED",
      createdAt: now(),
      decidedAt: null,
      decidedBy: null,
      reason: null,
      dropped: [],
    };
    s.requests.push(req);
    s.clientKeys.set(clientKey, req.id);
    log("guest", "request.create", { table: t.id, request: req.id });
    bump();
    return { request: req, duplicate: false };
  }

  // ---------- waiter xác nhận / từ chối ----------
  function confirmRequest(staffId, requestId, { drop = [] } = {}) {
    const p = getStaff(staffId);
    const req = s.requests.find((r) => r.id === requestId);
    if (!req) fail("NOT_FOUND", "Không tìm thấy yêu cầu.");
    const t = getTable(req.tableId);
    needZone(p, t);
    if (req.status !== "REQUESTED") fail("STATE", "Yêu cầu này đã được xử lý.");
    if (t.sessionId !== req.sessionId) fail("STATE", "Bàn đã đóng phiên.");

    const keep = req.lines.filter((_, i) => !drop.includes(i));
    if (keep.length === 0) return rejectRequest(staffId, requestId, "Waiter bỏ hết món");

    // Kiểm tra tồn lần nữa rồi giữ chỗ — cả bước nằm trong một thao tác.
    const out = shortages(keep);
    if (out.length) fail("SOLD_OUT", `Không đủ hàng: ${out.join(", ")}. Bỏ các món này rồi xác nhận lại.`, { items: out });

    for (const l of keep) {
      const direct = s.menu[l.menuId].station === "none";
      for (const [ing, q] of recipeFor(s.menu[l.menuId], l.options)) {
        // Nước đóng chai: waiter tự lấy, trừ kho ngay. Món qua trạm: giữ chỗ.
        if (direct) s.stock[ing].deducted += q * l.qty;
        else s.stock[ing].reserved += q * l.qty;
      }
      s.items.push({
        id: newId("I"),
        requestId: req.id,
        sessionId: req.sessionId,
        tableId: req.tableId,
        round: req.round,
        menuId: l.menuId,
        name: lineLabel(l),
        note: lineNote(l),
        options: l.options,
        qty: l.qty,
        price: linePrice(l),
        station: s.menu[l.menuId].station,
        outlet: s.menu[l.menuId].outlet,
        status: direct ? "READY" : "CONFIRMED",
        confirmedAt: now(),
        readyAt: direct ? now() : null,
        servedAt: null,
        cancelRequest: null,
        cancelledAt: null,
        waste: false,
      });
    }
    req.dropped = drop.filter((i) => i < req.lines.length).map((i) => lineLabel(req.lines[i]));
    req.status = "CONFIRMED";
    req.decidedAt = now();
    req.decidedBy = p.id;
    if (t.status === "SEATED") t.status = "DINING";

    print("ORDER", {
      table: t.id,
      round: req.round,
      waiter: p.name,
      lines: keep.map((l) => ({ name: lineLabel(l), qty: l.qty, note: lineNote(l), self: s.menu[l.menuId].station === "none" })),
    });
    log(p, "request.confirm", { request: req.id, drop: req.dropped });
    bump();
    return req;
  }

  function rejectRequest(staffId, requestId, reason) {
    const p = getStaff(staffId);
    const req = s.requests.find((r) => r.id === requestId);
    if (!req) fail("NOT_FOUND", "Không tìm thấy yêu cầu.");
    needZone(p, getTable(req.tableId));
    if (req.status !== "REQUESTED") fail("STATE", "Yêu cầu này đã được xử lý.");
    if (!reason || !String(reason).trim()) fail("INVALID", "Từ chối cần ghi lý do.");
    req.status = "REJECTED";
    req.reason = String(reason).trim().slice(0, 120);
    req.decidedAt = now();
    req.decidedBy = p.id;
    log(p, "request.reject", { request: req.id, reason: req.reason });
    bump();
    return req;
  }

  // ---------- trạm ----------
  function getItem(itemId) {
    const it = s.items.find((i) => i.id === itemId);
    if (!it) fail("NOT_FOUND", "Không tìm thấy món.");
    return it;
  }
  const itemNeeds = (it) => recipeFor(s.menu[it.menuId], it.options).map(([ing, q]) => [ing, q * it.qty]);

  function markReady(staffId, itemId) {
    const p = getStaff(staffId);
    const it = getItem(itemId);
    needStation(p, it.station);
    if (it.status !== "CONFIRMED") fail("STATE", `${it.name} không còn chờ làm.`);
    if (it.cancelRequest) fail("STATE", `${it.name} đang có yêu cầu hủy, xử lý hủy trước.`);
    // Bấm Xong = trừ kho thật theo định lượng.
    for (const [ing, q] of itemNeeds(it)) {
      s.stock[ing].reserved -= q;
      s.stock[ing].deducted += q;
    }
    it.status = "READY";
    it.readyAt = now();
    print("READY", { table: it.tableId, name: it.name, qty: it.qty, station: STATIONS[it.station], bell: true });
    log(p, "item.ready", { item: it.id });
    bump();
    return it;
  }

  function markServed(staffId, itemIds) {
    const p = getStaff(staffId);
    const ids = Array.isArray(itemIds) ? itemIds : [itemIds];
    const list = ids.map(getItem);
    for (const it of list) {
      needZone(p, getTable(it.tableId));
      if (it.status !== "READY") fail("STATE", `${it.name} chưa sẵn sàng để mang.`);
    }
    for (const it of list) {
      it.status = "SERVED";
      it.servedAt = now();
    }
    log(p, "item.served", { items: ids });
    bump();
    return list;
  }

  // Waiter hủy món. Chưa làm xong → chuyển cho trạm quyết định "chưa làm / đã làm".
  // Đã xong → luôn tính hao hụt (nước đóng chai chưa mở thì trả kho).
  function cancelItem(staffId, itemId, reason) {
    const p = getStaff(staffId);
    const it = getItem(itemId);
    needZone(p, getTable(it.tableId));
    if (!reason || !String(reason).trim()) fail("INVALID", "Hủy món cần ghi lý do.");
    reason = String(reason).trim().slice(0, 120);
    if (it.status === "CONFIRMED") {
      if (it.cancelRequest) fail("STATE", "Món này đã có yêu cầu hủy.");
      it.cancelRequest = { by: p.id, reason, at: now() };
    } else if (it.status === "READY" || it.status === "SERVED") {
      const bottled = it.station === "none";
      for (const [ing, q] of itemNeeds(it)) {
        s.stock[ing].deducted -= q;
        if (!bottled) s.stock[ing].waste += q;
      }
      it.waste = !bottled;
      it.status = "CANCELLED";
      it.cancelledAt = now();
      it.cancelRequest = { by: p.id, reason, at: now() };
    } else fail("STATE", "Món này không hủy được nữa.");
    log(p, "item.cancel", { item: it.id, reason });
    bump();
    return it;
  }

  function resolveCancel(staffId, itemId, made) {
    const p = getStaff(staffId);
    const it = getItem(itemId);
    needStation(p, it.station);
    if (it.status !== "CONFIRMED" || !it.cancelRequest) fail("STATE", "Món này không có yêu cầu hủy.");
    for (const [ing, q] of itemNeeds(it)) {
      s.stock[ing].reserved -= q;
      if (made) s.stock[ing].waste += q;
    }
    it.waste = !!made;
    it.status = "CANCELLED";
    it.cancelledAt = now();
    log(p, "item.cancel.resolve", { item: it.id, made: !!made });
    bump();
    return it;
  }

  function setSoldOut(staffId, menuId, on) {
    const p = getStaff(staffId);
    const m = s.menu[menuId];
    if (!m) fail("NOT_FOUND", "Không có món này.");
    needStation(p, m.station === "none" ? "kitchen" : m.station);
    if (on) s.soldOut.add(menuId);
    else s.soldOut.delete(menuId);
    log(p, "menu.soldout", { menuId, on: !!on });
    bump();
  }

  // ---------- thanh toán & dọn bàn (tối giản cho demo) ----------
  function billFor(sessionId) {
    const lines = s.items.filter((i) => i.sessionId === sessionId && i.status !== "CANCELLED");
    return { lines, total: lines.reduce((a, i) => a + i.price * i.qty, 0) };
  }

  function requestPayment(staffId, tableId) {
    const p = getStaff(staffId);
    const t = getTable(tableId);
    needZone(p, t);
    if (!["SEATED", "DINING"].includes(t.status)) fail("STATE", "Bàn chưa ở trạng thái đang ăn.");
    for (const r of s.requests)
      if (r.sessionId === t.sessionId && r.status === "REQUESTED") {
        r.status = "REJECTED";
        r.reason = "Bàn đã chuyển sang thanh toán";
        r.decidedAt = now();
        r.decidedBy = p.id;
      }
    t.status = "PAYMENT";
    log(p, "table.payment", { table: t.id });
    bump();
  }

  // Theo phiếu: chỉ nhận tiền mặt và chuyển khoản, không ghi phòng.
  const METHODS = { cash: "Tiền mặt", transfer: "Chuyển khoản" };
  function pay(staffId, tableId, { method }) {
    const p = getStaff(staffId);
    const t = getTable(tableId);
    needZone(p, t);
    if (t.status !== "PAYMENT") fail("STATE", "Bàn chưa chuyển sang thanh toán.");
    if (!METHODS[method]) fail("INVALID", "Chọn hình thức thanh toán.");
    const pending = s.items.filter((i) => i.sessionId === t.sessionId && ["CONFIRMED", "READY"].includes(i.status));
    if (pending.length) fail("STATE", `Còn ${pending.length} món chưa mang ra. Mang hoặc hủy trước khi thu tiền.`);
    const { total } = billFor(t.sessionId);
    const bill = {
      id: newId("BILL"),
      sessionId: t.sessionId,
      tableId: t.id,
      total,
      method,
      status: "PAID",
      at: now(),
      by: p.id,
    };
    s.bills.push(bill);
    s.sessions[t.sessionId].closedAt = now();
    t.status = "CLEANING";
    t.sessionId = null; // QR của bàn vô hiệu từ đây
    log(p, "bill.pay", { bill: bill.id, method, total });
    bump();
    return bill;
  }

  function markCleaned(staffId, tableId) {
    const p = getStaff(staffId);
    const t = getTable(tableId);
    needZone(p, t);
    if (t.status !== "CLEANING") fail("STATE", "Bàn không ở trạng thái đang dọn.");
    t.status = "AVAILABLE";
    log(p, "table.cleaned", { table: t.id });
    bump();
  }

  // Máy in nhận phiếu trước khi in, để hai máy cùng bật tự in không in trùng.
  // again: nhân viên chủ động bấm in lại.
  function claimPrint(staffId, jobId, again = false) {
    getStaff(staffId);
    const j = s.printJobs.find((x) => x.id === jobId);
    if (!j) fail("NOT_FOUND", "Không tìm thấy phiếu.");
    if (j.status !== "QUEUED" && !again) fail("STATE", "Phiếu này máy khác đã nhận in.");
    j.status = "PRINTING";
    j.claimedAt = now();
    bump();
    return j;
  }
  function markPrinted(staffId, jobId) {
    getStaff(staffId);
    const j = s.printJobs.find((x) => x.id === jobId);
    if (j && j.status !== "PRINTED") {
      j.status = "PRINTED";
      j.printedAt = now();
      bump();
    }
  }

  // ---------- dữ liệu cho từng màn hình ----------
  function heldItem(it) {
    // Đồ nhúng chờ nồi: phiên có nồi chưa xong và chưa có nồi nào xong.
    if (!s.menu[it.menuId].needsPot || it.status !== "CONFIRMED") return false;
    const pots = s.items.filter((i) => i.sessionId === it.sessionId && s.menu[i.menuId].kind === "pot" && i.status !== "CANCELLED");
    return pots.length > 0 && !pots.some((i) => i.status === "READY" || i.status === "SERVED");
  }
  const publicItem = (it) => ({ ...it, held: heldItem(it) });

  function menuView(stove) {
    return Object.values(s.menu)
      .filter((m) => !stove || !["bbq", "lau"].includes(m.outlet) || (m.outlet === "lau") === (stove === "induction"))
      .map((m) => ({
        id: m.id,
        name: m.name,
        outlet: m.outlet,
        station: m.station,
        kind: m.kind || "item",
        price: m.price,
        unit: m.unit,
        desc: m.desc || "",
        group: m.group || "",
        out: itemOut(m),
        manualOut: s.soldOut.has(m.id),
      }));
  }

  function staffView(staffId) {
    const p = getStaff(staffId);
    const tables = Object.values(s.tables)
      .filter((t) => p.role !== "waiter" || canZone(p, t.zone))
      .map((t) => {
        const sess = t.sessionId ? s.sessions[t.sessionId] : null;
        const items = sess ? s.items.filter((i) => i.sessionId === sess.id) : [];
        return {
          ...t,
          stove: zoneOf(t.id).stove,
          session: sess,
          pendingRequests: sess ? s.requests.filter((r) => r.sessionId === sess.id && r.status === "REQUESTED").length : 0,
          readyCount: items.filter((i) => i.status === "READY").length,
          items: items.map(publicItem),
          requests: sess ? s.requests.filter((r) => r.sessionId === sess.id).map((r) => ({ ...r, labels: r.lines.map(lineLabel) })) : [],
          bill: sess ? billFor(sess.id).total : 0,
        };
      });
    const visibleTables = new Set(tables.map((t) => t.id));
    const requests = s.requests
      .filter((r) => r.status === "REQUESTED" && visibleTables.has(r.tableId))
      .map((r) => ({
        ...r,
        lineView: r.lines.map((l) => ({ ...l, label: lineLabel(l), note: lineNote(l), price: linePrice(l) })),
      }));
    const items = s.items
      .filter((i) => ["CONFIRMED", "READY"].includes(i.status))
      .filter((i) => (p.role === "kitchen" ? p.stations.includes(i.station) : p.role === "manager" || visibleTables.has(i.tableId)))
      .map(publicItem);
    return {
      version: s.version,
      now: now(),
      day: s.day,
      me: p,
      config: s.config,
      zones: s.zones,
      stations: STATIONS,
      tables,
      requests,
      items,
      menu: menuView(null),
      // 40 phiếu gần nhất, cộng mọi phiếu trong 15 phút để giờ đông không sót phiếu chờ in.
      printJobs: s.printJobs.filter((j, i, all) => i >= all.length - 40 || j.createdAt > now() - 15 * 60000).reverse(),
      stock:
        p.role === "manager"
          ? Object.entries(s.stock).map(([id, k]) => ({ id, ...s.ingredients[id], ...k, available: available(id) }))
          : undefined,
      bills: p.role === "manager" ? s.bills.slice().reverse() : undefined,
    };
  }

  function guestView(tableId) {
    const t = getTable(tableId);
    const stove = zoneOf(t.id).stove;
    const sess = t.sessionId ? s.sessions[t.sessionId] : null;
    const open = t.status !== "PAYMENT";
    return {
      version: s.version,
      table: { id: t.id, status: t.status, stove, zone: zoneOf(t.id).name },
      open,
      menu: menuView(stove),
      broths: BROTHS.map((b) => ({ ...b, out: brothOut(b.id) })),
      pots: POTS,
      requests: sess
        ? s.requests
            .filter((r) => r.sessionId === sess.id)
            .map((r) => ({ id: r.id, round: r.round, status: r.status, reason: r.reason, dropped: r.dropped, labels: r.lines.map((l) => `${lineLabel(l)} ×${l.qty}`) }))
        : [],
      items: sess
        ? s.items
            .filter((i) => i.sessionId === sess.id)
            .map((i) => ({ id: i.id, name: i.name, qty: i.qty, status: i.status, round: i.round, note: i.note, price: i.price }))
        : [],
      total: sess ? billFor(sess.id).total : 0,
    };
  }

  // ---------- lưu / khôi phục ----------
  // Chỉ lưu phần thay đổi trong ngày; menu, nhân viên, nguyên liệu lấy lại từ seed
  // nên sửa menu rồi deploy vẫn khôi phục được đơn đang mở.
  function snapshot() {
    return {
      v: 1,
      day: s.day,
      seq: s.seq,
      version: s.version,
      tables: Object.fromEntries(Object.values(s.tables).map((t) => [t.id, { status: t.status, sessionId: t.sessionId }])),
      stock: s.stock,
      soldOut: [...s.soldOut],
      sessions: s.sessions,
      requests: s.requests,
      items: s.items,
      printJobs: s.printJobs,
      bills: s.bills,
      audit: s.audit.slice(-2000),
      clientKeys: [...s.clientKeys],
    };
  }
  function restore(snap) {
    if (!snap || snap.v !== 1) return false;
    const known = (i) => s.menu[i.menuId];
    s.day = snap.day ?? null;
    s.seq = snap.seq;
    s.version = snap.version + 1;
    for (const [id, t] of Object.entries(snap.tables || {})) if (s.tables[id]) Object.assign(s.tables[id], t);
    for (const [id, k] of Object.entries(snap.stock || {})) if (s.stock[id]) s.stock[id] = k;
    s.soldOut = new Set((snap.soldOut || []).filter((id) => s.menu[id]));
    s.sessions = snap.sessions || {};
    s.requests = (snap.requests || []).map((r) => ({ ...r, lines: (r.lines || []).filter(known) }));
    s.items = (snap.items || []).filter(known);
    s.printJobs = snap.printJobs || [];
    s.bills = snap.bills || [];
    s.audit = snap.audit || [];
    s.clientKeys = new Map(snap.clientKeys || []);
    return true;
  }

  // Ngày mới: cấp phát kho lại từ đầu, bỏ trạng thái "hết món", dọn đơn của các
  // phiên đã đóng. Bàn đang phục vụ thì giữ nguyên. Hóa đơn giữ 60 ngày.
  function rollDay(day, staffId) {
    if (staffId) {
      const p = getStaff(staffId);
      if (p.role !== "manager") fail("FORBIDDEN", "Chỉ quản lý được bắt đầu ngày mới.");
    }
    const open = new Set(Object.values(s.tables).map((t) => t.sessionId).filter(Boolean));
    if (staffId && open.size) fail("STATE", `Còn ${open.size} bàn đang phục vụ. Thanh toán hết rồi mới bắt đầu ngày mới.`);
    for (const i of Object.values(s.ingredients)) s.stock[i.id] = { allocated: i.allocation, deducted: 0, reserved: 0, waste: 0 };
    s.soldOut = new Set();
    s.items = s.items.filter((i) => open.has(i.sessionId));
    s.requests = s.requests.filter((r) => open.has(r.sessionId));
    s.sessions = Object.fromEntries(Object.entries(s.sessions).filter(([id]) => open.has(id)));
    s.printJobs = [];
    s.clientKeys = new Map();
    const keepFrom = now() - 60 * 24 * 3600 * 1000;
    s.bills = s.bills.filter((b) => b.at >= keepFrom);
    s.audit = s.audit.filter((a) => a.at >= keepFrom);
    for (const t of Object.values(s.tables)) if (t.status === "CLEANING") t.status = "AVAILABLE";
    s.day = day;
    log(staffId || "system", "day.roll", { day });
    bump();
  }

  return {
    // thao tác
    openTable,
    releaseTable,
    submitRequest,
    confirmRequest,
    rejectRequest,
    markReady,
    markServed,
    cancelItem,
    resolveCancel,
    setSoldOut,
    requestPayment,
    pay,
    markCleaned,
    claimPrint,
    markPrinted,
    rollDay,
    snapshot,
    restore,
    day: () => s.day,
    // xem
    staffView,
    guestView,
    staffList: () => Object.values(s.staff),
    tableList: () => Object.values(s.tables).map((t) => ({ id: t.id, zone: t.zone, status: t.status })),
    stockOf: (ing) => ({ ...s.stock[ing], available: available(ing) }),
    version: () => s.version,
    subscribe(fn) {
      s.listeners.add(fn);
      return () => s.listeners.delete(fn);
    },
    _state: s,
  };
}
