/* eslint-disable @typescript-eslint/no-require-imports -- a plain node script, run by hand against a local production build (row 9911) */
const { webkit, chromium, devices } = require('playwright');
const [base, from, label, eng='webkit'] = process.argv.slice(2);
(async()=>{
  const b = await (eng==='webkit'?webkit:chromium).launch();
  const c = await b.newContext({ ...devices['iPhone 13'] });
  const p = await c.newPage();
  await p.goto(base + from, { waitUntil: 'load' });
  await p.waitForTimeout(2500);
  console.log('coarse', await p.evaluate(()=>matchMedia('(pointer: coarse)').matches+' '+screen.width));
  await p.evaluate(()=>{ window.__s=[]; const t0=performance.now(); const f=()=>{ const m=document.querySelector('#menu'); const mn=document.querySelector('main'); const cs=m&&getComputedStyle(m); window.__s.push([Math.round(performance.now()-t0), location.pathname, m?(m.className||'-'):'nomenu', cs?cs.opacity:'', mn?mn.className.includes('page-arrive'):'', mn?getComputedStyle(mn).opacity:'']); requestAnimationFrame(f)}; f(); });
  await p.tap('#mb'); await p.waitForTimeout(1200);
  await p.getByRole('dialog').getByText(label, { exact: true }).tap();
  await p.waitForTimeout(2500);
  const s = await p.evaluate(()=>window.__s);
  let last='';
  for (const r of s){ const k=r.slice(1).join('|'); if(k!==last||process.env.ALL){console.log(r.join(' | ')); last=k;} }
  await b.close();
})().catch(e=>console.log('ERR',String(e).slice(0,400)));
