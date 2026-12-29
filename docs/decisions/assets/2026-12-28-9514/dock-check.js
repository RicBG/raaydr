/* eslint-disable @typescript-eslint/no-require-imports -- a standalone Node script run by hand with the global Playwright, not part of the app */
/* Row 9514: frames across the scroll dock. Records, every animation frame, the box of whichever logo is visible (hero lockup while it flies, nav logo after) and prints the largest single-frame jump.
 *   PLAYWRIGHT_BROWSERS_PATH=<dir with webkit> BASE=http://localhost:3100 OUT=<file> node dock.js */
const {webkit,devices}=require('playwright');
const base=process.env.BASE||'http://localhost:3100';
const P={'440x956':[440,956],'390x844':[390,844]};
(async()=>{
  const b=await webkit.launch();
  const all={};
  for(const [n,[w,h]] of Object.entries(P)){
    const ctx=await b.newContext({...devices['iPhone 15 Pro Max'],viewport:{width:w,height:h}});
    const p=await ctx.newPage();
    await p.goto(base+'/?skip=1',{waitUntil:'load'});
    await p.waitForTimeout(2500);
    const rej=p.getByRole('button',{name:'Reject'});
    if(await rej.count())await rej.first().click().catch(()=>{});
    await p.waitForTimeout(1000);
    const res=await p.evaluate(async()=>{
      const H=innerHeight;
      const lgo=document.querySelector('#hello .lgo'),lo=document.querySelector('.lo');
      const frames=[];
      const box=()=>{
        const vis=getComputedStyle(lgo).visibility!=='hidden'&&!document.querySelector('.sv2.lgofly,.lgofly')?false:getComputedStyle(lgo).visibility!=='hidden';
        const e=vis?lgo:lo;
        const m=e.querySelector('.m,.mk'),wd=e.querySelector('.w,img:last-child,svg:last-child');
        const rs=[...e.children].map(c=>c.getBoundingClientRect()).filter(r=>r.width>0);
        const L=Math.min(...rs.map(r=>r.left)),R=Math.max(...rs.map(r=>r.right));
        const T=Math.min(...rs.map(r=>r.top)),B=Math.max(...rs.map(r=>r.bottom));
        return {src:vis?'hero':'nav',cx:(L+R)/2,cy:(T+B)/2,w:R-L,h:B-T,sy:scrollY};
      };
      const frame=()=>new Promise(r=>requestAnimationFrame(r));
      const target=H*0.6, steps=70;
      for(let i=0;i<=steps;i++){scrollTo(0,target*i/steps);await frame();frames.push(box());}
      for(let i=steps;i>=0;i--){scrollTo(0,target*i/steps);await frame();frames.push(box());}
      return frames;
    });
    let worst={d:0};
    for(let i=1;i<res.length;i++){const a=res[i-1],c=res[i];
      // jump = movement beyond what the scroll step itself explains is not separable, so report raw centre and size change per frame
      const d=Math.hypot(c.cx-a.cx,c.cy-a.cy);const dw=Math.abs(c.w-a.w);
      if(d>worst.d)worst={d:+d.toFixed(2),dw:+dw.toFixed(2),i,from:a,to:c};}
    // handoff: first frame where src flips
    const flips=[];for(let i=1;i<res.length;i++)if(res[i].src!==res[i-1].src)flips.push({i,a:res[i-1],b:res[i],dx:+(res[i].cx-res[i-1].cx).toFixed(2),dy:+(res[i].cy-res[i-1].cy).toFixed(2),dw:+(res[i].w-res[i-1].w).toFixed(2),dh:+(res[i].h-res[i-1].h).toFixed(2)});
    all[n]={worst,flips,frames:res};
    console.log(n,'largest per-frame move',worst.d,'px (size change',worst.dw,')');
    for(const f of flips)console.log('  handoff at frame',f.i,'hero->nav' ,'dx',f.dx,'dy',f.dy,'dw',f.dw,'dh',f.dh,JSON.stringify(f.a),JSON.stringify(f.b));
    await ctx.close();
  }
  require('fs').writeFileSync(process.env.OUT||'dock.json',JSON.stringify(all));
  await b.close();
})();
