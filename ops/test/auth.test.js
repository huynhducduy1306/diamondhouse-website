import { test } from "node:test";
import assert from "node:assert/strict";

process.env.OPS_SECRET = "test-secret";
process.env.PIN_WAITER = "1234";
const { checkPin, makeToken, readToken } = await import("../lib/auth.js");

test("PIN: đúng thì vào, sai hoặc vai trò chưa đặt PIN thì không", () => {
  assert.equal(checkPin("waiter", "1234"), null);
  assert.equal(checkPin("waiter", "0000"), "Sai mã PIN.");
  assert.match(checkPin("manager", "1234"), /chưa đặt mã PIN/);
});

test("cookie có chữ ký: sửa tên tài khoản hoặc hết hạn thì bị từ chối", () => {
  const t = makeToken("w1", 1000);
  assert.equal(readToken(t, 2000), "w1");
  assert.equal(readToken(t.replace("w1", "m1"), 2000), null);
  assert.equal(readToken(t, 1000 + 15 * 3600 * 1000), null);
  assert.equal(readToken("m1", 2000), null);
});
