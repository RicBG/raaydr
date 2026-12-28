import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  hasAppMarker,
  isLegalOnlyPath,
  LEGAL_FULL_CHROME_ON_WEB,
  LEGAL_LINKS,
  LEGAL_ONLY_PATHS,
  showsLegalOnlyChrome,
  withAppMarker,
} from "./legalChrome";

const ROOT = join(__dirname, "..");
const read = (p: string) => readFileSync(join(ROOT, p), "utf8");

describe("legal only pages (row 7729)", () => {
  it("are Terms and Privacy, the two the ruling named, and Help, which the app opens the same way (row 9649)", () => {
    expect([...LEGAL_ONLY_PATHS]).toEqual(["/terms", "/privacy", "/help"]);
  });

  it("match with or without a trailing slash, and nothing else", () => {
    expect(isLegalOnlyPath("/terms")).toBe(true);
    expect(isLegalOnlyPath("/privacy/")).toBe(true);
    expect(isLegalOnlyPath("/cookies")).toBe(false);
    expect(isLegalOnlyPath("/website-terms")).toBe(false);
    expect(isLegalOnlyPath("/terms/x")).toBe(false);
    expect(isLegalOnlyPath("/")).toBe(false);
    expect(isLegalOnlyPath(null)).toBe(false);
  });

  it("the stand in header and footer link only to the four legal pages", () => {
    const src = read("components/LegalChrome.tsx");
    expect(src).not.toMatch(/href=["'`]/);
    expect(src).not.toMatch(/platformLoginUrl|ctaCopy|siteConfig|#waitlist|#join/);
    expect(LEGAL_LINKS.map((l) => l.href)).toEqual(["/terms", "/website-terms", "/privacy", "/cookies"]);
  });

  it("the layout swaps both header and footer on those pages", () => {
    const src = read("app/layout.tsx");
    expect(src).toContain("<ChromeGate legal={<LegalHeader />}>");
    expect(src).toContain("<ChromeGate legal={<LegalFooter />}>");
  });

  it.each(["terms", "privacy"])("the %s text links nowhere but the legal pages and mail (the words app.raaydr.com in terms are prose, approved text, not a link)", (slug) => {
    const md = read(`content/legal/${slug}.md`);
    const targets = [...md.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]);
    for (const t of targets) {
      expect(t, `${slug} links to ${t}`).toMatch(/^(\/(terms|privacy|cookies|website-terms)(#.*)?|mailto:.*)$/);
    }
  });
});

describe("the app marker and the one switch (row 9636)", () => {
  it("the switch is OFF: only Riz turns it on, after the next store builds carry the marker (row 9649)", () => {
    expect(LEGAL_FULL_CHROME_ON_WEB).toBe(false);
  });

  it("the marker is exactly app=1, as the apps send it", () => {
    expect(hasAppMarker("?app=1")).toBe(true);
    expect(hasAppMarker("app=1&x=2")).toBe(true);
    expect(hasAppMarker("?x=2&app=1")).toBe(true);
    expect(hasAppMarker("?app=0")).toBe(false);
    expect(hasAppMarker("?app=true")).toBe(false);
    expect(hasAppMarker("?xapp=1")).toBe(false);
    expect(hasAppMarker("")).toBe(false);
    expect(hasAppMarker(null)).toBe(false);
  });

  it("with the switch OFF every legal only page is legal only, marked or not (today's behaviour, row 7729)", () => {
    for (const path of ["/terms", "/privacy", "/help"]) {
      expect(showsLegalOnlyChrome(path, false, false)).toBe(true);
      expect(showsLegalOnlyChrome(path, true, false)).toBe(true);
    }
  });

  it("with the switch ON the legal only chrome shows only with the marker", () => {
    for (const path of ["/terms", "/privacy/", "/help"]) {
      expect(showsLegalOnlyChrome(path, true, true)).toBe(true);
      expect(showsLegalOnlyChrome(path, false, true)).toBe(false);
    }
  });

  it("other pages are never legal only in either state, marked or not", () => {
    for (const on of [false, true]) {
      for (const marked of [false, true]) {
        expect(showsLegalOnlyChrome("/cookies", marked, on)).toBe(false);
        expect(showsLegalOnlyChrome("/website-terms", marked, on)).toBe(false);
        expect(showsLegalOnlyChrome("/", marked, on)).toBe(false);
        expect(showsLegalOnlyChrome(null, marked, on)).toBe(false);
      }
    }
  });

  it("links keep the marker when it is present, once, with the hash last", () => {
    expect(withAppMarker("/privacy", true)).toBe("/privacy?app=1");
    expect(withAppMarker("/privacy", false)).toBe("/privacy");
    expect(withAppMarker("/terms#fees", true)).toBe("/terms?app=1#fees");
    expect(withAppMarker("/terms?x=1", true)).toBe("/terms?x=1&app=1");
    expect(withAppMarker("/terms?app=1", true)).toBe("/terms?app=1");
    expect(withAppMarker("#top", true)).toBe("#top");
    expect(withAppMarker("mailto:help@raaydr.com", true)).toBe("mailto:help@raaydr.com");
    expect(withAppMarker("https://example.com/x", true)).toBe("https://example.com/x");
  });

  it("the gate reads the marker only when the switch is on, and renders legal only before the browser knows", () => {
    const src = read("components/ChromeGate.tsx");
    expect(src).toContain("if (!LEGAL_FULL_CHROME_ON_WEB) return legal;");
    expect(src).toContain("useAppMarker(true)");
    expect(src).not.toMatch(/useSearchParams/);
  });

  it("the legal pages keep the marker between themselves: switcher, side list, footer and in text links", () => {
    for (const f of ["components/LegalDocument.tsx", "components/LegalChrome.tsx"]) {
      const src = read(f);
      expect(src, f).toContain("MarkedLink");
      expect(src, f).not.toMatch(/from "next\/link"/);
    }
  });
});
