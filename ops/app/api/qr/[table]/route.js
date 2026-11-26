import { getStore, handle } from "@/lib/server";

export const dynamic = "force-dynamic";

export function GET(_req, { params }) {
  return handle(() => getStore().guestView(params.table.toUpperCase()));
}

export async function POST(req, { params }) {
  const body = await req.json().catch(() => ({}));
  return handle(() => {
    const { request, duplicate } = getStore().submitRequest(params.table.toUpperCase(), body);
    return { ok: true, requestId: request.id, duplicate };
  });
}
