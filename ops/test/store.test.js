import { test } from "node:test";
import assert from "node:assert/strict";
import { createStore } from "../lib/store.js";

const key = () => Math.random().toString(36).slice(2, 12);
const fresh = () => createStore();

test("luồng chuẩn: mở bàn → khách gửi → xác nhận → bếp xong → mang món", () => {
  const st = fresh();
  st.openTable("w_minh", "B02");
  const { request } = st.submitRequest("B02", { clientKey: key(), lines: [{ menuId: "bbq_bachi_bo", qty: 2 }, { menuId: "dr_tiger_nau", qty: 3 }] });
  assert.equal(request.status, "REQUESTED");

  st.confirmRequest("w_minh", request.id);
  assert.equal(st._state.tables.B02.status, "DINING");
  assert.deepEqual(st.stockOf("bo_bachi"), { allocated: 8000, deducted: 0, reserved: 360, waste: 0, available: 7640 });
  assert.equal(st.stockOf("tiger_nau").deducted, 3, "nước đóng chai trừ kho ngay khi xác nhận");

  const bo = st._state.items.find((i) => i.menuId === "bbq_bachi_bo");
  const bia = st._state.items.find((i) => i.menuId === "dr_tiger_nau");
  assert.equal(bia.status, "READY", "nước đóng chai không qua trạm");
  assert.equal(st._state.printJobs.at(-1).type, "ORDER");

  st.markReady("k_bep", bo.id);
  assert.deepEqual(st.stockOf("bo_bachi"), { allocated: 8000, deducted: 360, reserved: 0, waste: 0, available: 7640 });
  assert.equal(st._state.printJobs.at(-1).type, "READY");

  st.markServed("w_minh", [bo.id, bia.id]);
  assert.equal(bo.status, "SERVED");
});

test("bàn chưa mở thì khách không gửi được", () => {
  const st = fresh();
  assert.throws(() => st.submitRequest("B01", { clientKey: key(), lines: [{ menuId: "bbq_canh_ga", qty: 1 }] }), { code: "TABLE_NOT_OPEN" });
});

test("chống gửi trùng: cùng mã chỉ tạo một yêu cầu", () => {
  const st = fresh();
  st.openTable("w_minh", "B01");
  const k = key();
  const a = st.submitRequest("B01", { clientKey: k, lines: [{ menuId: "bbq_canh_ga", qty: 1 }] });
  const b = st.submitRequest("B01", { clientKey: k, lines: [{ menuId: "bbq_canh_ga", qty: 1 }] });
  assert.equal(a.request.id, b.request.id);
  assert.equal(b.duplicate, true);
  assert.equal(st._state.requests.length, 1);
});

test("hai waiter xác nhận phần cuối: chỉ một người được, món tự báo hết", () => {
  const st = fresh();
  st.openTable("w_lan", "L01");
  st.openTable("w_lan", "L02");
  // Lá sách cấp 300g, mỗi đĩa 130g → đủ 2 đĩa.
  const r1 = st.submitRequest("L01", { clientKey: key(), lines: [{ menuId: "lau_lasach", qty: 2 }] }).request;
  const r2 = st.submitRequest("L02", { clientKey: key(), lines: [{ menuId: "lau_lasach", qty: 1 }] }).request;
  st.confirmRequest("w_lan", r1.id);
  assert.throws(() => st.confirmRequest("m_ca", r2.id), { code: "SOLD_OUT" });
  assert.equal(r2.status, "REQUESTED", "yêu cầu bị chặn vẫn chờ waiter bỏ món");
  assert.equal(st.guestView("L03").menu.find((m) => m.id === "lau_lasach").out, true);
  assert.throws(() => st.submitRequest("L02", { clientKey: key(), lines: [{ menuId: "lau_lasach", qty: 1 }] }), { code: "SOLD_OUT" });
});

test("waiter bỏ bớt món đã hết rồi xác nhận phần còn lại", () => {
  const st = fresh();
  st.openTable("w_lan", "L01");
  st.setSoldOut("k_bep", "lau_baroi", true);
  // Khách gửi trước khi trạm báo hết → gửi được; xác nhận sẽ bị chặn.
  st.setSoldOut("k_bep", "lau_baroi", false);
  const r = st.submitRequest("L01", { clientKey: key(), lines: [{ menuId: "lau_bachi_bo", qty: 1 }, { menuId: "lau_baroi", qty: 1 }] }).request;
  st.setSoldOut("k_bep", "lau_baroi", true);
  assert.throws(() => st.confirmRequest("w_lan", r.id), { code: "SOLD_OUT" });
  st.confirmRequest("w_lan", r.id, { drop: [1] });
  assert.equal(r.status, "CONFIRMED");
  assert.deepEqual(r.dropped, ["Ba rọi heo"]);
  assert.equal(st._state.items.length, 1);
});

test("waiter phục vụ cả hai khu; một Bếp làm cả món ăn và nước pha chế", () => {
  const st = fresh();
  st.openTable("w_minh", "L01");
  st.openTable("w_lan", "B02");
  assert.equal(st.staffView("w_lan").tables.length, 40);
  st.openTable("w_minh", "B01");
  const r = st.submitRequest("B01", { clientKey: key(), lines: [{ menuId: "bbq_canh_ga", qty: 1 }, { menuId: "dr_tra_sua", qty: 1 }] }).request;
  st.confirmRequest("w_minh", r.id);
  const ga = st._state.items.find((i) => i.menuId === "bbq_canh_ga");
  assert.throws(() => st.markReady("w_minh", ga.id), { code: "FORBIDDEN" }, "waiter không bấm Xong thay bếp");
  assert.deepEqual(st.staffView("k_bep").items.map((i) => i.menuId), ["bbq_canh_ga", "dr_tra_sua"]);
});

test("lẩu: bàn nướng không gọi được lẩu; đồ nhúng chờ nồi tới khi nồi xong", () => {
  const st = fresh();
  st.openTable("w_minh", "B01");
  assert.throws(() => st.submitRequest("B01", { clientKey: key(), lines: [{ menuId: "lau_bachi_bo", qty: 1 }] }), { code: "INVALID" });

  st.openTable("w_lan", "L01");
  const pot = { menuId: "pot", qty: 1, options: { pot: "twin", left: "spicy", right: "mushroom", spice: 3 } };
  const r = st.submitRequest("L01", { clientKey: key(), lines: [pot, { menuId: "lau_bachi_bo", qty: 2 }] }).request;
  st.confirmRequest("w_lan", r.id);
  assert.equal(st.stockOf("cot_cay").reserved, 1500);
  assert.equal(st.stockOf("cot_nam").reserved, 1500);

  const view = () => st.staffView("k_bep").items;
  const potItem = view().find((i) => i.menuId === "pot");
  assert.equal(potItem.note, "Cay cấp 3/5");
  assert.equal(potItem.price, 129000);
  assert.equal(view().find((i) => i.menuId === "lau_bachi_bo").held, true);
  st.markReady("k_bep", potItem.id);
  assert.equal(view().find((i) => i.menuId === "lau_bachi_bo").held, false);
});

test("hủy món: chưa làm trả giữ chỗ, đã làm ghi hao hụt, sau Xong luôn là hao hụt", () => {
  const st = fresh();
  st.openTable("w_minh", "B01");
  const r = st.submitRequest("B01", { clientKey: key(), lines: [{ menuId: "bbq_canh_ga", qty: 1 }, { menuId: "bbq_muc", qty: 1 }, { menuId: "bbq_tom", qty: 1 }] }).request;
  st.confirmRequest("w_minh", r.id);
  const [ga, muc, tom] = st._state.items;

  assert.throws(() => st.cancelItem("w_minh", ga.id, ""), { code: "INVALID" });
  st.cancelItem("w_minh", ga.id, "Khách đổi ý");
  assert.throws(() => st.markReady("k_bep", ga.id), { code: "STATE" });
  st.resolveCancel("k_bep", ga.id, false);
  assert.deepEqual(st.stockOf("canh_ga"), { allocated: 4000, deducted: 0, reserved: 0, waste: 0, available: 4000 });

  st.cancelItem("w_minh", muc.id, "Ra nhầm");
  st.resolveCancel("k_bep", muc.id, true);
  assert.deepEqual(st.stockOf("muc"), { allocated: 3000, deducted: 0, reserved: 0, waste: 180, available: 2820 });

  st.markReady("k_bep", tom.id);
  st.cancelItem("w_minh", tom.id, "Khách chê");
  assert.deepEqual(st.stockOf("tom"), { allocated: 5000, deducted: 0, reserved: 0, waste: 180, available: 4820 });
});

test("thanh toán: chặn khi còn món chưa mang, chỉ nhận tiền mặt/chuyển khoản, xong thì QR vô hiệu", () => {
  const st = fresh();
  st.openTable("w_minh", "B03");
  const r = st.submitRequest("B03", { clientKey: key(), lines: [{ menuId: "bbq_canh_ga", qty: 2 }] }).request;
  st.confirmRequest("w_minh", r.id);
  st.requestPayment("w_minh", "B03");
  assert.throws(() => st.pay("w_minh", "B03", { method: "cash" }), { code: "STATE" });
  const ga = st._state.items[0];
  st.markReady("k_bep", ga.id);
  st.markServed("w_minh", ga.id);
  assert.throws(() => st.pay("w_minh", "B03", { method: "room" }), { code: "INVALID" }, "không ghi phòng");
  assert.throws(() => st.pay("w_minh", "B03", { method: "card" }), { code: "INVALID" }, "không nhận thẻ");
  const bill = st.pay("w_minh", "B03", { method: "transfer" });
  assert.equal(bill.total, 120000);
  assert.equal(bill.status, "PAID");
  assert.equal(st.guestView("B03").open, false);
  st.markCleaned("w_minh", "B03");
  assert.equal(st._state.tables.B03.status, "AVAILABLE");
});

test("menu theo loại bàn: kim chi và đồ uống gọi được ở mọi bàn", () => {
  const st = fresh();
  const ids = (t) => st.guestView(t).menu.map((m) => m.id);
  assert.ok(ids("B01").includes("side_kimchi") && ids("L01").includes("side_kimchi"));
  assert.ok(ids("B01").includes("dr_tiger_nau") && ids("L01").includes("dr_tiger_nau"));
  assert.ok(!ids("B01").includes("lau_nam_dg") && ids("L01").includes("lau_nam_dg"));
  assert.ok(ids("B01").includes("bbq_muc") && !ids("L01").includes("bbq_muc"));
  st.openTable("w_lan", "L05");
  const r = st.submitRequest("L05", { clientKey: key(), lines: [{ menuId: "side_kimchi", qty: 1 }] }).request;
  st.confirmRequest("w_lan", r.id);
  assert.equal(st.stockOf("kimchi").reserved, 1);
});
