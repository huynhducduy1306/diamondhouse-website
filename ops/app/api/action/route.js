import { getStore, currentStaffId, handle } from "@/lib/server";
import { OpsError } from "@/lib/store";
import { vnDay } from "@/lib/persist";

export const dynamic = "force-dynamic";

export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const staffId = currentStaffId();
  return handle(() => {
    const st = getStore();
    const a = {
      releaseTable: () => st.releaseTable(staffId, body.tableId),
      confirm: () => st.confirmRequest(staffId, body.requestId, { drop: Array.isArray(body.drop) ? body.drop.map(Number) : [] }),
      reject: () => st.rejectRequest(staffId, body.requestId, body.reason),
      ready: () => st.markReady(staffId, body.itemId),
      served: () => st.markServed(staffId, body.itemIds),
      cancel: () => st.cancelItem(staffId, body.itemId, body.reason),
      resolveCancel: () => st.resolveCancel(staffId, body.itemId, !!body.made),
      soldOut: () => st.setSoldOut(staffId, body.menuId, !!body.on),
      requestPayment: () => st.requestPayment(staffId, body.tableId),
      pay: () => st.pay(staffId, body.tableId, { method: body.method }),
      cleaned: () => st.markCleaned(staffId, body.tableId),
      claimPrint: () => st.claimPrint(staffId, body.jobId, body.again === true),
      printed: () => st.markPrinted(staffId, body.jobId),
      rollDay: () => st.rollDay(vnDay(), staffId),
    }[body.type];
    if (!a) throw new OpsError("INVALID", "Thao tác không hợp lệ.");
    const result = a();
    return { ok: true, result: result ?? null };
  });
}
