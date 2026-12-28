/* eslint-disable @typescript-eslint/no-require-imports -- a standalone Node script run by hand with the global Playwright, not part of the app */
/* Row 9586: the Subscribe door on the live home page. Captures at 390 and 1440, the open menu at 390, and measures that the header never wraps from 1201 to 1440. */
const {chromium}=require('playwright');
const base=process.env.BASE||'http://localhost:3100', out=process.env.OUT||'.';
(async()=>{
  const b=await chromium.launch({args:['--no-proxy-server']});
  for(const [n,w,h] of [['390',390,844],['1440',1440,900]]){
    const ctx=await b.newContext({viewport:{width:w,height:h}}); const p=await ctx.newPage();
    await p.goto(base+'/',{waitUntil:'networkidle'}); await p.waitForTimeout(2500);
    const rej=p.getByRole('button',{name:/reject|decline/i}); if(await rej.count()) await rej.first().click().catch(()=>{});
    await p.waitForTimeout(800);
    await p.screenshot({path:`${out}/home-${n}.png`});
    const a=(n==='390'?p.locator('header a',{hasText:/^Subscribe$/}):p.locator('a',{hasText:/Already a listener/})).first();
    const r=await a.boundingBox(); console.log(n,'Subscribe box',JSON.stringify(r),'visible without scrolling:',r&&r.y+r.height<h);
    console.log(n,'href',await a.getAttribute('href'));
    await a.hover(); await p.waitForTimeout(300); await p.screenshot({path:`${out}/home-${n}-hover.png`,clip:{x:0,y:0,width:w,height:100}});
    if(n==='390'){ await p.getByRole('button',{name:/open menu/i}).click(); await p.waitForTimeout(600); await p.screenshot({path:`${out}/menu-390.png`}); }
    await ctx.close();
  }
  for(const w of [1201,1230,1260,1300,1440]){
    const ctx=await b.newContext({viewport:{width:w,height:900}}); const p=await ctx.newPage();
    await p.goto(base+'/',{waitUntil:'networkidle'}); await p.waitForTimeout(1500);
    const m=await p.evaluate(()=>{const h=document.querySelector('header');const kids=[...h.querySelectorAll('a,button')].filter(e=>e.offsetParent);const tops=kids.map(e=>Math.round(e.getBoundingClientRect().top));const hr=h.getBoundingClientRect();return {headerH:Math.round(hr.height),minTop:Math.min(...tops),maxBottom:Math.round(Math.max(...kids.map(e=>e.getBoundingClientRect().bottom))),overflowX:document.documentElement.scrollWidth>innerWidth}});
    console.log(w,JSON.stringify(m)); await ctx.close();
  }
  await b.close();
})();
