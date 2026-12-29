import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/* ROW 9911, Ric's phone pass on live raaydr.com (29 December 2026, 18:47). One assertion per item a string or a stylesheet can carry. */
const read = (p: string) => readFileSync(p, "utf8");

describe("row 9911: Ric's phone pass", () => {
  it("item 1: the hero is three beats, one sentence each, in order, and the last stays up", () => {
    const home = read("components/site-v2/SiteHome.tsx");
    const block = home.slice(home.indexOf("const HELLO_FX"), home.indexOf("/* a rectangle read off the page"));
    const texts = [...block.matchAll(/text: "([^"]+)"/g)].map((m) => m[1]);
    expect(texts).toEqual(["Streaming is broken.", "So we fixed it.", "Now everyone wins."]);
    const ks = [...block.matchAll(/k: \[([^\]]+)\]/g)].map((m) => m[1].split(",").map(Number));
    expect(ks).toHaveLength(3);
    for (const k of ks) expect(k.slice(0, 2).every((n, i, a) => i === 0 || n > a[i - 1])).toBe(true);
    /* each line is fully out before the next one starts to come in, so two lines are never on screen together */
    expect(ks[0][3]).toBeLessThanOrEqual(ks[1][0]);
    expect(ks[1][3]).toBeLessThanOrEqual(ks[2][0]);
    /* the last line is never taken out by the scroll */
    expect(ks[2][2]).toBeGreaterThanOrEqual(1);
  });

  it("item 2: the close and open buttons' ring is the button's own shadow, keyboard focus only, and a tap shows none", () => {
    const css = read("components/site-v2/site-v2.css");
    expect(css).toContain("#mb:focus-visible,#mx:focus-visible{outline:none;box-shadow:0 0 0 3px var(--cy)}");
    expect(css).toContain("#mb:focus:not(:focus-visible),#mx:focus:not(:focus-visible){outline:none;box-shadow:none}");
    expect(read("app/globals.css")).not.toContain("outline-offset: 3px;\n  border-radius: 2px;");
    const nav = read("components/site-v2/SiteNav.tsx");
    expect(nav).toContain('modality.current !== "key"');
  });

  it("item 3: the menu holds no clip-path at rest and closes by opacity alone", () => {
    const css = read("components/site-v2/site-v2.css");
    const rule = css.slice(css.indexOf("#menu{position:fixed"), css.indexOf("#menu.o.q{animation:none}"));
    /* the keyframes sit at the top level, because a @keyframes nested under `.sv2` is dropped by the compiler */
    expect(css.indexOf("@keyframes sv2-menu-in")).toBeLessThan(css.indexOf(".sv2{"));
    expect(rule).toContain("opacity:0;visibility:hidden");
    expect(rule).toContain("transition:opacity .22s ease-out,visibility 0s .22s");
    const closed = rule.split("\n")[0];
    expect(closed).not.toContain("clip-path");
    expect(css).toContain("#menu.o.q{animation:none}");
  });

  it("item 4: a tap on a menu link keeps the menu up until the new page is in, and the page rises as the menu fades", () => {
    const nav = read("components/site-v2/SiteNav.tsx");
    expect(nav).toContain("let carriedAt = 0;");
    expect(nav).toContain("onClick={hop(p.href)}");
    expect(nav).toContain("if (open && hopIsFresh()) settle();");
    expect(nav).toContain("window.setTimeout(() => {\n      carriedAt = 0;\n      setOpen(false);\n    }, HOLD_MS);");
    const globals = read("app/globals.css");
    expect(globals).toContain("translateY(20px)");
    expect(globals).toContain("320ms");
  });

  it("keeps the phone free of the View Transitions API", () => {
    expect(read("components/RouteTransition.tsx")).toContain('default={phone ? "none" : "auto"}');
    expect(read("components/PageArrival.tsx")).not.toMatch(/startViewTransition/);
  });
});
