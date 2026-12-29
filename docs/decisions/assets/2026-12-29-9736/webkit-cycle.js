/*
 * ROW 9736: cycle Home, Listeners, Artists, Tastemakers, Producers by client side links in WEBKIT with the iPhone 13 profile, scroll each
 * page to the bottom and back, and measure what iOS kills a tab for.
 *   PLAYWRIGHT_BROWSERS_PATH=<where webkit is> node webkit-cycle.js <baseUrl> [laps=30] [out.jsonl]
 * Per hop: console errors, page crashes, video elements (in the page and left behind after leaving it: not paused, or still holding a
 * src), decoded image bytes (naturalWidth x naturalHeight x 4 of every loaded img), the largest image, elements carrying will-change,
 * backdrop-filter or filter: blur, live WebGL contexts, canvases, and the resident memory of the WebKit processes (WebKit has no
 * performance.memory, so this is the process table: WebContent plus GPU plus Networking, in MB).
 * Software rendered WebKit on Linux: it counts exactly and cannot say what a real iPhone's memory limit is.
 */
/* eslint-disable-next-line @typescript-eslint/no-require-imports -- a plain node script, run by hand */
const { webkit, devices } = require("playwright");
/* eslint-disable-next-line @typescript-eslint/no-require-imports -- a plain node script, run by hand */
const { execSync } = require("child_process");
/* eslint-disable-next-line @typescript-eslint/no-require-imports -- a plain node script, run by hand */
const fs = require("fs");

const [base, lapsArg = "30", out] = process.argv.slice(2);
const LAPS = Number(lapsArg);
const ALL = {
  Home: "/",
  Listeners: "/for-listeners",
  Artists: "/artists",
  Tastemakers: "/tastemakers",
  Producers: "/producers",
};
/* PAGES=Home,Listeners limits the cycle to those pages, in that order; RSS_CAP stops the run before the machine does */
const PAGES = (process.env.PAGES || Object.keys(ALL).join(",")).split(",").map((n) => [n, ALL[n]]);
const RSS_CAP = Number(process.env.RSS_CAP || 5200);

const TRACK = () => {
  /* how many times the page asked the browser for a view transition (the route animation) */
  window.__vt = 0;
  if (document.startViewTransition) {
    const origVT = Document.prototype.startViewTransition;
    Document.prototype.startViewTransition = function (...a) {
      window.__vt++;
      return origVT.apply(this, a);
    };
  }
  /* weak references: the tracker must not be what keeps a video or a context alive, or the numbers measure the tracker */
  const gls = (window.__gl = []);
  const vids = (window.__vids = []);
  const origCtx = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
    const ctx = origCtx.call(this, type, ...rest);
    if (ctx && /webgl/.test(String(type)) && !gls.some((w) => w.deref() === ctx)) gls.push(new WeakRef(ctx));
    return ctx;
  };
  const origCreate = Document.prototype.createElement;
  Document.prototype.createElement = function (tag, ...rest) {
    const el = origCreate.call(this, tag, ...rest);
    if (String(tag).toLowerCase() === "video") vids.push(new WeakRef(el));
    return el;
  };
};

const PAGE_STATS = () => {
  const vids = (window.__vids || []).map((w) => w.deref()).filter(Boolean);
  const live = vids.filter((v) => v.isConnected);
  const gone = vids.filter((v) => !v.isConnected);
  const imgs = [...document.images].filter((i) => i.complete && i.naturalWidth);
  let total = 0;
  let largest = { px: 0, src: "" };
  for (const i of imgs) {
    const px = i.naturalWidth * i.naturalHeight;
    total += px * 4;
    if (px > largest.px) largest = { px, src: i.currentSrc.split("/").slice(-2).join("/"), w: i.naturalWidth, h: i.naturalHeight };
  }
  let willChange = 0;
  let backdrop = 0;
  let blur = 0;
  for (const el of document.querySelectorAll("*")) {
    const cs = getComputedStyle(el);
    if (cs.willChange && cs.willChange !== "auto") willChange++;
    const bf = cs.backdropFilter || cs.webkitBackdropFilter;
    if (bf && bf !== "none") backdrop++;
    if (cs.filter && cs.filter.includes("blur")) blur++;
  }
  return {
    videos: live.length,
    videosPlaying: live.filter((v) => !v.paused && !v.ended).length,
    videosWithSrc: live.filter((v) => v.getAttribute("src") || v.currentSrc).length,
    /* videos of pages already left that are STILL ALIVE (not collected), still playing or still holding a source: the decoder was not given back */
    leftBehind: gone.length,
    leftBehindPlaying: gone.filter((v) => !v.paused && !v.ended).length,
    leftBehindHoldingSrc: gone.filter((v) => v.getAttribute("src") || v.currentSrc).length,
    /* the attribute alone: \`releaseVideo\` removes it; this WebKit build keeps \`currentSrc\` on a detached element after \`load()\` */
    leftBehindWithSrcAttr: gone.filter((v) => v.getAttribute("src")).length,
    imgs: imgs.length,
    decodedImageMB: Math.round(total / 1048576 * 10) / 10,
    largestImage: largest,
    willChange,
    backdropFilter: backdrop,
    blurFilter: blur,
    canvases: document.querySelectorAll("canvas").length,
    glLive: (window.__gl || []).map((w) => w.deref()).filter((g) => g && !g.isContextLost()).length,
    glCreated: (window.__gl || []).length,
    domNodes: document.getElementsByTagName("*").length,
    viewTransitions: window.__vt || 0,
  };
};

function procs() {
  return execSync("ps -eo rss,comm,args --sort=-rss | head -8", { encoding: "utf8" });
}

function rssMB() {
  try {
    const rows = execSync("ps -eo rss,args", { encoding: "utf8" }).split("\n");
    let kb = 0;
    for (const r of rows) if (/WebKit(WebProcess|GPUProcess|NetworkProcess)|WebContent|pw_run|webkit-2359/i.test(r) && !/node |ps -eo/.test(r)) kb += Number(r.trim().split(/\s+/)[0]) || 0;
    return Math.round(kb / 1024);
  } catch {
    return null;
  }
}

(async () => {
  const browser = await webkit.launch();
  const ctx = await browser.newContext({ ...devices["iPhone 13"] });
  await ctx.addInitScript(TRACK);
  /* NO_VT=1 removes the View Transitions API before the page starts, to measure what the route animation costs */
  if (process.env.NO_VT) await ctx.addInitScript(() => { Document.prototype.startViewTransition = undefined; });
  const page = await ctx.newPage();
  const errors = [];
  const crashes = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push("console: " + m.text().slice(0, 200));
  });
  page.on("crash", () => crashes.push(Date.now()));

  await page.goto(base + "/", { waitUntil: "load" });
  await page.waitForTimeout(3000);
  console.log(procs().split("\n").map((l) => l.slice(0, 120)).join("\n"));
  const rows = [];
  let failedHops = 0;
  let hop = 0;
  const sink = out ? fs.createWriteStream(out) : null;
  for (let lap = 1; lap <= LAPS; lap++) {
    for (const [name, path] of PAGES) {
      hop++;
      if (hop > 1 || path !== "/") {
        const ok = await page.evaluate((p) => {
          const links = [...document.querySelectorAll(`a[href="${p}"]`)];
          const a = links.find((l) => l.getClientRects().length) || links[0];
          if (!a) return false;
          a.click();
          return true;
        }, path);
        if (!ok) {
          failedHops++;
          await page.goto(base + path, { waitUntil: "load" });
        }
        await page.waitForFunction((p) => location.pathname === p && document.querySelector("h1, h2"), path, { timeout: 15000 }).catch(() => failedHops++);
      }
      await page.waitForTimeout(800);
      /* scroll to the bottom in steps and back, as a thumb does, so lazy media loads */
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y <= height; y += 600) {
        await page.evaluate((v) => window.scrollTo(0, v), y);
        await page.waitForTimeout(60);
      }
      const stats = await page.evaluate(PAGE_STATS);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(200);
      const row = { hop, lap, page: name, height, rssMB: rssMB(), ...stats, errors: errors.length, crashes: crashes.length };
      rows.push(row);
      if (sink) sink.write(JSON.stringify(row) + "\n");
      if (hop <= 5 || hop % 25 === 0) console.log(JSON.stringify(row));
      if (row.rssMB && row.rssMB > RSS_CAP) {
        console.log("STOPPED: resident memory passed the cap at hop " + hop);
        lap = LAPS + 1;
        break;
      }
    }
  }
  const lap1 = rows.slice(0, PAGES.length);
  const stoppedEarly = rows.length < LAPS * PAGES.length;
  const last = rows.slice(-PAGES.length);
  const sum = (a, k) => a.reduce((s, r) => s + (r[k] || 0), 0);
  const max = (a, k) => Math.max(...a.map((r) => r[k] || 0));
  console.log(
    JSON.stringify({
      summary: {
        pages: PAGES.map((p) => p[0]).join(","),
        hops: rows.length,
        stoppedEarly,
        failedHops,
        crashes: crashes.length,
        errors: errors.length,
        firstErrors: [...new Set(errors)].slice(0, 5), errorCounts: Object.entries(errors.reduce((a,e)=>{const k=e.replace(/localhost:\d+/g,"").slice(0,90);a[k]=(a[k]||0)+1;return a},{})).sort((a,b)=>b[1]-a[1]),
        rssFirstLapMax: max(lap1, "rssMB"),
        rssLastLapMax: max(last, "rssMB"),
        peakRss: max(rows, "rssMB"),
        peakGlLive: max(rows, "glLive"),
        peakVideosInPage: max(rows, "videos"),
        leftBehindEnd: last[last.length - 1].leftBehind,
        leftBehindPlayingEnd: last[last.length - 1].leftBehindPlaying,
        leftBehindHoldingSrcEnd: last[last.length - 1].leftBehindHoldingSrc,
        leftBehindWithSrcAttrEnd: last[last.length - 1].leftBehindWithSrcAttr,
        peakDecodedImageMB: max(rows, "decodedImageMB"),
        peakWillChange: max(rows, "willChange"),
        peakBackdrop: max(rows, "backdropFilter"),
        peakBlur: max(rows, "blurFilter"),
        peakCanvases: max(rows, "canvases"),
        peakDomNodes: max(rows, "domNodes"),
        viewTransitionsStarted: last[last.length - 1].viewTransitions,
        perPageLastLap: last.map((r) => ({ page: r.page, videos: r.videos, playing: r.videosPlaying, decodedMB: r.decodedImageMB, largest: r.largestImage, wc: r.willChange, bf: r.backdropFilter, blur: r.blurFilter, canvases: r.canvases })),
      },
    }),
  );
  if (sink) sink.end();
  void sum;
  await browser.close();
})();
