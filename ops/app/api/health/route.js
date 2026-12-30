import { NextResponse } from "next/server";
import { getStore } from "@/lib/server";

export const dynamic = "force-dynamic";

// Render gọi địa chỉ này để biết server còn sống.
export function GET() {
  const st = getStore();
  return NextResponse.json({ ok: true, day: st.day(), version: st.version() });
}
