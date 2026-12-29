/* eslint-disable @typescript-eslint/no-require-imports -- a plain node script, run by hand against a local production build */
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--no-proxy-server'] });
  const out = {};
  for (const path of (process.env.PATHS || '/for-listeners,/artists').split(',')) {
    const runs = [];
    for (let i = 0; i < 5; i++) {
      const ctx = await b.newContext({ ...devices['iPhone 13'] });
      const p = await ctx.newPage();
      await p.addInitScript(() => {
        window.__v = { lcp: 0, cls: 0, fcp: 0 };
        new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__v.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
        new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__v.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
        new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.name === 'first-contentful-paint') window.__v.fcp = e.startTime; }).observe({ type: 'paint', buffered: true });
      });
      await p.goto(process.argv[2] + path, { waitUntil: 'load' });
      await p.waitForTimeout(3500);
      const v = await p.evaluate(() => window.__v);
      runs.push(v);
      await ctx.close();
    }
    const med = (k) => { const a = runs.map(r => r[k]).sort((x, y) => x - y); return +a[2].toFixed(k === 'cls' ? 4 : 0); };
    out[path] = { fcp_ms: med('fcp'), lcp_ms: med('lcp'), cls: med('cls') };
  }
  console.log(JSON.stringify(out));
  await b.close();
})();
