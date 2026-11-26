"use client";

import TopBar from "../TopBar";
import { useStaffState, act } from "@/lib/client";

// Máy in giả: hiện phiếu như máy in nhiệt sẽ in. Bước sau thay bằng print agent
// (mini PC tại nhà hàng) lấy các phiếu QUEUED và gửi ESC/POS qua LAN.
export default function PrintPage() {
  const { data, online } = useStaffState();
  if (!data) return <div className="app"><TopBar title="Máy in" online={online} /><main className="main muted">Đang tải…</main></div>;
  const time = (t) => new Date(t).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

  return (
    <div className="app">
      <TopBar title="Máy in POS (giả lập)" me={data.me} online={online} />
      <main className="main">
        {data.printJobs.length === 0 && <div className="empty">Chưa có phiếu nào. Phiếu xuất hiện khi waiter xác nhận order hoặc trạm bấm Xong.</div>}
        <div className="printer">
          {data.printJobs.map((j) => (
            <div key={j.id} className={"receipt" + (j.status === "PRINTED" ? " done" : "")}>
              {j.type === "ORDER" ? (
                <>
                  <div className="big">PHIẾU BÀN {j.payload.table}</div>
                  <div className="r"><span>Đợt {j.payload.round}</span><span>{time(j.createdAt)}</span></div>
                  <div>Waiter: {j.payload.waiter}</div>
                  <hr />
                  {j.payload.lines.map((l, i) => (
                    <div key={i}>
                      <div className="r"><span>{l.name}</span><b>x{l.qty}</b></div>
                      {l.note && <div>  * {l.note}</div>}
                    </div>
                  ))}
                </>
              ) : (
                <>
                  <div className="big">RA MÓN · {j.payload.table}</div>
                  <div className="r"><span>{j.payload.station}</span><span>{time(j.createdAt)}</span></div>
                  <hr />
                  <div className="r"><b>{j.payload.name}</b><b>x{j.payload.qty}</b></div>
                  {j.payload.bell && <div className="bell">*** CÒI ***</div>}
                </>
              )}
              <hr />
              {j.status === "QUEUED" ? (
                <button className="btn sm" disabled={!online} onClick={() => act("printed", { jobId: j.id })}>Đánh dấu đã in</button>
              ) : (
                <div className="small">Đã in {time(j.printedAt)}</div>
              )}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
