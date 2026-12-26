import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { readHelp, readLegal, type LegalSlug } from "@/lib/legal";
import LegalDocument from "./LegalDocument";

/*
 * ROW 9343: the legal and help pages moved into the new dark look and "not one word changes".
 *
 * This renders each page's article and compares its words, in order, with the words of the approved file
 * (content/legal/*.md, content/help.md) after the markdown marks are taken off. A restyle that drops, adds or reorders a
 * word fails here, not in a screenshot. The page title is checked against the file's `# ` line the same way.
 */
const root = join(import.meta.dirname, "..");
const read = (p: string) => readFileSync(join(root, p), "utf8");

const ENTITIES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#x27;": "'", "&#39;": "'" };
const decode = (s: string) => s.replace(/&(?:amp|lt|gt|quot|#x27|#39);/g, (m) => ENTITIES[m]);
const words = (s: string) => s.split(/\s+/).filter(Boolean);

/** The visible words of a block of markup, tags removed and entities decoded. Inline tags (a link, bold) leave no gap,
 *  so "policy" and the "." after a link stay one word, exactly as they are in the file; block tags are a gap. */
const markupWords = (html: string) =>
  words(decode(html.replace(/<\/?(?:p|li|ul|ol|h[1-6]|table|thead|tbody|tr|th|td|div|article|section)\b[^>]*>/g, " ").replace(/<[^>]+>/g, "")));

/** The words of a markdown file in reading order, with the marks that render as structure taken off. */
function markdownWords(md: string): string[] {
  const out: string[] = [];
  for (const raw of md.split("\n")) {
    let line = raw.trim();
    if (!line) continue;
    if (/^# /.test(line)) continue; // the title, checked on its own
    if (/^\|?[\s:|-]+\|?$/.test(line) && line.includes("-")) continue; // a table's divider row
    if (line.startsWith("|")) {
      for (const cell of line.replace(/^\||\|$/g, "").split("|")) out.push(cell);
      continue;
    }
    line = /^#{2,}\s+/.test(line) ? line.replace(/^#{2,}\s+/, "") : line.replace(/^(?:[-*]|\d+\.)\s+/, "");
    out.push(line);
  }
  const plain = out
    .join(" ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\*\*|\*/g, "");
  return words(plain);
}

const PAGES: { name: string; file: string; path: string; doc: () => ReturnType<typeof readHelp>; eyebrow?: string }[] = [
  ...(["terms", "privacy", "cookies", "website-terms"] as LegalSlug[]).map((slug) => ({
    name: slug,
    file: `content/legal/${slug}.md`,
    path: `/${slug}`,
    doc: () => readLegal(slug),
  })),
  { name: "help", file: "content/help.md", path: "/help", doc: () => readHelp(), eyebrow: "Help" },
];

describe("the legal and help pages say exactly what the approved files say (row 9343)", () => {
  it.each(PAGES)("$name: the article's words are the file's words, in order", ({ file, path, doc, eyebrow }) => {
    const html = renderToStaticMarkup(
      <LegalDocument doc={doc()} current={path} eyebrow={eyebrow} showLegalLinks={eyebrow !== "Help"} />,
    );
    const article = html.match(/<article[^>]*>([\s\S]*?)<\/article>/);
    expect(article, "the page has an article").not.toBeNull();
    expect(markupWords(article![1])).toEqual(markdownWords(read(file)));
  });

  it.each(PAGES)("$name: the title is the file's title", ({ file, path, doc, eyebrow }) => {
    const html = renderToStaticMarkup(<LegalDocument doc={doc()} current={path} eyebrow={eyebrow} />);
    const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
    const title = read(file).match(/^# (.+)$/m)![1].trim();
    expect(markupWords(h1![1]).join(" ")).toBe(words(title).join(" "));
  });
});

describe("the dark page, the // eyebrow and the right column (row 9343)", () => {
  const html = renderToStaticMarkup(<LegalDocument doc={readLegal("terms")} current="/terms" />);

  it("is the black page with the shared eyebrow, not the old cream one", () => {
    expect(html).toMatch(/<main class="v2p dk /);
    expect(html).toContain('class="ph2e"');
    expect(html).toContain("//</em> Legal");
  });

  it("carries the support card with the version line, in both of its homes", () => {
    expect(html.match(/mailto:help@raaydr\.com/g)).toHaveLength(2);
    expect(html.match(/Version 1\.3\. Last updated/g)!.length).toBeGreaterThanOrEqual(2);
  });

  it("the card adds no link out: the only new link is the support address", () => {
    const rail = html.match(/<div class="[^"]*rail[^"]*">([\s\S]*?)<\/div><\/div>/);
    const links = [...(rail?.[1] ?? "").matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    for (const l of links) expect(l).toMatch(/^mailto:/);
  });
});
