import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { isLegalOnlyPath, LEGAL_LINKS, LEGAL_ONLY_PATHS } from "./legalChrome";

const ROOT = join(__dirname, "..");
const read = (p: string) => readFileSync(join(ROOT, p), "utf8");

describe("legal only pages (row 7729)", () => {
  it("are Terms and Privacy, the two the ruling named", () => {
    expect([...LEGAL_ONLY_PATHS]).toEqual(["/terms", "/privacy"]);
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
