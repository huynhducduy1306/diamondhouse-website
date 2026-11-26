import { NextResponse } from "next/server";
import { getStore, STAFF_COOKIE } from "@/lib/server";

// Demo: chọn tài khoản là đăng nhập, chưa có mật khẩu/PIN.
export async function POST(req) {
  const { staffId } = await req.json().catch(() => ({}));
  const person = getStore().staffList().find((p) => p.id === staffId);
  if (!person) return NextResponse.json({ error: "Không có tài khoản này." }, { status: 400 });
  const res = NextResponse.json({ ok: true, me: person });
  res.cookies.set(STAFF_COOKIE, person.id, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 14 });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(STAFF_COOKIE);
  return res;
}
