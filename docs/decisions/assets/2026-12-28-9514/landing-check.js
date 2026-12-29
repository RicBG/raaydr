/* eslint-disable @typescript-eslint/no-require-imports, @typescript-eslint/no-unused-vars -- a standalone Node script run by hand with the global Playwright, not part of the app */
/*
 * Row 9500 (from row 9464's harness): the lockup now sits at 27% of the visible height on a phone; does the opening still land on the hero's mark, and where does the lockup settle?
 * Run from the repo root against a local `next build && next start`:
 *   PLAYWRIGHT_BROWSERS_PATH=<dir with webkit> BASE=http://localhost:3100 OUT=<dir> SCENARIO=normal node landing-check.js
 * Playwright is not a dependency of this repo; this uses the global one.
 * Every animation frame is recorded inside the page (rAF), and a screenshot is taken every 250 ms on its own loop.
 * DESKTOP=1 runs one 1440x900 desktop profile instead (words are not gated on landing there, so `framesWithWordsLiftingEarly` is expected to be non-zero).
 * SCENARIO=normal | slowfont (fonts arrive 6 s late) | toolbars (the viewport loses 150px of height at 2 s) | slowboth (fonts 6 s, scripts 1.5 s late)
 * Passes when, on every frame: the opening's word box and mark box are within 2px of the hero's once the mark has landed; the cover
 * (and so the words) has not begun to lift before that; and the hero does not move between the last opening frame and the first
 * frame after it.
 */
const {webkit,devices}=require('playwright');
const fs=require('fs');
const base=process.env.BASE||'http://localhost:3100';
const outDir=process.env.OUT||'.';
const scenario=process.env.SCENARIO||'normal';
const PROFILES=process.env.DESKTOP?{'Desktop-1440x900':{viewport:{width:1440,height:900},deviceScaleFactor:1}}:{
  'iPhone15ProMax-430x932':{...devices['iPhone 15 Pro Max'],viewport:{width:430,height:932}},
  'iPhone15-393x852':{...devices['iPhone 15'],viewport:{width:393,height:852}},
  'iPhone-390x844':{...devices['iPhone 15'],viewport:{width:390,height:844}},
  'iPhone-440x956':{...devices['iPhone 15 Pro Max'],viewport:{width:440,height:956}},
};
const recorder=()=>{
  window.__rec=[];window.__snap={};
  const R=e=>{if(!e)return null;const b=e.getBoundingClientRect();return [b.left,b.top,b.width,b.height]};
  /* the exact frame the opening reports landing and finishing on: this listener is registered before the page's own, so it reads the DOM as the opening left it */
  addEventListener('message',ev=>{
    if(ev.data!=='rd:landed'&&ev.data!=='rd:done')return;
    const fr=document.querySelector('#op');let ow=null,T=null;
    try{ow=R(fr.contentDocument.querySelector('.wm'));T=fr.contentWindow.T?[fr.contentWindow.T.dx,fr.contentWindow.T.ms]:null}catch(e){}
    const cv=document.getElementById('cv');
    window.__snap[ev.data]={t:Math.round(performance.now()-t0),ow,T,hw:R(document.querySelector('#hello .lgo .w')),hm:R(document.querySelector('#hello .lgo .m')),cover:cv?+getComputedStyle(cv).opacity:null};
  });
  const t0=performance.now();
  const loop=()=>{
    const root=document.querySelector('.sv2');
    if(root){
      const fr=document.querySelector('#op');
      let ow=null,T=null,fin=false;
      try{ow=R(fr.contentDocument.querySelector('.wm'));T=fr.contentWindow.T?[fr.contentWindow.T.dx,fr.contentWindow.T.ms]:null;fin=!!fr.contentWindow.fin}catch(e){}
      const cv=document.getElementById('cv');
      const cls=root.className;
      window.__rec.push({fin,t:Math.round(performance.now()-t0),hw:R(document.querySelector('#hello .lgo .w')),hm:R(document.querySelector('#hello .lgo .m')),ow,T,cover:cv?+getComputedStyle(cv).opacity:null,on:/\bon\b/.test(cls),land:/\bland\b/.test(cls),op:!!fr,fonts:document.fonts.status});
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
};
(async()=>{
  const b=await webkit.launch();
  const result={scenario,profiles:{}};
  let failed=false;
  for(const [name,prof] of Object.entries(PROFILES)){
    const ctx=await b.newContext({...prof});
    await ctx.addInitScript(recorder);
    const p=await ctx.newPage();
    if(scenario==='slowfont'||scenario==='slowboth') await p.route(/\.woff2?(\?|$)/,async r=>{await new Promise(s=>setTimeout(s,6000));r.continue()});
    if(scenario==='slowboth') await p.route(/_next\/static\/.*\.js/,async r=>{await new Promise(s=>setTimeout(s,1500));r.continue()});
    await p.goto(base+'/?opening=1',{waitUntil:'commit'});
    const t0=Date.now();let k=0;let shrunk=false;
    while(Date.now()-t0<17000){
      const t=Date.now()-t0;
      if(scenario==='toolbars'&&!shrunk&&t>2000){shrunk=true;const v=prof.viewport;await p.setViewportSize({width:v.width,height:v.height-150})}
      const done=await p.evaluate(()=>{const r=window.__rec;return r.length>0&&r[r.length-1].on&&r.filter(x=>x.on).length>20}).catch(()=>false);
      await p.screenshot({path:`${outDir}/${scenario}-${name}-${String(k).padStart(3,'0')}.jpg`,type:'jpeg',quality:55}).catch(()=>{});
      k++;
      if(done)break;
      await p.waitForTimeout(250);
    }
    const rows=await p.evaluate(()=>window.__rec);
    const mk=(r)=>{const m=r.hm,side=Math.min(m[2],m[3]);return {x:m[0]+(m[2]-side)/2,y:m[1]+(m[3]-side)/2,w:side}};
    const om=(r)=>{const [dx,ms]=r.T;const w=r.ow[2];return {x:r.ow[0]-dx*w,y:r.ow[1]+r.ow[3]/2-ms*w/2,w:ms*w}};
    const dist=(r)=>{const m=mk(r),o=om(r);return Math.max(Math.abs(r.ow[0]-r.hw[0]),Math.abs(r.ow[1]-r.hw[1]),Math.abs(r.ow[2]-r.hw[2]),Math.abs(o.x-m.x),Math.abs(o.y-m.y),Math.abs(o.w-m.w))};
    const withOp=rows.filter(r=>r.op&&r.ow&&r.T&&r.hw&&r.hm);
    /* the opening's piece ends within about 30 ms of the mark landing, so `land` and the opening being removed can fall in one frame: the last opening frame stands in for the landing frame */
    const snap=await p.evaluate(()=>window.__snap);
    const landRow=snap['rd:landed'];
    const lastOp=snap['rd:done'];
    const firstOn=rows.find(r=>r.on&&r.hw);
    const c={};
    c.frames=rows.length;
    c.boxGapAtLandedMessagePx=landRow?+dist(landRow).toFixed(2):null;
    c.boxGapAtDoneMessagePx=lastOp?+dist(lastOp).toFixed(2):null;
    /* the opening's last settled frame (its piece has finished, so it is static unless the target moves) against the hero on the first frame after it is removed */
    const settled=withOp.filter(r=>r.fin);const lastSettled=settled[settled.length-1]||lastOp;
    c.heroMovedAcrossHandoverPx=(lastSettled&&firstOn)?+Math.max(Math.abs(lastSettled.ow[0]-firstOn.hw[0]),Math.abs(lastSettled.ow[1]-firstOn.hw[1]),Math.abs(lastSettled.ow[2]-firstOn.hw[2])).toFixed(2):null;
    c.framesWithWordsLiftingEarly=withOp.filter(r=>r.cover!==null&&r.cover<0.999&&dist(r)>2).length+(landRow&&landRow.cover<0.999?1:0);
    /* where the lockup settled: its centre line (the mark and the wordmark share it) as a share of the visible height, and the gaps either side */
    const lk=await p.evaluate(()=>{const R=e=>e.getBoundingClientRect();const w=R(document.querySelector('#hello .lgo .w')),m=R(document.querySelector('#hello .lgo .m')),h=R(document.querySelector('#hello h1')),nav=document.querySelector('nav, header, .nv');const top=Math.min(w.top,m.top),bot=Math.max(w.bottom,m.bottom);return {innerH:innerHeight,svh:document.documentElement.clientHeight,wordW:w.width,wordShareOfScreenW:w.width/innerWidth,centreY:(top+bot)/2,centreShare:((top+bot)/2)/innerHeight,lockupTop:top,lockupBottom:bot,headlineTop:h.top,h1:[h.left,h.top,h.width,h.height]}});
    c.lockup=lk;
    await p.screenshot({path:`${outDir}/settled-${name}.png`});
    c.landedAt=landRow?landRow.t:null;c.doneAt=lastOp?lastOp.t:null;c.openingGoneAt=firstOn?firstOn.t:null;
    c.pass=c.boxGapAtLandedMessagePx!==null&&c.boxGapAtLandedMessagePx<=2&&c.boxGapAtDoneMessagePx!==null&&c.boxGapAtDoneMessagePx<=2&&c.heroMovedAcrossHandoverPx<=2&&c.framesWithWordsLiftingEarly===0;
    if(!c.pass)failed=true;
    result.profiles[name]={checks:c,snap,viewport:prof.viewport,frames:rows.filter((r,i)=>i%6===0||r.land&&!rows[i-1].land).map(r=>({t:r.t,on:r.on,land:r.land,cover:r.cover,fonts:r.fonts,ow:r.ow&&r.ow.map(n=>+n.toFixed(1)),hw:r.hw&&r.hw.map(n=>+n.toFixed(1)),hm:r.hm&&r.hm.map(n=>+n.toFixed(1))}))};
    console.log(scenario,name,JSON.stringify(c));
    await ctx.close();
  }
  fs.writeFileSync(`${outDir}/${scenario}-result.json`,JSON.stringify(result,null,1));
  await b.close();
  process.exit(failed?1:0);
})();
