// Row 9736: proves the client beacon end to end on a production build. Run: node beacon-check.js http://localhost:3111
// The reports are the CLIENT_LOG lines in the server's log. Expect, in order: a `died` (a note from a tab that never said pagehide was
// seeded before the first load), an `error`, a `rejection`, a `pagehide` for each page left, and NO second `died` after a normal page change.
/* eslint-disable-next-line @typescript-eslint/no-require-imports -- a plain node script, run by hand */
const { chromium, devices } = require("playwright");
(async () => {
  const base = process.argv[2] || "http://localhost:3111";
  const b = await chromium.launch({ args: ["--no-proxy-server"] });
  const ctx = await b.newContext({ ...devices["iPhone 13"] });
  await ctx.addInitScript(() => {
    try {
      if (sessionStorage.getItem("seeded")) return;
      sessionStorage.setItem("seeded", "1");
      sessionStorage.setItem("raaydr.alive", JSON.stringify({ path: "/producers", pages: 7, up: 33, at: Date.now(), hidden: false }));
    } catch {}
  });
  const p = await ctx.newPage();
  await p.goto(base + "/", { waitUntil: "load" });
  await p.waitForTimeout(300);
  await p.evaluate(() => setTimeout(() => { throw new Error("beacon test error"); }, 10));
  await p.evaluate(() => { setTimeout(() => Promise.reject(new Error("beacon test rejection")), 10); });
  await p.waitForTimeout(500);
  await p.goto(base + "/about", { waitUntil: "load" });
  await p.waitForTimeout(600);
  await p.goto(base + "/artists", { waitUntil: "load" });
  await p.waitForTimeout(600);
  console.log("done");
  await b.close();
})();
