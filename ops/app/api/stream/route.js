import { getStore } from "@/lib/server";

export const dynamic = "force-dynamic";

// Server-Sent Events: báo "có thay đổi" kèm số phiên bản. Màn hình nhận được
// thì tải lại toàn bộ dữ liệu của mình — mất mạng rồi nối lại cũng không sót món.
export function GET(req) {
  const store = getStore();
  const enc = new TextEncoder();
  let unsub = () => {};
  let ping;
  const stream = new ReadableStream({
    start(ctrl) {
      const write = (txt) => {
        try {
          ctrl.enqueue(enc.encode(txt));
        } catch {
          cleanup();
        }
      };
      const cleanup = () => {
        unsub();
        clearInterval(ping);
      };
      write(`retry: 2000\ndata: ${store.version()}\n\n`);
      unsub = store.subscribe((v) => write(`data: ${v}\n\n`));
      ping = setInterval(() => write(": ping\n\n"), 20000);
      req.signal.addEventListener("abort", () => {
        cleanup();
        try {
          ctrl.close();
        } catch {}
      });
    },
    cancel() {
      unsub();
      clearInterval(ping);
    },
  });
  return new Response(stream, {
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache, no-transform", Connection: "keep-alive" },
  });
}
