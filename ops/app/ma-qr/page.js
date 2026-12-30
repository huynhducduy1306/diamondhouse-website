import { headers } from "next/headers";
import { redirect } from "next/navigation";
import QRCode from "qrcode";
import { getStore, currentStaffId } from "@/lib/server";
import PrintButton from "./PrintButton";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mã QR các bàn" };

// Trang in mã QR dán bàn: mỗi ô một bàn, in khổ A4 rồi cắt.
// Địa chỉ trong mã lấy theo tên miền đang mở trang này (ví dụ nhahang.diamondhouse.info),
// nên in sau khi đã gắn tên miền chính thức.
export default async function QrSheet() {
  const st = getStore();
  const me = st.staffList().find((p) => p.id === currentStaffId());
  if (!me || me.role !== "manager") redirect("/");

  const h = headers();
  const host = h.get("x-forwarded-host") || h.get("host");
  const proto = h.get("x-forwarded-proto") || (host?.startsWith("localhost") ? "http" : "https");
  const base = `${proto}://${host}`;
  const tables = await Promise.all(
    st.tableList().map(async (t) => ({
      ...t,
      url: `${base}/qr/${t.id}`,
      svg: await QRCode.toString(`${base}/qr/${t.id}`, { type: "svg", margin: 1, errorCorrectionLevel: "M" }),
    })),
  );

  return (
    <main className="qrsheet">
      <div className="qrsheet-bar">
        <span>{tables.length} bàn · mã trỏ tới {base}</span>
        <PrintButton />
      </div>
      <div className="qrgrid">
        {tables.map((t) => (
          <div className="qrcell" key={t.id}>
            <div className="qrhead">Diamond House</div>
            <div className="qrsvg" dangerouslySetInnerHTML={{ __html: t.svg }} />
            <div className="qrtable">Bàn {t.id}</div>
            <div className="qrhint">Quét mã để xem menu và gọi món</div>
          </div>
        ))}
      </div>
    </main>
  );
}
