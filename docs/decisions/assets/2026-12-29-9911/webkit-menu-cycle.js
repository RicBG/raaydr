/*
 * ROW 9911: the same lap as webkit-cycle.js, but every page change goes THROUGH THE PHONE MENU (open it, tap the link), which is how
 * Ric navigates on a phone and the path the carried menu and the page arrival run on. WebKit, iPhone 13 profile.
 *   PLAYWRIGHT_BROWSERS_PATH=<where webkit is> node webkit-menu-cycle.js <baseUrl> [laps=30] [out.jsonl]
 * Per hop: the menu's state after the hop (it must be closed, with no clip-path), the resident memory of the WebKit processes, console
 * errors and page crashes.
 */
/* eslint-disable-next-line @typescript-eslint/no-require-imports -- a plain node script, run by hand */
const { webkit, devices } = require("playwright");
/* eslint-disable-next-line @typescript-eslint/no-require-imports -- a plain node script, run by hand */
const { execSync } = require("child_process");
/* eslint-disable-next-line @typescript-eslint/no-require-imports -- a plain node script, run by hand */
const fs = require("fs");

const [base, lapsArg = "30", out] = process.argv.slice(2);
const LAPS = Number(lapsArg);
const PAGES = [
  ["Home", "/", "Home"],
  ["Listeners", "/for-listeners", "I’m a listener"],
  ["Artists", "/artists", "I’m an artist"],
  ["Tastemakers", "/tastemakers", "I’m a tastemaker"],
  ["Producers", "/producers", "I’m a producer"],
];
function rssMB() {
  const rows = execSync("ps -eo rss,args", { encoding: "utf8" }).split("\n");
  let kb = 0;
  for (const r of rows) if (/WebKit(WebProcess|GPUProcess|NetworkProcess)|WebContent|pw_run|webkit-2359/i.test(r) && !/node |ps -eo/.test(r)) kb += Number(r.trim().split(/\s+/)[0]) || 0;
  return Math.round(kb / 1024);
}
(async () => {
  const browser = await webkit.launch();
  const ctx = await browser.newContext({ ...devices["iPhone 13"] });
  const page = await ctx.newPage();
  const errors = [];
  let crashes = 0;
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 160)));
  page.on("crash", () => crashes++);
  await page.goto(base + "/", { waitUntil: "load" });
  await page.waitForTimeout(3000);
  const sink = out ? fs.createWriteStream(out) : null;
  const rows = [];
  let stuck = 0;
  let hop = 0;
  for (let lap = 1; lap <= LAPS; lap++) {
    for (const [name, path, label] of PAGES) {
      hop++;
      if (new URL(page.url()).pathname !== path) {
        await page.tap("#mb");
        await page.waitForTimeout(500);
        await page.getByRole("dialog").getByText(label, { exact: true }).tap();
        await page.waitForFunction((p) => location.pathname === p, path, { timeout: 15000 }).catch(() => stuck++);
        await page.waitForTimeout(1600);
      }
      const menu = await page.evaluate(() => {
        const m = document.querySelector("#menu");
        const cs = m && getComputedStyle(m);
        return { menuOpen: !!m && m.classList.contains("o"), menuOpacity: cs ? cs.opacity : null, clip: cs ? cs.clipPath : null, arrive: !!document.querySelector("main.page-arrive") };
      });
      const row = { hop, lap, page: name, rssMB: rssMB(), ...menu, errors: errors.length, crashes };
      rows.push(row);
      if (sink) sink.write(JSON.stringify(row) + "\n");
      if (hop <= 5 || hop % 25 === 0) console.log(JSON.stringify(row));
    }
  }
  const lap1 = rows.slice(0, PAGES.length);
  const last = rows.slice(-PAGES.length);
  const max = (a, k) => Math.max(...a.map((r) => r[k] || 0));
  console.log(
    JSON.stringify({
      summary: {
        hops: rows.length,
        stuckHops: stuck,
        crashes,
        errors: errors.length,
        errorKinds: [...new Set(errors.map((e) => e.slice(0, 90)))].slice(0, 6),
        menuLeftOpenAfterAHop: rows.filter((r) => r.menuOpen).length,
        menuLeftWithClipPath: rows.filter((r) => r.clip && r.clip !== "none").length,
        rssFirstLapMax: max(lap1, "rssMB"),
        rssLastLapMax: max(last, "rssMB"),
        peakRss: max(rows, "rssMB"),
      },
    }),
  );
  if (sink) sink.end();
  await browser.close();
})();
