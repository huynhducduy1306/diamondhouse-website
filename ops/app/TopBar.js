"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const LINKS = [
  { href: "/waiter", label: "Waiter", roles: ["waiter", "manager"] },
  { href: "/kitchen", label: "Bếp / Bar", roles: ["kitchen", "manager"] },
  { href: "/print", label: "Máy in", roles: ["waiter", "kitchen", "manager"] },
  { href: "/stock", label: "Kho ngày", roles: ["manager"] },
];

export default function TopBar({ title, me, online }) {
  const path = usePathname();
  const router = useRouter();
  const logout = async () => {
    await fetch("/api/login", { method: "DELETE" });
    router.push("/");
  };
  return (
    <>
      <div className="top">
        <h1>{title}</h1>
        <nav>
          {LINKS.filter((l) => !me || l.roles.includes(me.role)).map((l) => (
            <Link key={l.href} href={l.href} className={path === l.href ? "on" : ""}>
              {l.label}
            </Link>
          ))}
        </nav>
        <span className="sp" />
        <span className={"pill " + (online ? "live" : "down")}>{online ? "Đang kết nối" : "Mất kết nối"}</span>
        {me && (
          <button className="btn ghost sm" onClick={logout}>
            {me.name} · Đổi người
          </button>
        )}
      </div>
      {!online && <div className="offline">Mất kết nối – thao tác chưa được lưu. Dùng phiếu giấy và nhập bù khi có mạng.</div>}
    </>
  );
}
