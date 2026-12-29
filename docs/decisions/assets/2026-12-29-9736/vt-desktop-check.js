/* ROW 9736: the page change animation is kept on desktop and removed on a touch phone. Counts `document.startViewTransition` calls over six link presses in WebKit.
 *   PLAYWRIGHT_BROWSERS_PATH=<where webkit is> node vt-desktop-check.js <baseUrl> */
/* eslint-disable-next-line @typescript-eslint/no-require-imports -- a plain node script, run by hand */
const { webkit, devices } = require("playwright");
(async () => {
  const base = process.argv[2] || "http://localhost:3111";
  const b = await webkit.launch();
  for (const [label, opts] of [["desktop 1440", { viewport: { width: 1440, height: 900 } }], ["iPhone 13", { ...devices["iPhone 13"] }]]) {
    const ctx = await b.newContext(opts);
    await ctx.addInitScript(() => {
      window.__vt = 0;
      const o = Document.prototype.startViewTransition;
      if (o) Document.prototype.startViewTransition = function (...a) { window.__vt++; return o.apply(this, a); };
    });
    const p = await ctx.newPage();
    await p.goto(base + "/", { waitUntil: "load" });
    await p.waitForTimeout(2500);
    const supported = await p.evaluate(() => typeof document.startViewTransition === "function");
    for (const path of ["/for-listeners", "/artists", "/tastemakers", "/producers", "/", "/for-listeners"]) {
      await p.evaluate((h) => { const a = [...document.querySelectorAll(`a[href="${h}"]`)]; (a.find((l) => l.getClientRects().length) || a[0])?.click(); }, path);
      await p.waitForFunction((h) => location.pathname === h, path, { timeout: 15000 }).catch(() => undefined);
      await p.waitForTimeout(900);
    }
    console.log(label, "API present:", supported, "view transitions started over 6 page changes:", await p.evaluate(() => window.__vt));
    await ctx.close();
  }
  await b.close();
})();
