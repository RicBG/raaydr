/* eslint-disable @typescript-eslint/no-require-imports -- a standalone Node script run by hand with the global Playwright, not part of the app */
/* Row 9576: captures of /how-it-works (switcher tiles, receipt bar) at 1440 and 390, and a side by side of the menu figures.
 *   BASE=http://localhost:3100 OUT=<dir> node captures.js */
const {chromium}=require('playwright');
const base=process.env.BASE||'http://localhost:3100', out=process.env.OUT||'.';
(async()=>{
  const b=await chromium.launch({args:['--no-proxy-server']});
  for(const [n,w,h] of [['1440',1440,900],['390',390,844]]){
    const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1});
    const p=await ctx.newPage();
    await p.goto(base+'/how-it-works?skip=1',{waitUntil:'networkidle'}); await p.waitForTimeout(3000);
    const rej=p.getByRole('button',{name:'Reject'}); if(await rej.count()) await rej.first().click().catch(()=>{});
    const sw=p.locator('.hw-who'); await sw.scrollIntoViewIfNeeded(); await p.waitForTimeout(600);
    for(const key of ["listeners","artists","credits","tastemakers"]){
      await p.locator('#hw-tab-'+key).click(); await p.waitForTimeout(700);
      await sw.screenshot({path:`${out}/switcher-${n}-${key}.png`});
    }
    await p.locator('#hw-tab-artists').hover(); await p.locator('#hw-tab-listeners').click(); await p.locator('#hw-tab-credits').hover(); await p.waitForTimeout(500);
    await sw.screenshot({path:`${out}/switcher-${n}-hover.png`});
    await p.locator('#hw-tab-tastemakers').focus(); await p.keyboard.press('Tab'); await p.waitForTimeout(300);
    const m=p.locator('#maths'); await m.scrollIntoViewIfNeeded(); await p.waitForTimeout(1800);
    await m.screenshot({path:`${out}/receipt-${n}.png`});
    const bar=await p.evaluate(()=>[...document.querySelectorAll('#maths .bar button')].map(e=>{const r=e.getBoundingClientRect();const s=e.querySelector('span').getBoundingClientRect();return {w:Math.round(r.width),label:e.textContent,labelW:Math.round(s.width),fits:s.width<=r.width+0.5}}));
    console.log(n,'bar',JSON.stringify(bar));
    await ctx.close();
  }
  // menu figures side by side at 1440
  const ctx=await b.newContext({viewport:{width:1440,height:900}}); const p=await ctx.newPage();
  await p.goto(base+'/?skip=1',{waitUntil:'load'}); await p.waitForTimeout(2500);
  const rej=p.getByRole('button',{name:'Reject'}); if(await rej.count()) await rej.first().click().catch(()=>{});
  const dd=p.locator('.dd').first(); await dd.hover(); await p.waitForTimeout(1200);
  const mx=p.locator('.dd>.mxw').first(); await mx.screenshot({path:`${out}/menu-figures-1440.png`});
  await b.close();
})();
