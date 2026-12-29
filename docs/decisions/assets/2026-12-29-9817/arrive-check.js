/* eslint-disable @typescript-eslint/no-require-imports -- a plain node script, run by hand against a local production build */
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--no-proxy-server'] });
  for (const [label, opts] of [['iPhone 13', devices['iPhone 13']], ['desktop 1440', { viewport: { width: 1440, height: 900 } }]]) {
    const ctx = await b.newContext(opts);
    const p = await ctx.newPage();
    await p.goto('http://localhost:3111/for-listeners', { waitUntil: 'load' });
    await p.waitForTimeout(2500);
    await p.evaluate(() => {
      window.__s = []; window.__vt = 0; window.__cls = 0;
      if (document.startViewTransition) { const o = Document.prototype.startViewTransition; Document.prototype.startViewTransition = function (...a) { window.__vt++; return o.apply(this, a); }; }
      new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: false });
      const t0 = performance.now();
      const tick = () => { const m = document.querySelector('main'); if (m) { const cs = getComputedStyle(m); window.__s.push([Math.round(performance.now() - t0), location.pathname, m.classList.contains('page-arrive') ? 1 : 0, +(+cs.opacity).toFixed(2), cs.transform === 'none' ? 'none' : cs.transform.slice(0, 30)]); } requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
    // client side link to /artists
    const link = await p.$('a[href="/artists"]');
    if (!link) { console.log(label, 'no link to /artists'); await ctx.close(); continue; }
    await link.evaluate((a) => a.scrollIntoView({ block: 'center' }));
    await link.click({ force: true }).catch(async () => { await p.evaluate(() => document.querySelector('a[href="/artists"]').click()); });
    await p.waitForTimeout(2000);
    const r = await p.evaluate(() => ({ path: location.pathname, vt: window.__vt, cls: +window.__cls.toFixed(4), s: window.__s }));
    const arr = r.s.filter((x, i, a) => i === 0 || x.slice(1).join() !== a[i - 1].slice(1).join());
    console.log(label, 'path', r.path, 'viewTransitions', r.vt, 'cls during change', r.cls);
    console.log(arr.filter(x => x[2] === 1 || x[1] === '/artists').slice(0, 14).map(x => x.join(' ')).join('\n'));
    await ctx.close();
  }
  await b.close();
})();
