import { getStore, currentStaffId, handle } from "@/lib/server";

export const dynamic = "force-dynamic";

export function GET() {
  return handle(() => getStore().staffView(currentStaffId()));
}
