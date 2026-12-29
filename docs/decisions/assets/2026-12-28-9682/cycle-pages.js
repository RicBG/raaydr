/*
 * ROW 9682: cycle the eight pages by client side links, N times, and log live WebGL contexts and JS heap after each hop.
 *   node cycle-pages.js <baseUrl> <mobile|desktop> [laps=30]
 * "Live" = a WebGL context that was created and has not been lost (isContextLost() false). Every context is held by a strong
 * reference so the garbage collector cannot hide a leak: a context that was only dropped from the page still counts, which is exactly
 * what a phone does until it next collects. Heap = JSHeapUsedSize after a forced collection, from the DevTools protocol.
 * Headless Chromium on software GL: it counts the contexts exactly and cannot say what a real iPhone GPU does.
 */
/* eslint-disable-next-line @typescript-eslint/no-require-imports -- a plain node script, run by hand */
const { chromium, devices } = require("playwright");

const [base, mode = "mobile", lapsArg = "30"] = process.argv.slice(2);
const LAPS = Number(lapsArg);
const PAGES = [
  ["Home", "/"],
  ["Listeners", "/for-listeners"],
  ["Artists", "/artists"],
  ["Producers", "/producers"],
  ["Songwriters", "/songwriters"],
  ["Tastemakers", "/tastemakers"],
  ["About", "/about"],
  ["Pulse", "/pulse"],
];

const TRACK = () => {
  const all = (window.__gl = []);
  const orig = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
    const ctx = orig.call(this, type, ...rest);
    if (ctx && /webgl/.test(String(type)) && !all.includes(ctx)) all.push(ctx);
    return ctx;
  };
};

(async () => {
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const ctx = await browser.newContext(mode === "mobile" ? { ...devices["iPhone 13"] } : { viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(TRACK);
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Performance.enable");
  const heap = async () => {
    await cdp.send("HeapProfiler.collectGarbage");
    const { metrics } = await cdp.send("Performance.getMetrics");
    return Math.round(metrics.find((m) => m.name === "JSHeapUsedSize").value / 1048576 * 10) / 10;
  };
  const live = () => page.evaluate(() => ({ live: window.__gl.filter((g) => !g.isContextLost()).length, created: window.__gl.length }));

  await page.goto(base + "/", { waitUntil: "load" });
  await page.waitForTimeout(3500);
  const rows = [];
  let peakLive = 0;
  let failedHops = 0;
  let hop = 0;
  for (let lap = 1; lap <= LAPS; lap++) {
    for (const [name, path] of PAGES) {
      hop++;
      /* the real thing a visitor does: press a link the page already has. Prefer the visible one; the footer carries every page. */
      const ok = await page.evaluate((p) => {
        const links = [...document.querySelectorAll(`a[href="${p}"]`)];
        const a = links.find((l) => l.getClientRects().length) || links[0];
        if (!a) return false;
        a.click();
        return true;
      }, path);
      if (!ok) {
        failedHops++;
        await page.goto(base + path, { waitUntil: "load" });
      }
      await page.waitForFunction((p) => location.pathname === p && document.querySelector("main h1, main h2, h1"), path, { timeout: 15000 }).catch(() => failedHops++);
      await page.waitForTimeout(700);
      const l = await live();
      peakLive = Math.max(peakLive, l.live);
      const row = { hop, lap, page: name, mode: ok ? "link" : "goto", live: l.live, created: l.created, heapMB: await heap() };
      rows.push(row);
      if (hop <= 8 || hop % 40 === 0 || hop === LAPS * PAGES.length) console.log(JSON.stringify(row));
    }
  }
  const first = rows[7], last = rows[rows.length - 1];
  console.log(JSON.stringify({ summary: { mode, hops: rows.length, linkHops: rows.filter((r) => r.mode === "link").length, peakLive, endLive: last.live, createdTotal: last.created, heapAfterLap1MB: first.heapMB, heapEndMB: last.heapMB, failedHops, pageErrors: errors.length, firstError: errors[0] || null } }));
  await browser.close();
})();
