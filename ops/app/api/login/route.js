import { NextResponse } from "next/server";
import { getStore, STAFF_COOKIE } from "@/lib/server";
import { checkPin, makeToken, COOKIE_MAX_AGE, tooManyFails, noteFail } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req) {
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
  if (tooManyFails(ip)) return NextResponse.json({ error: "Sai PIN quá nhiều lần. Thử lại sau 10 phút." }, { status: 429 });
  const { staffId, pin } = await req.json().catch(() => ({}));
  const person = getStore().staffList().find((p) => p.id === staffId);
  if (!person) return NextResponse.json({ error: "Không có tài khoản này." }, { status: 400 });
  const err = checkPin(person.role, pin);
  if (err) {
    noteFail(ip);
    return NextResponse.json({ error: err }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true, me: person });
  res.cookies.set(STAFF_COOKIE, makeToken(person.id), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(STAFF_COOKIE);
  return res;
}
