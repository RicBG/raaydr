/* eslint-disable @typescript-eslint/no-require-imports -- a plain node script, run by hand against a local production build (row 9911) */
const { webkit, devices } = require('playwright');
const [base, tag, from, label] = process.argv.slice(2);
(async()=>{
  const b = await webkit.launch();
  const c = await b.newContext({ ...devices['iPhone 13'], recordVideo: { dir: '/tmp/claude-0/cap/vid-'+tag, size: { width: 390, height: 664 } } });
  const p = await c.newPage();
  await p.goto(base + from, { waitUntil: 'load' });
  await p.waitForTimeout(2500);
  await p.tap('#mb');
  await p.waitForTimeout(1300);
  await p.screenshot({ path: `/tmp/claude-0/cap/${tag}-menu-open.png` });
  const info = await p.evaluate(() => { const a = document.activeElement; return { active: a && (a.id || a.tagName), ring: a && getComputedStyle(a).boxShadow }; });
  console.log('after open', JSON.stringify(info));
  await p.getByRole('dialog').getByText(label, { exact: true }).tap();
  await p.waitForTimeout(2500);
  console.log('url', p.url());
  const info2 = await p.evaluate(() => { const m = document.querySelector('#menu'); const cs = getComputedStyle(m); return { open: m.classList.contains('o'), opacity: cs.opacity, vis: cs.visibility, clip: cs.clipPath, active: document.activeElement && (document.activeElement.id || document.activeElement.tagName) }; });
  console.log('after hop', JSON.stringify(info2));
  await c.close(); await b.close();
})().catch(e => console.log('ERR', String(e).slice(0, 500)));
