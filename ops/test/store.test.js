import { test } from "node:test";
import assert from "node:assert/strict";
import { createStore } from "../lib/store.js";

const key = () => Math.random().toString(36).slice(2, 12);
const fresh = () => createStore();

test("luồng chuẩn: mở bàn → khách gửi → xác nhận → bếp xong → mang món", () => {
  const st = fresh();
  st.openTable("w_minh", "B02");
  const { request } = st.submitRequest("B02", { clientKey: key(), lines: [{ menuId: "tp_bo_bachi", qty: 2 }, { menuId: "dr_tiger_nau", qty: 3 }] });
  assert.equal(request.status, "REQUESTED");

  st.confirmRequest("w_minh", request.id);
  assert.equal(st._state.tables.B02.status, "DINING");
  assert.deepEqual(st.stockOf("bo_bachi"), { allocated: 8000, deducted: 0, reserved: 360, waste: 0, available: 7640 });
  assert.equal(st.stockOf("tiger_nau").deducted, 3, "nước đóng chai trừ kho ngay khi xác nhận");

  const bo = st._state.items.find((i) => i.menuId === "tp_bo_bachi");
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
  assert.throws(() => st.submitRequest("B01", { clientKey: key(), lines: [{ menuId: "tp_canh_ga", qty: 1 }] }), { code: "TABLE_NOT_OPEN" });
});

test("chống gửi trùng: cùng mã chỉ tạo một yêu cầu", () => {
  const st = fresh();
  st.openTable("w_minh", "B01");
  const k = key();
  const a = st.submitRequest("B01", { clientKey: k, lines: [{ menuId: "tp_canh_ga", qty: 1 }] });
  const b = st.submitRequest("B01", { clientKey: k, lines: [{ menuId: "tp_canh_ga", qty: 1 }] });
  assert.equal(a.request.id, b.request.id);
  assert.equal(b.duplicate, true);
  assert.equal(st._state.requests.length, 1);
});

test("hai waiter xác nhận phần cuối: chỉ một người được, món tự báo hết", () => {
  const st = fresh();
  st.openTable("w_lan", "L01");
  st.openTable("w_lan", "L02");
  // Lá sách cấp 300g, mỗi đĩa 120g → đủ 2 đĩa.
  const r1 = st.submitRequest("L01", { clientKey: key(), lines: [{ menuId: "tp_la_sach", qty: 2 }] }).request;
  const r2 = st.submitRequest("L02", { clientKey: key(), lines: [{ menuId: "tp_la_sach", qty: 1 }] }).request;
  st.confirmRequest("w_lan", r1.id);
  assert.throws(() => st.confirmRequest("m_ca", r2.id), { code: "SOLD_OUT" });
  assert.equal(r2.status, "REQUESTED", "yêu cầu bị chặn vẫn chờ waiter bỏ món");
  assert.equal(st.guestView("L03").menu.find((m) => m.id === "tp_la_sach").out, true);
  assert.throws(() => st.submitRequest("L02", { clientKey: key(), lines: [{ menuId: "tp_la_sach", qty: 1 }] }), { code: "SOLD_OUT" });
});

test("waiter bỏ bớt món đã hết rồi xác nhận phần còn lại", () => {
  const st = fresh();
  st.openTable("w_lan", "L01");
  st.setSoldOut("k_bep", "tp_heo_baroi", true);
  // Khách gửi trước khi trạm báo hết → gửi được; xác nhận sẽ bị chặn.
  st.setSoldOut("k_bep", "tp_heo_baroi", false);
  const r = st.submitRequest("L01", { clientKey: key(), lines: [{ menuId: "tp_bo_bachi", qty: 1 }, { menuId: "tp_heo_baroi", qty: 1 }] }).request;
  st.setSoldOut("k_bep", "tp_heo_baroi", true);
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
  const r = st.submitRequest("B01", { clientKey: key(), lines: [{ menuId: "tp_canh_ga", qty: 1 }, { menuId: "dr_tra_sua", qty: 1 }] }).request;
  st.confirmRequest("w_minh", r.id);
  const ga = st._state.items.find((i) => i.menuId === "tp_canh_ga");
  assert.throws(() => st.markReady("w_minh", ga.id), { code: "FORBIDDEN" }, "waiter không bấm Xong thay bếp");
  assert.deepEqual(st.staffView("k_bep").items.map((i) => i.menuId), ["tp_canh_ga", "dr_tra_sua"]);
});

test("lẩu: bàn nướng không gọi được lẩu; đồ nhúng chờ nồi tới khi nồi xong", () => {
  const st = fresh();
  st.openTable("w_minh", "B01");
  assert.throws(() => st.submitRequest("B01", { clientKey: key(), lines: [{ menuId: "pot", qty: 1, options: { pot: "broth", left: "spicy", right: "clear", spice: 1 } }] }), { code: "INVALID" });

  st.openTable("w_lan", "L01");
  const pot = { menuId: "pot", qty: 1, options: { pot: "broth", left: "spicy", right: "clear", spice: 3 } };
  const r = st.submitRequest("L01", { clientKey: key(), lines: [pot, { menuId: "tp_bo_bachi", qty: 2 }] }).request;
  st.confirmRequest("w_lan", r.id);
  assert.equal(st.stockOf("cot_cay").reserved, 1500);
  assert.equal(st.stockOf("cot_thanh").reserved, 1500);

  const view = () => st.staffView("k_bep").items;
  const potItem = view().find((i) => i.menuId === "pot");
  assert.equal(potItem.note, "Cay cấp 3/5");
  assert.equal(potItem.price, 100000);
  assert.equal(view().find((i) => i.menuId === "tp_bo_bachi").held, true);
  st.markReady("k_bep", potItem.id);
  assert.equal(view().find((i) => i.menuId === "tp_bo_bachi").held, false);
});

test("hủy món: chưa làm trả giữ chỗ, đã làm ghi hao hụt, sau Xong luôn là hao hụt", () => {
  const st = fresh();
  st.openTable("w_minh", "B01");
  const r = st.submitRequest("B01", { clientKey: key(), lines: [{ menuId: "tp_canh_ga", qty: 1 }, { menuId: "tp_muc", qty: 1 }, { menuId: "tp_tom", qty: 1 }] }).request;
  st.confirmRequest("w_minh", r.id);
  const [ga, muc, tom] = st._state.items;

  assert.throws(() => st.cancelItem("w_minh", ga.id, ""), { code: "INVALID" });
  st.cancelItem("w_minh", ga.id, "Khách đổi ý");
  assert.throws(() => st.markReady("k_bep", ga.id), { code: "STATE" });
  st.resolveCancel("k_bep", ga.id, false);
  assert.deepEqual(st.stockOf("canh_ga"), { allocated: 5000, deducted: 0, reserved: 0, waste: 0, available: 5000 });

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
  const r = st.submitRequest("B03", { clientKey: key(), lines: [{ menuId: "tp_canh_ga", qty: 2 }] }).request;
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

test("menu theo loại bàn: set nướng chỉ bàn nướng, nồi chỉ bàn lẩu, topping/món ăn/nước mọi bàn", () => {
  const st = fresh();
  const ids = (t) => st.guestView(t).menu.map((m) => m.id);
  for (const id of ["tp_kimchi", "tp_nam_dg", "dish_boluclac", "dr_tiger_nau"]) {
    assert.ok(ids("B01").includes(id) && ids("L01").includes(id), id);
  }
  assert.ok(ids("B01").includes("set_nuong2") && !ids("L01").includes("set_nuong2"));
  assert.ok(!ids("B01").includes("pot") && ids("L01").includes("pot"));
  st.openTable("w_lan", "B05");
  const r = st.submitRequest("B05", { clientKey: key(), lines: [{ menuId: "set_nuong2", qty: 1 }] }).request;
  st.confirmRequest("w_lan", r.id);
  assert.equal(st.stockOf("tom").reserved, 0, "set nướng trên menu chưa có định lượng");
  assert.ok(!ids("L01").includes("set_doan4_b"), "set đoàn chỉ ở bàn nướng");
  const g = st.submitRequest("B05", { clientKey: key(), lines: [{ menuId: "set_doan4_b", qty: 1 }] }).request;
  st.confirmRequest("w_lan", g.id);
  assert.equal(st.stockOf("tom").reserved, 200, "set đoàn trừ kho theo file Excel");
  assert.equal(st.stockOf("so").reserved, 1);
});

test("set lẩu 2 người: là một nồi, giữ cả nước lẩu và món kèm, giá 550k", () => {
  const st = fresh();
  st.openTable("w_lan", "L03");
  const set = { menuId: "pot", qty: 1, options: { pot: "set2", left: "spicy", right: "clear", spice: 2 } };
  const r = st.submitRequest("L03", { clientKey: key(), lines: [set, { menuId: "tp_tom", qty: 1 }] }).request;
  st.confirmRequest("w_lan", r.id);
  const view = st.staffView("k_bep").items;
  const pot = view.find((i) => i.menuId === "pot");
  assert.equal(pot.price, 550000);
  assert.equal(pot.name, "Set lẩu 2 người: Cay Tứ Xuyên + Nước thanh");
  assert.equal(st.stockOf("bo_bachi").reserved, 180);
  assert.equal(st.stockOf("cot_cay").reserved, 1500);
  assert.equal(view.find((i) => i.menuId === "tp_tom").held, true, "topping chờ nồi");
});
