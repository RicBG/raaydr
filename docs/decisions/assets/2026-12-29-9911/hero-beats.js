/* eslint-disable @typescript-eslint/no-require-imports -- a plain node script, run by hand against a local production build (row 9911) */
const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch({ args: ['--no-proxy-server'] });
  for (const [name, w, h, mobile] of [['390', 390, 844, true], ['1440', 1440, 900, false]]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: mobile, hasTouch: mobile });
    const p = await c.newPage();
    await p.goto('http://localhost:3111/#hello', { waitUntil: 'load' });
    await p.waitForTimeout(3000);
    const H = await p.evaluate(() => innerHeight);
    const hh = await p.evaluate(() => document.querySelector('#hello').getBoundingClientRect().height);
    for (const [label, pp] of [['0-start', 0.0], ['1-broken', 0.235], ['2-fixed', 0.43], ['3-wins', 0.66]]) {
      await p.evaluate(([y]) => scrollTo({ top: y, behavior: 'instant' }), [pp * (hh - H)]);
      await p.waitForTimeout(900);
      await p.screenshot({ path: `/tmp/claude-0/cap/hero/hero-${name}-${label}.png` });
      const vis = await p.evaluate(() => [...document.querySelectorAll('#hello .ln')].map((e) => (+getComputedStyle(e).opacity).toFixed(2) + ':' + e.textContent.trim()).join(' | '));
      console.log(name, label, vis);
    }
    await c.close();
  }
  await b.close();
})();
