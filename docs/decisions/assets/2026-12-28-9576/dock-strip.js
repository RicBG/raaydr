/* eslint-disable @typescript-eslint/no-require-imports -- a standalone Node script run by hand with the global Playwright, not part of the app */
/* Row 9576 item 5: the last 10 frames of the dock at 1440, the top left of the page, one crop per frame, saved as strip-NN.png (stitched afterwards). */
const {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch({args:['--no-proxy-server']});
  const ctx=await b.newContext({viewport:{width:1440,height:900}}); const p=await ctx.newPage();
  await p.goto((process.env.BASE||'http://localhost:3100')+'/?skip=1',{waitUntil:'networkidle'}); await p.waitForTimeout(3500);
  const rej=p.getByRole('button',{name:'Reject'}); if(await rej.count()) await rej.first().click().catch(()=>{});
  const H=900, end=H*0.42; let n=0;
  for(const k of [-9,-8,-7,-6,-5,-4,-3,-2,-1,0,1]){
    const y=Math.round(end-(-k)*16*1.0+(k>0?6:0)); await p.evaluate((y)=>scrollTo(0,y),y); await p.waitForTimeout(250);
    await p.screenshot({path:`${process.env.OUT}/strip-${String(n++).padStart(2,'0')}.png`,clip:{x:100,y:0,width:240,height:80}});
  }
  await b.close();
})();
