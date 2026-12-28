/* eslint-disable @typescript-eslint/no-require-imports -- a standalone Node script run by hand with the global Playwright, not part of the app */
/* Row 9576 item 5: the scroll dock on desktop. Every animation frame, scrolls 0 to 60% of a screen and back, and records the box of whichever logo is visible (hero lockup while it flies, nav logo after). Prints the hand off jump (hero to nav) and the last 10 frames going up.
 *   BASE=http://localhost:3100 OUT=<file> node dock-desktop.js */
const {chromium}=require('playwright');
const base=process.env.BASE||'http://localhost:3100';
(async()=>{
  const b=await chromium.launch({args:['--no-proxy-server']});
  const all={};
  for(const [n,w,h] of [['1440x900',1440,900],['1920x1080',1920,1080]]){
    const ctx=await b.newContext({viewport:{width:w,height:h}});
    const p=await ctx.newPage();
    await p.goto(base+'/?skip=1',{waitUntil:'networkidle'});
    await p.waitForTimeout(3000);
    const rej=p.getByRole('button',{name:'Reject'}); if(await rej.count()) await rej.first().click().catch(()=>{});
    await p.waitForTimeout(1000);
    const res=await p.evaluate(async()=>{
      const H=innerHeight; const lgo=document.querySelector('#hello .lgo'), lo=document.querySelector('.lo');
      const frames=[]; const frame=()=>new Promise(r=>requestAnimationFrame(r));
      const rect=(e)=>{const r=e.getBoundingClientRect();return {l:r.left,t:r.top,w:r.width,h:r.height}};
      const box=()=>{
        const hero=getComputedStyle(lgo).visibility!=='hidden';
        const parts=hero?[lgo.querySelector('.m'),lgo.querySelector('.w')]:[lo.querySelector('.mk'),lo.querySelector('.wm img')];
        const rs=parts.map(rect); const L=Math.min(...rs.map(r=>r.l)),R=Math.max(...rs.map(r=>r.l+r.w)),T=Math.min(...rs.map(r=>r.t)),B=Math.max(...rs.map(r=>r.t+r.h));
        return {src:hero?'hero':'nav',l:+L.toFixed(2),t:+T.toFixed(2),w:+(R-L).toFixed(2),h:+(B-T).toFixed(2),sy:Math.round(scrollY)};
      };
      const target=H*0.6, steps=90;
      for(let i=0;i<=steps;i++){scrollTo(0,target*i/steps);await frame();await frame();frames.push(box());}
      return frames;
    });
    const flip=res.findIndex((f,i)=>i>0&&f.src!==res[i-1].src);
    const a=res[flip-1], c=res[flip];
    const j={dl:+(c.l-a.l).toFixed(2),dt:+(c.t-a.t).toFixed(2),dw:+(c.w-a.w).toFixed(2),dh:+(c.h-a.h).toFixed(2)};
    console.log(n,'hand off at frame',flip,JSON.stringify(j),'| frame before',JSON.stringify(a),'| frame after',JSON.stringify(c));
    console.log('  last 10 frames, top edge y / height:',res.slice(Math.max(0,flip-9),flip+1).map(f=>f.src[0]+':'+f.t+'/'+f.h).join('  '));
    all[n]={flip,j,frames:res};
    await ctx.close();
  }
  require('fs').writeFileSync(process.env.OUT||'dock-desktop.json',JSON.stringify(all));
  await b.close();
})();
