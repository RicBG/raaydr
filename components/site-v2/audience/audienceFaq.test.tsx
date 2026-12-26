import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { faqData, type FaqPageKey } from "@/lib/faqData";
import AudienceEnd from "./AudienceEnd";
import { AUDIENCE_FAQ_KEY, type AudienceKey } from "./audienceData";

/*
 * ROW 9194: every page shows its own FAQ set from `lib/faqData.ts`, and the FAQPage JSON-LD is built
 * from the same array. The count of questions in the rendered HTML and in the JSON-LD must equal the
 * count in `faqData` for that page.
 */

const root = join(import.meta.dirname, "../../..");

function render(key: FaqPageKey) {
  const html = renderToStaticMarkup(<AudienceEnd faq={faqData[key]} />);
  const details = (html.match(/<details/g) ?? []).length;
  const ld = /<script type="application\/ld\+json">(.*?)<\/script>/.exec(html);
  const parsed = ld ? JSON.parse(ld[1].replace(/\\u003c/g, "<")) : null;
  return { html, details, parsed };
}

const PAGES: [string, FaqPageKey, number][] = [
  ["/ (home)", "home", 12],
  ["/artists", "artists", 7],
  ["/producers", "producersSongwriters", 6],
  ["/songwriters", "producersSongwriters", 6],
  ["/tastemakers", "tastemakers", 5],
  ["/for-listeners", "listeners", 6],
];

describe("each page's own FAQ set (row 9194)", () => {
  for (const [route, key, count] of PAGES) {
    it(`${route} renders ${count} questions and ${count} in its JSON-LD, all from faqData.${key}`, () => {
      const { details, parsed } = render(key);
      expect(faqData[key]).toHaveLength(count);
      expect(details).toBe(count);
      expect(parsed["@type"]).toBe("FAQPage");
      expect(parsed.mainEntity).toHaveLength(count);
      expect(parsed.mainEntity.map((q: { name: string }) => q.name)).toEqual(faqData[key].map((f) => f.question));
      expect(parsed.mainEntity.map((q: { acceptedAnswer: { text: string } }) => q.acceptedAnswer.text)).toEqual(
        faqData[key].map((f) => f.answer),
      );
    });
  }

  it("names no rival service on the home, artist or listener pages, in the page or in its JSON-LD (rows 9275, 9303)", () => {
    for (const key of ["home", "artists", "listeners"] as const) {
      const { html } = render(key);
      expect(html.toLowerCase()).not.toContain("spotify");
    }
  });

  it("opens the first question only", () => {
    const { html } = render("home");
    expect((html.match(/<details open/g) ?? []).length).toBe(1);
  });

  it("maps the five audience pages to the right sets", () => {
    const expected: Record<AudienceKey, FaqPageKey> = {
      listeners: "listeners",
      artists: "artists",
      producers: "producersSongwriters",
      songwriters: "producersSongwriters",
      tastemakers: "tastemakers",
    };
    expect(AUDIENCE_FAQ_KEY).toEqual(expected);
  });

  it("is wired on every page: home passes faqData.home, audience pages pass their own", () => {
    const home = readFileSync(join(root, "components/site-v2/SiteHome.tsx"), "utf8");
    const audience = readFileSync(join(root, "components/site-v2/audience/AudienceV2.tsx"), "utf8");
    expect(home).toContain("<AudienceEnd faq={faqData.home} />");
    expect(audience).toContain("<AudienceEnd faq={faqData[AUDIENCE_FAQ_KEY[audience.key]]} />");
  });
});
