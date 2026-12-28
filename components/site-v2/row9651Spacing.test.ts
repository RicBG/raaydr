import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const read = (p: string) => readFileSync(join(__dirname, "..", "..", p), "utf8");

/* Row 9651 item C: one spacing scale. The tokens exist once, in globals.css, and the places Ric named (an eyebrow too close to the
   line under it, a field label hard on its control, a card too tight inside) read from them rather than from a number of their own. */
describe("one spacing scale (row 9651 item C)", () => {
  const globals = read("app/globals.css");

  it("defines the scale and the named gaps once", () => {
    for (const t of ["--sp-1", "--sp-2", "--sp-3", "--sp-4", "--sp-5", "--sp-6", "--sp-7", "--sp-8", "--sp-9", "--rh-eyebrow:", "--rh-eyebrow-lg:", "--rh-head:", "--rh-cta:", "--rh-label:", "--rh-card:"]) {
      expect(globals, t).toContain(t);
    }
    expect(globals.match(/--rh-eyebrow:/g)).toHaveLength(1);
  });

  it("an eyebrow is at least 16px from what is under it, on a phone", () => {
    const m = globals.match(/--rh-eyebrow:\s*clamp\((\d+)px/);
    expect(Number(m?.[1])).toBeGreaterThanOrEqual(16);
    const lg = globals.match(/--rh-eyebrow-lg:\s*clamp\((\d+)px/);
    expect(Number(lg?.[1])).toBeGreaterThanOrEqual(24);
  });

  it("the sign up block, the page head, the form labels and the cards read from the scale", () => {
    const pages = read("components/site-v2/shared/pages.css");
    expect(pages).toContain(".pj h2{margin:var(--rh-eyebrow-lg) 0 var(--rh-head);");
    expect(pages).toContain("gap:var(--rh-eyebrow-lg)}");
    expect(pages).toContain(".hw-lead{display:grid;gap:var(--rh-eyebrow);");
    expect(read("components/WaitlistForm.module.css")).toContain("margin-bottom: var(--rh-label);");
    expect(read("components/LegalDocument.module.css")).toContain("padding: var(--rh-card);");
    expect(read("components/pulse/PostRail.module.css")).toContain("padding: var(--rh-card);");
    expect(read("components/site-v2/audience/audience.css")).toContain("margin:0 0 var(--rh-eyebrow-lg)}");
  });
});
