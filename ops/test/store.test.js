import { test } from "node:test";
import assert from "node:assert/strict";
import { createStore } from "../lib/store.js";

const key = () => Math.random().toString(36).slice(2, 12);
const fresh = () => createStore();

test("luồng chuẩn: mở bàn → khách gửi → xác nhận → bếp xong → mang món", () => {
  const st = fresh();
  st.openTable("w1", "B02");
  const { request } = st.submitRequest("B02", { clientKey: key(), lines: [{ menuId: "tp_bo_bachi", qty: 2 }, { menuId: "dr_tiger_nau", qty: 3 }] });
  assert.equal(request.status, "REQUESTED");

  st.confirmRequest("w1", request.id);
  assert.equal(st._state.tables.B02.status, "DINING");
  assert.deepEqual(st.stockOf("bo_bachi"), { allocated: 8000, deducted: 0, reserved: 360, waste: 0, available: 7640 });
  assert.equal(st.stockOf("tiger_nau").deducted, 3, "nước đóng chai trừ kho ngay khi xác nhận");

  const bo = st._state.items.find((i) => i.menuId === "tp_bo_bachi");
  const bia = st._state.items.find((i) => i.menuId === "dr_tiger_nau");
  assert.equal(bia.status, "READY", "nước đóng chai không qua trạm");
  assert.equal(st._state.printJobs.at(-1).type, "ORDER");

  st.markReady("k1", bo.id);
  assert.deepEqual(st.stockOf("bo_bachi"), { allocated: 8000, deducted: 360, reserved: 0, waste: 0, available: 7640 });
  assert.equal(st._state.printJobs.at(-1).type, "READY");

  st.markServed("w1", [bo.id, bia.id]);
  assert.equal(bo.status, "SERVED");
});

test("khách gửi được ngay, bàn tự vào phục vụ; gửi sai thì không mở bàn", () => {
  const st = fresh();
  const send = (qty) => st.submitRequest("B01", { clientKey: key(), lines: [{ menuId: "tp_canh_ga", qty }] }).request;
  assert.equal(st.guestView("B01").open, true);
  assert.throws(() => send(0), { code: "INVALID" });
  assert.equal(st._state.tables.B01.status, "AVAILABLE");
  const a = send(1);
  const b = send(2);
  assert.equal(st._state.tables.B01.status, "SEATED");
  assert.equal(a.sessionId, b.sessionId, "lần gửi sau dùng chung phiên");
  assert.equal(st.stockOf("canh_ga").reserved, 0, "chưa xác nhận thì chưa giữ kho");
});

test("in phiếu: chỉ một máy nhận được, in lại phải chủ động", () => {
  const st = fresh();
  const r = st.submitRequest("B01", { clientKey: key(), lines: [{ menuId: "tp_canh_ga", qty: 1 }, { menuId: "dr_tiger_nau", qty: 2 }] }).request;
  st.confirmRequest("w1", r.id);
  const job = st._state.printJobs.at(-1);
  assert.deepEqual(job.payload.lines.map((l) => l.self), [false, true], "nước đóng chai ghi rõ phục vụ lấy");
  st.claimPrint("k1", job.id);
  assert.throws(() => st.claimPrint("w1", job.id), { code: "STATE" });
  st.markPrinted("k1", job.id);
  assert.equal(job.status, "PRINTED");
  assert.throws(() => st.claimPrint("k1", job.id), { code: "STATE" });
  st.claimPrint("k1", job.id, true);
  assert.equal(job.status, "PRINTING");
  assert.throws(() => st.claimPrint(null, job.id), { code: "AUTH" });
});

test("trả bàn về trống: chỉ khi không còn yêu cầu chờ và không có món", () => {
  const st = fresh();
  const send = () => st.submitRequest("B01", { clientKey: key(), lines: [{ menuId: "tp_canh_ga", qty: 1 }] }).request;
  const r = send();
  assert.throws(() => st.releaseTable("w1", "B01"), { code: "STATE" });
  st.rejectRequest("w1", r.id, "Gọi nhầm bàn");
  assert.equal(st.guestView("B01").requests[0].reason, "Gọi nhầm bàn", "khách vẫn thấy lý do");
  st.releaseTable("w1", "B01");
  assert.equal(st._state.tables.B01.status, "AVAILABLE");
  assert.equal(st.guestView("B01").requests.length, 0);
  st.confirmRequest("w1", send().id);
  assert.throws(() => st.releaseTable("w1", "B01"), { code: "STATE" });
});

test("đang thanh toán thì không gửi được; thu tiền xong khách mới gửi được, bill riêng", () => {
  const st = fresh();
  const send = () => st.submitRequest("B01", { clientKey: key(), lines: [{ menuId: "dr_tiger_nau", qty: 1 }] }).request;
  const r = send();
  st.confirmRequest("w1", r.id);
  st.markServed("w1", st._state.items.map((i) => i.id));
  st.requestPayment("w1", "B01");
  assert.equal(st.guestView("B01").open, false);
  assert.throws(send, { code: "TABLE_PAYING" });
  st.pay("w1", "B01", { method: "cash" });
  const r2 = send(); // nhân viên chưa kịp bấm Dọn xong
  assert.notEqual(r2.sessionId, r.sessionId);
  assert.equal(st.guestView("B01").total, 0);
});

test("chống gửi trùng: cùng mã chỉ tạo một yêu cầu", () => {
  const st = fresh();
  st.openTable("w1", "B01");
  const k = key();
  const a = st.submitRequest("B01", { clientKey: k, lines: [{ menuId: "tp_canh_ga", qty: 1 }] });
  const b = st.submitRequest("B01", { clientKey: k, lines: [{ menuId: "tp_canh_ga", qty: 1 }] });
  assert.equal(a.request.id, b.request.id);
  assert.equal(b.duplicate, true);
  assert.equal(st._state.requests.length, 1);
});

test("hai waiter xác nhận phần cuối: chỉ một người được, món tự báo hết", () => {
  const st = fresh();
  st.openTable("w1", "L01");
  st.openTable("w1", "L02");
  // Lá sách cấp 300g, mỗi đĩa 120g → đủ 2 đĩa.
  const r1 = st.submitRequest("L01", { clientKey: key(), lines: [{ menuId: "tp_la_sach", qty: 2 }] }).request;
  const r2 = st.submitRequest("L02", { clientKey: key(), lines: [{ menuId: "tp_la_sach", qty: 1 }] }).request;
  st.confirmRequest("w1", r1.id);
  assert.throws(() => st.confirmRequest("m1", r2.id), { code: "SOLD_OUT" });
  assert.equal(r2.status, "REQUESTED", "yêu cầu bị chặn vẫn chờ waiter bỏ món");
  assert.equal(st.guestView("L03").menu.find((m) => m.id === "tp_la_sach").out, true);
  assert.throws(() => st.submitRequest("L02", { clientKey: key(), lines: [{ menuId: "tp_la_sach", qty: 1 }] }), { code: "SOLD_OUT" });
});

test("waiter bỏ bớt món đã hết rồi xác nhận phần còn lại", () => {
  const st = fresh();
  st.openTable("w1", "L01");
  st.setSoldOut("k1", "tp_heo_baroi", true);
  // Khách gửi trước khi trạm báo hết → gửi được; xác nhận sẽ bị chặn.
  st.setSoldOut("k1", "tp_heo_baroi", false);
  const r = st.submitRequest("L01", { clientKey: key(), lines: [{ menuId: "tp_bo_bachi", qty: 1 }, { menuId: "tp_heo_baroi", qty: 1 }] }).request;
  st.setSoldOut("k1", "tp_heo_baroi", true);
  assert.throws(() => st.confirmRequest("w1", r.id), { code: "SOLD_OUT" });
  st.confirmRequest("w1", r.id, { drop: [1] });
  assert.equal(r.status, "CONFIRMED");
  assert.deepEqual(r.dropped, ["Ba rọi heo"]);
  assert.equal(st._state.items.length, 1);
});

test("waiter phục vụ cả hai khu; một Bếp làm cả món ăn và nước pha chế", () => {
  const st = fresh();
  st.openTable("w1", "L01");
  st.openTable("w1", "B02");
  assert.equal(st.staffView("w1").tables.length, 40);
  st.openTable("w1", "B01");
  const r = st.submitRequest("B01", { clientKey: key(), lines: [{ menuId: "tp_canh_ga", qty: 1 }, { menuId: "dr_tra_sua", qty: 1 }] }).request;
  st.confirmRequest("w1", r.id);
  const ga = st._state.items.find((i) => i.menuId === "tp_canh_ga");
  assert.throws(() => st.markReady("w1", ga.id), { code: "FORBIDDEN" }, "waiter không bấm Xong thay bếp");
  assert.deepEqual(st.staffView("k1").items.map((i) => i.menuId), ["tp_canh_ga", "dr_tra_sua"]);
});

test("lẩu: bàn nướng không gọi được lẩu; đồ nhúng chờ nồi tới khi nồi xong", () => {
  const st = fresh();
  st.openTable("w1", "B01");
  assert.throws(() => st.submitRequest("B01", { clientKey: key(), lines: [{ menuId: "pot", qty: 1, options: { pot: "broth", left: "spicy", right: "clear", spice: 1 } }] }), { code: "INVALID" });

  st.openTable("w1", "L01");
  const pot = { menuId: "pot", qty: 1, options: { pot: "broth", left: "spicy", right: "clear", spice: 3 } };
  const r = st.submitRequest("L01", { clientKey: key(), lines: [pot, { menuId: "tp_bo_bachi", qty: 2 }] }).request;
  st.confirmRequest("w1", r.id);
  assert.equal(st.stockOf("cot_cay").reserved, 1500);
  assert.equal(st.stockOf("cot_thanh").reserved, 1500);

  const view = () => st.staffView("k1").items;
  const potItem = view().find((i) => i.menuId === "pot");
  assert.equal(potItem.note, "Cay cấp 3/5");
  assert.equal(potItem.price, 100000);
  assert.equal(view().find((i) => i.menuId === "tp_bo_bachi").held, true);
  st.markReady("k1", potItem.id);
  assert.equal(view().find((i) => i.menuId === "tp_bo_bachi").held, false);
});

test("hủy món: chưa làm trả giữ chỗ, đã làm ghi hao hụt, sau Xong luôn là hao hụt", () => {
  const st = fresh();
  st.openTable("w1", "B01");
  const r = st.submitRequest("B01", { clientKey: key(), lines: [{ menuId: "tp_canh_ga", qty: 1 }, { menuId: "tp_muc", qty: 1 }, { menuId: "tp_tom", qty: 1 }] }).request;
  st.confirmRequest("w1", r.id);
  const [ga, muc, tom] = st._state.items;

  assert.throws(() => st.cancelItem("w1", ga.id, ""), { code: "INVALID" });
  st.cancelItem("w1", ga.id, "Khách đổi ý");
  assert.throws(() => st.markReady("k1", ga.id), { code: "STATE" });
  st.resolveCancel("k1", ga.id, false);
  assert.deepEqual(st.stockOf("canh_ga"), { allocated: 5000, deducted: 0, reserved: 0, waste: 0, available: 5000 });

  st.cancelItem("w1", muc.id, "Ra nhầm");
  st.resolveCancel("k1", muc.id, true);
  assert.deepEqual(st.stockOf("muc"), { allocated: 3000, deducted: 0, reserved: 0, waste: 180, available: 2820 });

  st.markReady("k1", tom.id);
  st.cancelItem("w1", tom.id, "Khách chê");
  assert.deepEqual(st.stockOf("tom"), { allocated: 5000, deducted: 0, reserved: 0, waste: 180, available: 4820 });
});

test("thanh toán: chặn khi còn món chưa mang, chỉ nhận tiền mặt/chuyển khoản, xong thì QR sạch đơn cũ", () => {
  const st = fresh();
  st.openTable("w1", "B03");
  const r = st.submitRequest("B03", { clientKey: key(), lines: [{ menuId: "tp_canh_ga", qty: 2 }] }).request;
  st.confirmRequest("w1", r.id);
  st.requestPayment("w1", "B03");
  assert.throws(() => st.pay("w1", "B03", { method: "cash" }), { code: "STATE" });
  const ga = st._state.items[0];
  st.markReady("k1", ga.id);
  st.markServed("w1", ga.id);
  assert.throws(() => st.pay("w1", "B03", { method: "room" }), { code: "INVALID" }, "không ghi phòng");
  assert.throws(() => st.pay("w1", "B03", { method: "card" }), { code: "INVALID" }, "không nhận thẻ");
  const bill = st.pay("w1", "B03", { method: "transfer" });
  assert.equal(bill.total, 120000);
  assert.equal(bill.status, "PAID");
  assert.equal(st.guestView("B03").requests.length, 0);
  st.markCleaned("w1", "B03");
  assert.equal(st._state.tables.B03.status, "AVAILABLE");
});

test("menu theo loại bàn: set nướng chỉ bàn nướng, nồi chỉ bàn lẩu, topping/món ăn/nước mọi bàn", () => {
  const st = fresh();
  const ids = (t) => st.guestView(t).menu.map((m) => m.id);
  for (const id of ["tp_kimchi", "tp_nam_dg", "dish_boluclac", "dr_tiger_nau"]) {
    assert.ok(ids("B01").includes(id) && ids("L01").includes(id), id);
  }
  assert.ok(ids("B01").includes("set_nuong02") && !ids("L01").includes("set_nuong02"));
  assert.ok(!ids("B01").includes("pot") && ids("L01").includes("pot"));
  st.openTable("w1", "B05");
  const r = st.submitRequest("B05", { clientKey: key(), lines: [{ menuId: "set_nuong02", qty: 1 }] }).request;
  st.confirmRequest("w1", r.id);
  assert.equal(st.stockOf("tom").reserved, 150, "Nướng 02 trừ kho theo file Excel");
  assert.ok(!ids("L01").includes("set_nuong04"), "set nướng chỉ ở bàn nướng");
  const g = st.submitRequest("B05", { clientKey: key(), lines: [{ menuId: "set_nuong04", qty: 1 }] }).request;
  st.confirmRequest("w1", g.id);
  assert.equal(st.stockOf("tom").reserved, 350);
  assert.equal(st.stockOf("so").reserved, 1);
});

test("set lẩu 2 người: là một nồi, giữ cả nước lẩu và món kèm, giá 550k", () => {
  const st = fresh();
  st.openTable("w1", "L03");
  const set = { menuId: "pot", qty: 1, options: { pot: "lau01", left: "spicy", right: "clear", spice: 2 } };
  const r = st.submitRequest("L03", { clientKey: key(), lines: [set, { menuId: "tp_tom", qty: 1 }] }).request;
  st.confirmRequest("w1", r.id);
  const view = st.staffView("k1").items;
  const pot = view.find((i) => i.menuId === "pot");
  assert.equal(pot.price, 550000);
  assert.equal(pot.name, "Lẩu 01: Cay Tứ Xuyên + Nước thanh");
  assert.equal(st.stockOf("bo_bachi").reserved, 180);
  assert.equal(st.stockOf("cot_cay").reserved, 1500);
  assert.equal(view.find((i) => i.menuId === "tp_tom").held, true, "topping chờ nồi");
});

test("lưu và khôi phục: khởi động lại vẫn còn bàn đang mở và kho đã giữ", () => {
  const st = fresh();
  st.openTable("w1", "B07");
  const r = st.submitRequest("B07", { clientKey: key(), lines: [{ menuId: "tp_bo_bachi", qty: 1 }] }).request;
  st.confirmRequest("w1", r.id);
  const snap = JSON.parse(JSON.stringify(st.snapshot()));

  const again = fresh();
  assert.equal(again.restore(snap), true);
  assert.equal(again._state.tables.B07.status, "DINING");
  assert.equal(again.stockOf("bo_bachi").reserved, 180);
  const item = again._state.items.find((i) => i.menuId === "tp_bo_bachi");
  again.markReady("k1", item.id);
  assert.equal(again.stockOf("bo_bachi").deducted, 180);
  assert.ok(again._state.seq > item.id.length, "mã mới không trùng mã cũ");
});

test("ngày mới: kho cấp phát lại, bàn đang mở giữ nguyên, quản lý không roll khi còn bàn", () => {
  const st = fresh();
  st.openTable("w1", "B08");
  st.setSoldOut("k1", "tp_muc", true);
  assert.throws(() => st.rollDay("2027-01-01", "m1"), { code: "STATE" });
  assert.throws(() => st.rollDay("2027-01-01", "w1"), { code: "FORBIDDEN" });
  st.rollDay("2027-01-01"); // hệ thống tự roll lúc 4 giờ sáng
  assert.equal(st.day(), "2027-01-01");
  assert.equal(st._state.soldOut.size, 0);
  assert.equal(st._state.tables.B08.status, "SEATED");
});
