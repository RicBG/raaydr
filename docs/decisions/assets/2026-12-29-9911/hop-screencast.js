/* eslint-disable @typescript-eslint/no-require-imports -- a plain node script, run by hand against a local production build (row 9911) */
/* Chromium CDP screencast of a menu hop at 390: every painted frame is kept with its time. node shots.js base tag from label */
const { chromium, devices } = require('playwright');
const fs = require('fs');
const [base, tag, from, label] = process.argv.slice(2);
(async()=>{
  const b = await chromium.launch({ args: ['--no-proxy-server'] });
  const c = await b.newContext({ ...devices['iPhone 13'] });
  const p = await c.newPage();
  const cdp = await c.newCDPSession(p);
  await p.goto(base + from, { waitUntil: 'load' });
  await p.waitForTimeout(2500);
  const dir = `/tmp/claude-0/cap/cdp-${tag}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const frames = [];
  cdp.on('Page.screencastFrame', async (f) => { frames.push({ t: f.metadata.timestamp, d: f.data }); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(()=>{}); });
  await p.tap('#mb'); await p.waitForTimeout(1000);
  await cdp.send('Page.startScreencast', { format: 'png', everyNthFrame: 1 });
  await p.getByRole('dialog').getByText(label, { exact: true }).tap();
  await p.waitForTimeout(2200);
  await cdp.send('Page.stopScreencast');
  const t0 = frames[0].t;
  frames.forEach((f, i) => fs.writeFileSync(`${dir}/${String(i).padStart(3,'0')}-${Math.round((f.t - t0)*1000)}ms.png`, Buffer.from(f.d, 'base64')));
  console.log(tag, frames.length, 'frames over', Math.round((frames[frames.length-1].t - t0)*1000), 'ms');
  await b.close();
})().catch(e=>console.log('ERR',String(e).slice(0,400)));
