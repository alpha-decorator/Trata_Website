// Headless Edge over the DevTools protocol: emulate a phone or tablet, scan for sideways overflow, take screenshots.
// usage: node cdp.mjs <outDir> <jobs.json>
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const [outDir, jobsFile] = process.argv.slice(2);
const jobs = JSON.parse(fs.readFileSync(jobsFile, "utf8"));
const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const PORT = 9337;
const profile = path.join(outDir, "..", "edge-profile");
const edge = spawn(EDGE, ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", "--disable-gpu", "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let targets;
for (let i = 0; i < 40; i++) {
  try { targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); if (targets.some((t) => t.type === "page")) break; } catch {}
  await sleep(250);
}
const page = targets.find((t) => t.type === "page");
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const waiting = new Map();
const errors = [];
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id && waiting.has(d.id)) { waiting.get(d.id)(d); waiting.delete(d.id); }
  if (d.method === "Runtime.exceptionThrown") errors.push(d.params.exceptionDetails.exception?.description?.slice(0, 200) || d.params.exceptionDetails.text);
  if (d.method === "Runtime.consoleAPICalled" && d.params.type === "error") errors.push(d.params.args.map((a) => a.value || a.description || "").join(" ").slice(0, 200));
};
const send = (method, params = {}) => new Promise((r) => { const n = ++id; waiting.set(n, r); ws.send(JSON.stringify({ id: n, method, params })); });
const ev = async (expression) => { const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }); return r.result?.result?.value ?? r.result?.exceptionDetails?.text; };
await send("Page.enable");
await send("Runtime.enable");

const VIEW = { land2: { width: 667, height: 375, mobile: true }, land: { width: 844, height: 390, mobile: true }, phone: { width: 390, height: 844, mobile: true }, tablet: { width: 820, height: 1180, mobile: true }, small: { width: 360, height: 640, mobile: true }, desk: { width: 1366, height: 768, mobile: false } };
const OVER = `(() => { const vw = innerWidth; const found = []; document.querySelectorAll('body *').forEach(e => { const r = e.getBoundingClientRect(); if (r.width <= 0 || r.height <= 0 || r.bottom < 0 || r.top > innerHeight) return; if (r.right <= vw + 3 && r.left >= -3) return; const cs = getComputedStyle(e); if (cs.position === 'fixed' || cs.visibility === 'hidden' || +cs.opacity < 0.05) return; if (e.closest('svg') && e.tagName.toLowerCase() !== 'svg') return; let p = e.parentElement, clipped = false; while (p && p !== document.documentElement) { const o = getComputedStyle(p); if (o.overflowX !== 'visible') { const pr = p.getBoundingClientRect(); if (pr.right <= vw + 3 && pr.left >= -3) { clipped = true; break; } } p = p.parentElement; } if (clipped) return; found.push(e.tagName.toLowerCase() + '.' + String(e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className).slice(0, 48) + '[' + Math.round(r.left) + ',' + Math.round(r.right) + ']'); }); return found; })()`;

const log = [];
for (const job of jobs) {
  const v = VIEW[job.view];
  await send("Emulation.setDeviceMetricsOverride", { width: v.width, height: v.height, deviceScaleFactor: 1, mobile: v.mobile });
  await send("Emulation.setTouchEmulationEnabled", { enabled: v.mobile });
  if (job.dark !== undefined) await ev(`try { localStorage.setItem('trata-mode', '${job.dark ? "dark" : "light"}') } catch {}`);
  errors.length = 0;
  await send("Page.navigate", { url: "http://localhost:3000" + job.url });
  await sleep(job.wait ?? 2500);
  const name = job.name;
  if (job.scan) {
    const H = await ev("document.documentElement.scrollHeight");
    const seen = new Set();
    for (let y = 0; y < H; y += Math.round(v.height * 0.7)) {
      await ev(`scrollTo(0, ${y})`); await sleep(job.pace ?? 300);
      for (const f of await ev(OVER)) seen.add(f.replace(/\[.*$/, "") + " " + f.match(/\[.*$/)[0] + "@" + y);
    }
    const docW = await ev("document.documentElement.scrollWidth + '/' + innerWidth + ' bodyScrollX=' + (document.scrollingElement.scrollWidth > innerWidth)");
    const uniq = new Map(); for (const s of seen) { const k = s.split(" ")[0]; if (!uniq.has(k)) uniq.set(k, s); }
    log.push(`${name}: height=${H} width=${docW} overflowing=${uniq.size}${uniq.size ? " :: " + [...uniq.values()].slice(0, 6).join(" | ") : ""}${errors.length ? " ERRORS: " + [...new Set(errors)].slice(0, 3).join(" ;; ") : ""}`);
  }
  for (const [i, s] of (job.shots ?? []).entries()) {
    if (s.js) await ev(s.js);
    if (s.y !== undefined) await ev(`scrollTo(0, ${typeof s.y === "string" ? s.y : s.y})`);
    await sleep(s.wait ?? 900);
    const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 72 });
    fs.writeFileSync(path.join(outDir, `${name}-${String(i).padStart(2, "0")}.jpg`), Buffer.from(shot.result.data, "base64"));
  }
  if (!job.scan && errors.length) log.push(`${name}: ERRORS ${[...new Set(errors)].slice(0, 3).join(" ;; ")}`);
}
console.log(log.join("\n"));
ws.close();
edge.kill();
process.exit(0);
