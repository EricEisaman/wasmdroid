import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const OUT = path.join(ROOT, "gh-pages-dist");
const BASE = (() => { let b = process.env.BASE || "/wasmdroid/"; if (!b.endsWith("/")) b += "/"; if (!b.startsWith("/")) b = "/" + b; return b; })();
const PAGE_URL = "https://github.com/Aditya1404Sal/wasmdroid/releases/download/v0.0.1/wasmdroid-page.zip";
const PAGE_SHA = "6daa8e78ab22555c44db313e0c12d55e1583e4ff0b9abcc0e6a0c3dc9d743460";
const ZIP = "/tmp/wasmdroid-page.zip";
const sha = (f) => createHash("sha256").update(readFileSync(f)).digest("hex");
if (!existsSync(ZIP) || sha(ZIP) !== PAGE_SHA) {
  console.log("downloading page zip");
  execSync(`curl -L -o ${ZIP} ${PAGE_URL}`, { stdio: "inherit" });
}
if (sha(ZIP) !== PAGE_SHA) throw new Error("page zip SHA mismatch");
execSync(`rm -rf ${OUT} && mkdir -p ${OUT} && unzip -o -q ${ZIP} -d ${OUT}`, { stdio: "inherit" });
const reps = BASE === "/" ? [] : [
  ["/assets/", BASE + "assets/"],
  ["/_android/", BASE + "_android/"],
  ["/lineage/", BASE + "lineage/"],
  ["/files/distros/", BASE + "files/distros/"],
  ["/files/", BASE + "files/"],
  ["/session", BASE + "session"],
  ["/releases.json", BASE + "releases.json"],
  ["/legal.html", BASE + "legal.html"],
  ["/licenses.md", BASE + "licenses.md"],
];
const walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else if (/\.(html|js|css|json)$/.test(e.name)) { let t = readFileSync(f, "utf8"); const before = t; for (const [from, to] of reps) { for (const q of ['"', "'", "`", "(", ",", " ", ":", "="]) { t = t.replaceAll(q + from, q + to); } } t = t.replaceAll('function bt(e,t,n){return e&&!/Android/i.test(t)&&!n}', 'function bt(e,t,n){return !1}');
    t = t.replaceAll('wasmdroid does not run on iPhone or iPad yet. Open wasmdroid.dev on a computer, or in Chrome on an Android phone.', 'wasmdroid is starting on this device.');
    if (t !== before) writeFileSync(f, t); } } };
walk(OUT);
const idx = path.join(OUT, "index.html");
let html = readFileSync(idx, "utf8");
if (!html.includes("coi-serviceworker.js")) {
  html = html.replace('<meta charset="UTF-8" />', '<meta charset="UTF-8" />\n<script src="' + BASE + 'coi-serviceworker.js"></script>');
  writeFileSync(idx, html);
}
const releases = [{ id: "v0.0.1", path: BASE, date: "2026-12-11", build: { kernel: "5dd79a65f14c", image: "01e0208bc155720ff9e49173c8d628f0bef78cb06b5598c18a61a7cec1a8aa33", virgl: "342659d8d7e5e0c79a2f0069b5198104097324d8f2a1714c65608fa96a05dc8c", glue: "30e0893d8a9012f9a24b687ed041dc3e3649f54d620ca45b057aa238563f778a" }, changes: ["Android 17 on GitHub Pages"] }];
writeFileSync(path.join(OUT, "releases.json"), JSON.stringify(releases, null, 2));
const worker = `// wasmdroid on GH Pages: COOP/COEP via service worker + large-file proxy to upstream release.
const COOP = "same-origin";
const COEP = "require-corp";
const RELEASE = "https://github.com/Aditya1404Sal/wasmdroid/releases/download/v0.0.1/";
const CF_PROXY = "https://wasmdroid.pages.dev";
const IS_ROOT = ___IS_ROOT___;
const PROXY = {
  "/wasmdroid/lineage/v6/1080/light/home.kwsnap.gz": CF_PROXY + "/lineage/v6/1080/light/home.kwsnap.gz",
  "/wasmdroid/lineage/v6/1080/light/data.kwsparse.gz": CF_PROXY + "/lineage/v6/1080/light/data.kwsparse.gz",
  "/wasmdroid/lineage/v6/1080/light-8/home.kwsnap.gz": CF_PROXY + "/lineage/v6/1080/light-8/home.kwsnap.gz",
  "/wasmdroid/lineage/v6/1080/light-8/data.kwsparse.gz": CF_PROXY + "/lineage/v6/1080/light-8/data.kwsparse.gz",
  "/wasmdroid/lineage/v6/1440/light/home.kwsnap.gz": CF_PROXY + "/lineage/v6/1440/light/home.kwsnap.gz",
  "/wasmdroid/lineage/v6/1440/light/data.kwsparse.gz": CF_PROXY + "/lineage/v6/1440/light/data.kwsparse.gz",
  "/wasmdroid/lineage/v6/1440/light-8/home.kwsnap.gz": CF_PROXY + "/lineage/v6/1440/light-8/home.kwsnap.gz",
  "/wasmdroid/lineage/v6/1440/light-8/data.kwsparse.gz": CF_PROXY + "/lineage/v6/1440/light-8/data.kwsparse.gz",
};
if (typeof window !== "undefined") {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/wasmdroid/coi-serviceworker.js", { scope: "/wasmdroid/" }).then(() => navigator.serviceWorker.ready.then(() => { if (!window.crossOriginIsolated && !sessionStorage.getItem("coi-reloaded")) { sessionStorage.setItem("coi-reloaded", "1"); location.reload(); } }));
  }
} else {
  self.addEventListener("install", (e) => e.waitUntil(self.skipWaiting()));
  self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
  self.addEventListener("fetch", (e) => {
    if (e.request.cache === "only-if-cached" && e.request.mode !== "same-origin") return;
    const url = new URL(e.request.url);
    if (e.request.method === "POST" && (url.pathname === "/wasmdroid/session" || url.pathname === "/session")) {
      e.respondWith(new Response(JSON.stringify({ ok: true }), { status: 200, headers: { "Content-Type": "application/json", "x-wasmdroid": "1" } }));
      return;
    }
    if (url.origin !== self.location.origin) return;
    if (!url.pathname.startsWith("/wasmdroid/")) return;
    if (IS_ROOT && url.pathname.startsWith("/files/")) return;
    if (IS_ROOT && url.pathname.startsWith("/lineage/")) return;
    let target = PROXY[url.pathname];
    if (!target && url.pathname.startsWith("/wasmdroid/files/distros/")) {
      const name = url.pathname.split("/").pop();
      target = CF_PROXY + "/files/distros/" + name;
    }
    if (target) {
      e.respondWith((async () => {
        const isDistro = url.pathname.includes("/files/distros/");
        const headers = new Headers();
        const range = e.request.headers.get("Range");
        if (range) headers.set("Range", range);
        const res = await fetch(target, { headers, mode: "cors", credentials: "omit", redirect: "follow" });
        const h = new Headers(res.headers);
        h.set("Access-Control-Allow-Origin", "*");
        h.set("x-wasmdroid", "1");
        h.set("Access-Control-Expose-Headers", "x-wasmdroid, Content-Range, ETag, Last-Modified, Accept-Ranges, Content-Type, Content-Length");
        h.set("Cross-Origin-Resource-Policy", "cross-origin");
        h.set("Cross-Origin-Embedder-Policy", COEP);
        h.set("Cross-Origin-Opener-Policy", COOP);
        return new Response(res.body, { status: isDistro ? res.status : (res.type === "opaque" ? 200 : res.status), statusText: res.statusText, headers: h });
      })());
      return;
    }
    e.respondWith((async () => {
      let res;
      try {
        const req = new Request(e.request.url, { method: e.request.method, headers: e.request.headers, mode: "same-origin", credentials: e.request.credentials, redirect: "follow" });
        res = await fetch(req);
      } catch (err) {
        res = await fetch(e.request.url);
      }
      const h = new Headers(res.headers);
      h.set("Cross-Origin-Embedder-Policy", COEP);
      h.set("Cross-Origin-Opener-Policy", COOP);
      h.set("Cross-Origin-Resource-Policy", "same-origin");
      return new Response(res.body, { status: res.type === "opaque" ? 200 : res.status, statusText: res.statusText, headers: h });
    })());
  });
}
`;
writeFileSync(path.join(OUT, "coi-serviceworker.js"), worker.replaceAll("/wasmdroid/", BASE).replaceAll("___IS_ROOT___", BASE === "/" ? "true" : "false"));
writeFileSync(path.join(OUT, ".nojekyll"), "");
writeFileSync(path.join(OUT, "_headers"), "/*\n  Cross-Origin-Opener-Policy: same-origin\n  Cross-Origin-Embedder-Policy: require-corp\n  Cross-Origin-Resource-Policy: same-origin\n");
console.log("built gh-pages-dist");
