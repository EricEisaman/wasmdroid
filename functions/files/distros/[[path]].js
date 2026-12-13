export async function onRequest(context) {
  const url = new URL(context.request.url);
  const name = url.pathname.split("/").pop();
  if (!name) return new Response("Not found", { status: 404, headers: { "Access-Control-Allow-Origin": "*" } });
  if (context.request.method === "OPTIONS") return new Response(null, { status: 204, headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, OPTIONS", "Access-Control-Allow-Headers": "*", "Access-Control-Max-Age": "86400" } });
  const file = name === "android.erofs" ? "android-25b3694716302df8.erofs" : name;
  const range = context.request.headers.get("Range");
  const res = await fetch(`https://github.com/Aditya1404Sal/wasmdroid/releases/download/v0.0.1/${file}`, { redirect: "follow", headers: range ? { Range: range } : {}, cf: range ? { cacheEverything: false } : { cacheEverything: true, cacheTtl: 86400 } });
  const h = new Headers(res.headers);
  h.set("Access-Control-Allow-Origin", "*");
  h.set("Access-Control-Expose-Headers", "x-wasmdroid, Content-Range, ETag, Last-Modified, Accept-Ranges, Content-Type, Content-Length");
  h.set("x-wasmdroid", "1");
  h.set("Access-Control-Allow-Methods", "GET, OPTIONS");
  h.set("Cross-Origin-Resource-Policy", "cross-origin");
  h.set("Cross-Origin-Embedder-Policy", "require-corp");
  h.set("Cache-Control", "public, max-age=86400, no-transform");
  h.set("Content-Encoding", "identity");
  if (!h.has("Accept-Ranges")) h.set("Accept-Ranges", "bytes");
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}
