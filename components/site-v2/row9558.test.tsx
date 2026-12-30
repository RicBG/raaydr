import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import HowItWorksPage from "./shared/HowItWorksPage";
import { WHO_PANELS } from "./whoPanels";
import { socialAccounts } from "@/lib/socials";

/* Row 9558 (Ric, 28 December, desktop review). One file for the checks that guard each item, so a later change cannot quietly undo one. */
const root = join(import.meta.dirname, "..", "..");
const read = (p: string) => readFileSync(join(root, p), "utf8");

describe("row 9558 item 1: the keyline is on every audience, in its own colour", () => {
  const css = read("components/site-v2/site-v2.css");
  it("draws the keyline from each figure's own colour, on the home panels and in the menu", () => {
    expect(css).toMatch(/#who \.pn \.sl,\.dd>\.mxw a img\.sv\{filter:drop-shadow\(var\(--tk\) 0 0 var\(--c\)\)/);
    expect(css).not.toContain('data-who="tastemakers"] .sl');
  });
});

describe("row 9558 item 2: the menu's producers is the man in the cap", () => {
  const nav = read("components/site-v2/SiteNav.tsx");
  it("uses its own figure for producers and keeps s14 for songwriters", () => {
    expect(nav).toMatch(/href: "\/producers"[^\n]*sil: "s14cap"/);
    expect(nav).toMatch(/href: "\/songwriters"[^\n]*sil: "s14"/);
    expect(existsSync(join(root, "public/site-v2/img/s14cap.webp"))).toBe(true);
  });
});

describe("row 9558 item 3: the join pills wear their audience's colour in every state", () => {
  const css = read("components/WaitlistForm.module.css");
  const form = read("components/WaitlistForm.tsx");
  it("reads the colours from the Who it's for panels", () => {
    expect(form).toContain("WHO_PANELS");
    expect(form).toContain('"--aud"');
  });
  it("styles hover, pressed, focus visible and selected from --aud, and the dark theme cannot turn a selected pill white", () => {
    for (const rule of [".segment:hover", ".segment:active", ".segment:has(input:focus-visible)", ".segmentOn"]) expect(css).toContain(rule);
    expect(css).toMatch(/\.dark \.segmentOn:hover \{[^}]*var\(--aud\)/);
    expect(css).not.toMatch(/\.dark \.segmentOn \{\s*background: var\(--canvas\)/);
  });
});

describe("row 9558 item 4: the Apply note has air", () => {
  it("spaces the note from the Apply button and no longer dims the button", () => {
    const css = read("components/WaitlistForm.module.css");
    expect(css).toMatch(/div\.note \{[^}]*gap: 18px;[^}]*opacity: 1;/);
    expect(read("components/site-v2/audience/audience.css")).toContain(".sv2a #join .ja{gap:28px");
  });
});

describe("row 9558 item 5: Threads and LinkedIn sit beside Instagram and TikTok", () => {
  it("lists all five, with Ric's two addresses", () => {
    const hrefs = socialAccounts.map((a) => a.href);
    expect(socialAccounts.map((a) => a.label)).toEqual(["Instagram", "Threads", "TikTok", "LinkedIn", "YouTube"]);
    expect(hrefs.some((h) => h.startsWith("https://www.threads.net/@raaydrmusicofficial"))).toBe(true);
    expect(hrefs.some((h) => h.startsWith("https://www.linkedin.com/company/135967092"))).toBe(true);
  });
});

describe("row 9558 item 7: How it works", () => {
  const html = renderToStaticMarkup(<HowItWorksPage />);
  const page = read("components/site-v2/shared/HowItWorksPage.tsx");

  it("is an audience switcher: four pills in the home page's colours, listeners first", () => {
    expect(html.match(/role="tab"/g)?.length).toBe(4);
    expect(html).toMatch(/id="hw-tab-listeners"[^>]*aria-selected="true"/);
    for (const id of ["listeners", "artists", "producers", "tastemakers"]) {
      expect(WHO_PANELS.some((p) => p.id === id)).toBe(true);
    }
    for (const p of WHO_PANELS) expect(html).toContain(p.c);
  });

  it("keeps every link out to the audience pages", () => {
    for (const href of ["/for-listeners", "/artists", "/producers", "/tastemakers"]) expect(html).toContain(`href="${href}"`);
  });

  it("carries the new steps and drops the two it replaced, and artists step 1 is Sign up and upload (row 9576)", () => {
    expect(html).toContain("Find your sound");
    expect(html).toContain("Know your fans");
    expect(html).toContain("Deeper analytics than you have had anywhere");
    expect(html).not.toContain("Sign up and play");
    expect(html).not.toContain("Credit everyone");
    expect(html).toContain("Sign up and upload");
    expect(html).toContain("Create your artist account and you\u2019re in. Upload your music, set your splits and share your link.");
    expect(html).not.toContain("Apply and upload");
  });

  it("swaps the three percentage cards for the receipt, then says what RAAYDR's share pays for in words", () => {
    expect(html).toContain("Step 1");
    expect(html).toContain("What is left splits three ways");
    expect(html).not.toContain("hw-bar");
    expect(html).toContain("What RAAYDR\u2019s share pays for");
    expect(html).toContain("Marketing");
    expect(html).toContain("Running and building the platform");
    expect(html).toContain("What that looks like");
    expect(html).toContain("Splits for everyone on the record");
  });

  it("has no dash of any kind in its words", () => {
    const text = html.replace(/<[^>]*>/g, " ");
    expect(text).not.toMatch(/[\u2013\u2014]/);
    expect(page).not.toMatch(/[\u2013\u2014]/);
  });
});

describe("row 9558 item 6: the About words", () => {
  const about = read("components/AboutContent.tsx");
  const people = read("components/AboutPeople.tsx");
  const words = about.replace(/^\s*(\/\*|\*|\/\/).*$/gm, "");

  it("has lost the split and the maths", () => {
    expect(existsSync(join(root, "components/AboutSplitCard.tsx"))).toBe(false);
    expect(about).not.toContain("SPLIT");
    expect(words).not.toMatch(/\b\d+(\.\d+)?\s?%/);
    expect(words).not.toMatch(/The split is simple/i);
    expect(words).not.toMatch(/pre-launch|launching soon|coming soon/i);
  });

  it("keeps the Day One paragraph as it was, and says RAAYDR is live", () => {
    expect(about).toContain("We\\u2019re launching in waves. The first ${siteConfig.pricing.dayOneCap} Day Ones back the first cohort");
    expect(about).toContain("and it is live");
  });

  it("has no dash of any kind and no 'not this, it is that' turn in its words", () => {
    expect(words).not.toMatch(/[\u2013\u2014]/);
    expect(words).not.toMatch(/isn['\u2019]t [^.]*\. It was|not a feature\. That|, not a relationship/);
  });

  it("draws the four groups from the home page's own list, each linking to its page", () => {
    expect(people).toContain("WHO_PANELS");
    expect(about).toContain("<AboutPeople />");
  });

  it("gives Follow the build the two new accounts", () => {
    expect(about).toContain("Threads");
    expect(about).toContain("LinkedIn");
  });
});

/* Row 9573 (Ric 28 December 14:42, with the three copy fixes of row 9571). */
describe("row 9573: copy fixes, the black About FAQ and the Radar filter", () => {
  const about = read("components/AboutContent.tsx");
  const howPage = renderToStaticMarkup(<HowItWorksPage />);

  it("About: the Why we built paragraph starts at 'We kept seeing the same things.' and the fans line says by name", () => {
    expect(about).toContain('"We kept seeing the same things.');
    expect(about).not.toContain("far too many gigs");
    expect(about).toContain("artists can see who is listening, by name for the fans who choose to show it");
  });

  it("How it works: the small print no longer says pre-launch and still says there is no measured average", () => {
    expect(howPage).not.toMatch(/pre-launch/i);
    expect(howPage).toContain("There is no measured average yet.");
  });

  it("the FAQ section is set back to a black ground with light type on the dark pages, and keeps its states", () => {
    const css = read("components/FaqAccordion.module.css");
    expect(css).toMatch(/:global\(main\.dk\) \.section \{[^}]*--canvas: #f5f2ec;[^}]*--ink: #15151a;/);
    for (const rule of [".trigger:hover .question", ".trigger:focus-visible", '.trigger[data-open="true"] .question']) expect(css).toContain(rule);
  });

  it("the Radar filter: the About tiles and the How it works photo cards both carry the site grain (row 9591: over the photo, under the type)", () => {
    const aboutCss = read("app/about/about.module.css");
    const pages = read("components/site-v2/shared/pages.css");
    expect(aboutCss).toMatch(/\.people a::before \{[^}]*\/site-v2\/img\/grain\.webp/);
    expect(pages).toMatch(/\.hw-pill::before\{[^}]*grain\.webp/);
    expect(pages).toMatch(/\.hw-pill\{[^}]*isolation:isolate/);
  });
});

describe("row 9591 items 1 to 5: the How it works tabs are photo cards", () => {
  const html = renderToStaticMarkup(<HowItWorksPage />);
  const css = read("components/site-v2/shared/pages.css");
  it("uses the four menu photos, with the I'm a line and the role, and no silhouette on the tabs or the stage", () => {
    for (const f of ["h_listeners", "h_singer", "h_credits", "h_tastemakers"]) {
      expect(html).toContain(`/site-v2/img/${f}.webp`);
      expect(existsSync(join(root, `public/site-v2/img/${f}.webp`))).toBe(true);
    }
    expect(html).toContain("I\u2019m an</em><b>Artist");
    expect(html).toContain("I\u2019m a</em><b>Listener");
    expect(html).not.toContain("hw-sil");
    expect(html).not.toContain("hw-tsil");
  });
  it("is black and white at rest, lifts on hover, full colour with an audience edge when selected, with a focus ring", () => {
    expect(css).toMatch(/\.hw-ph\{[^}]*grayscale\(1\)[^}]*brightness\(\.72\)/);
    expect(css).toMatch(/\.hw-pill:hover \.hw-ph\{[^}]*brightness\(\.95\)/);
    expect(css).toMatch(/\.hw-pill\[aria-selected=true\] \.hw-ph\{filter:none/);
    expect(css).toMatch(/\.hw-pill\[aria-selected=true\],[^{]*\{[^}]*inset 0 0 0 2px var\(--c\)/);
    expect(css).toMatch(/\.hw-pill:focus-visible\{outline:3px solid var\(--c\)/);
  });
  it("is four across on desktop and a snapping row of 132px cards on a phone", () => {
    expect(css).toMatch(/\.hw-pills\{display:grid;grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
    /* row 9618: shorter cards, 16:9 on a laptop, 4:3 on a tablet, 7:8 on a phone */
    expect(css).toMatch(/\.hw-pill\{position:relative;isolation:isolate;display:block;min-width:0;aspect-ratio:16\/9/);
    expect(css).toMatch(/@media\(max-width:1100px\)\{\.hw-pill\{aspect-ratio:4\/3\}\}/);
    expect(css).toMatch(/\.hw-pill\{flex:0 0 132px;aspect-ratio:7\/8\}/);
    expect(css).toContain("scroll-snap-type:x mandatory");
  });
});
