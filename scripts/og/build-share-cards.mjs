/**
 * Draws every share card (rows 9848 and 9850) into `public/og/`, 1200 by 630 JPEG.
 *
 *   node --experimental-strip-types scripts/og/build-share-cards.mjs [--only home,artists]
 *
 * NOT part of the site build and not a dependency of it: the cards are committed, so a page build draws nothing and a share costs the
 * page no speed. Run it when a card's words (`lib/shareCards.ts`) or a Pulse post's title or hero change. It needs `playwright` (the
 * Chromium in the dev container has it), and `curl` for a Pulse hero that lives on Unsplash.
 *
 * The drawing is the spec Ric signed off on row 9850, written once in `card()` below: ground #030306 under four radial gradients
 * blurred 8px (opacity .55 when there is a photo), grain tiled at 600px in overlay at .55, the mark 44px high and the wordmark 34px
 * high 16px apart at x 72 y 64, a photo on the right 700px (cover, focal point 50% 22%, saturate .9, faded in from the left edge to
 * solid at 45%, a shade up from the foot), and a text column at x 72 sitting 64px off the bottom edge.
 */
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const { SHARE_CARDS, pulseCardFile } = await import(pathToFileURL(join(root, "lib", "shareCards.ts")).href);

const only = (process.argv.find((a) => a.startsWith("--only=")) ?? "").slice(7).split(",").filter(Boolean);
const out = join(root, "public", "og");
mkdirSync(out, { recursive: true });
const scratch = mkdtempSync(join(tmpdir(), "og-"));
const file = (p) => pathToFileURL(join(root, "public", p)).href;

/* the Pulse posts: title and hero out of the frontmatter, the same two fields `lib/pulse.ts` reads */
function pulseCards() {
  const dir = join(root, "content", "pulse");
  return readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const fm = readFileSync(join(dir, f), "utf8").split("---")[1];
      const get = (k) => (fm.match(new RegExp(`^${k}:\\s*"?(.*?)"?\\s*$`, "m")) ?? [])[1] ?? "";
      const slug = get("slug");
      return { slug, card: { file: pulseCardFile(slug), eyebrow: "The blog", headline: [get("title")], photo: get("heroImage") || undefined } };
    });
}

/* a photo: a file under public/site-v2/img, a Pulse hero under public/, or a remote hero fetched once into the scratch folder */
function photoUrl(photo) {
  if (!photo) return "";
  if (/^https?:/.test(photo)) {
    const dest = join(scratch, `${createHash("sha1").update(photo).digest("hex")}.jpg`);
    if (!existsSync(dest)) execFileSync("curl", ["-sSL", "--fail", "-m", "60", "-o", dest, photo]);
    return pathToFileURL(dest).href;
  }
  if (photo.startsWith("/")) return file(photo.slice(1));
  return file(`site-v2/img/${photo}`);
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

function card(c) {
  const photo = photoUrl(c.photo);
  const home = c.size === "home";
  const wide = c.size === "wide";
  const big = home ? 150 : wide ? 96 : 72;
  return `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Clash;font-weight:600;src:url(${file("fonts/ClashDisplay-Semibold.woff2")})}
@font-face{font-family:General;font-weight:500;src:url(${file("fonts/GeneralSans-Medium.woff2")})}
@font-face{font-family:General;font-weight:400;src:url(${file("fonts/GeneralSans-Regular.woff2")})}
@font-face{font-family:SpaceM;font-weight:400;src:url(${file("fonts/SpaceMono-Regular.woff2")})}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1200px;height:630px;overflow:hidden;background:#030306}
.c{position:relative;width:1200px;height:630px;overflow:hidden;background:#030306;color:#EFEAE0}
.glow{position:absolute;inset:-40px;filter:blur(8px);${photo ? "opacity:.55;" : ""}background:
 radial-gradient(38% 60% at 34% 34%,rgba(70,60,255,.85),transparent 70%),
 radial-gradient(30% 50% at 48% 70%,rgba(214,36,159,.55),transparent 70%),
 radial-gradient(26% 44% at 58% 52%,rgba(63,200,214,.35),transparent 70%),
 radial-gradient(40% 55% at 62% 30%,rgba(124,77,255,.55),transparent 70%)}
.ph{position:absolute;right:0;top:0;width:700px;height:630px;overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 45%);mask-image:linear-gradient(90deg,transparent 0,#000 45%)}
.ph img{width:100%;height:100%;object-fit:cover;object-position:50% 22%;filter:saturate(.9);display:block}
.ph::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(3,3,6,.65),transparent 35%)}
.grain{position:absolute;inset:0;background:url(${file("site-v2/img/grain.webp")}) 0 0/600px;mix-blend-mode:overlay;opacity:.55}
.lock{position:absolute;left:72px;top:64px;display:flex;align-items:center;gap:16px}
.lock .m{height:44px;display:block}.lock .w{height:34px;display:block}
.col{position:absolute;left:72px;bottom:64px;width:${home || wide ? 1060 : 640}px}
.eb{font:400 20px/1 SpaceM,monospace;letter-spacing:.32em;color:#B9A8FF;text-transform:uppercase;margin-bottom:18px}
h1{font:600 ${big}px/${home ? ".9" : ".98"} Clash,sans-serif;letter-spacing:-.035em;color:#EFEAE0}
h1 span{display:block}
.sub{font:400 25px/1.3 General,sans-serif;color:rgba(239,234,224,.78);max-width:600px;margin-top:26px}
</style><div class="c"><div class="glow"></div>${photo ? `<div class="ph"><img src="${photo}" alt=""></div>` : ""}<div class="grain"></div>
<div class="lock"><img class="m" src="${file("site-v2/img/mark.svg")}" alt=""><img class="w" src="${file("site-v2/img/word.svg")}" alt=""></div>
<div class="col">${c.eyebrow ? `<div class="eb">${esc(c.eyebrow)}</div>` : ""}<h1>${c.headline.map((l) => `<span>${esc(l)}</span>`).join("")}</h1>${c.sub ? `<div class="sub">${esc(c.sub)}</div>` : ""}</div></div>`;
}

const jobs = [
  ...Object.values(SHARE_CARDS).map((c) => ({ id: c.file.replace(/\.jpg$/, ""), c })),
  ...pulseCards().map(({ slug, card: c }) => ({ id: `pulse-${slug}`, c })),
].filter((j) => !only.length || only.includes(j.id));

const browser = await chromium.launch({ args: ["--no-proxy-server"] });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
for (const { id, c } of jobs) {
  const html = join(scratch, `${id}.html`);
  writeFileSync(html, card(c));
  await page.goto(pathToFileURL(html).href, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  /* a long headline (a Pulse title) steps its size down until the text column clears the lock up above it; the spec size is the ceiling */
  const fit = await page.evaluate(() => {
    const col = document.querySelector(".col");
    const h = document.querySelector("h1");
    let px = parseFloat(getComputedStyle(h).fontSize);
    const limit = 630 - 64 - 120;
    while (col.offsetHeight > limit && px > 40) {
      px -= 2;
      h.style.fontSize = px + "px";
    }
    return { px, height: col.offsetHeight };
  });
  await page.screenshot({ path: join(out, `${id}.jpg`), type: "jpeg", quality: 86, clip: { x: 0, y: 0, width: 1200, height: 630 } });
  console.log(`${id}.jpg  headline ${fit.px}px  column ${fit.height}px`);
}
await browser.close();
