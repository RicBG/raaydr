/* eslint-disable @typescript-eslint/no-require-imports -- a standalone Node script run by hand with the global Playwright */
/*
 * Row 9500: captures of the SETTLED hero on the four phone sizes Riz named, after the opening has finished and the cookie choice is made (the banner covers the
 * lower hero otherwise). Prints where the lockup centre, the headline, the line and the buttons sit, as a share of the visible height.
 *   PLAYWRIGHT_BROWSERS_PATH=<dir with webkit> BASE=http://localhost:3100 OUT=<dir> node settled-captures.js
 */
const {webkit,devices}=require('playwright');
const base=process.env.BASE||'http://localhost:3100';
const out=process.env.OUT||'.';
const P={'390x844':[390,844],'393x852':[393,852],'430x932':[430,932],'440x956':[440,956]};
(async()=>{
  const b=await webkit.launch();
  for(const [n,[w,h]] of Object.entries(P)){
    const ctx=await b.newContext({...devices['iPhone 15 Pro Max'],viewport:{width:w,height:h}});
    const p=await ctx.newPage();
    await p.goto(base+'/?opening=1',{waitUntil:'load'});
    await p.waitForFunction(()=>{const r=document.querySelector('.sv2');return r&&/\bon\b/.test(r.className)&&!document.querySelector('#op')},null,{timeout:30000});
    await p.waitForTimeout(2500);
    const rej=p.getByRole('button',{name:'Reject'});
    if(await rej.count())await rej.first().click().catch(()=>{});
    await p.waitForTimeout(1200);
    const m=await p.evaluate(()=>{const R=s=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return {top:+b.top.toFixed(1),bottom:+b.bottom.toFixed(1),left:+b.left.toFixed(1),width:+b.width.toFixed(1)}};
      const H=innerHeight,W=innerWidth,w=R('#hello .lgo .w'),mk=R('#hello .lgo .m'),h1=R('#hello h1'),bt=R('#hello .bts');
      const top=Math.min(w.top,mk.top),bot=Math.max(w.bottom,mk.bottom);
      return {W,H,lockupCentreShare:+(((top+bot)/2)/H).toFixed(4),lockupWidthShare:+(w.width/W).toFixed(3),lockupBottom:bot,headlineTop:h1.top,headlineBottom:h1.bottom,buttonsBottom:bt&&bt.bottom,buttonsInView:!!bt&&bt.bottom<=H,navPillsBottom:(document.querySelector('.sv2 nav, .sv2 header')||{getBoundingClientRect:()=>({bottom:null})}).getBoundingClientRect().bottom}});
    console.log(n,JSON.stringify(m));
    await p.screenshot({path:`${out}/settled-${n}.png`});
    await ctx.close();
  }
  await b.close();
})();
