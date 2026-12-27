import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import HowItWorksPage from "./HowItWorksPage";

/*
 * ROW 9430 (Ric, 26 December, row 9305): `/tools/streaming-royalty-calculator` is the ONLY page that may name a streaming service.
 * `/how-it-works` read the canonical claim, which says "from Spotify". It is reworded to "elsewhere" through `withoutRival`, the same
 * way the home and artist FAQ answers are. This renders the page and reads the words, rather than trusting the source.
 */
const SERVICES = /spotify|apple music|tidal|deezer|amazon music|youtube music/i;

describe("/how-it-works names no streaming service", () => {
  it("renders without Spotify or any other service, and says elsewhere", () => {
    const html = renderToStaticMarkup(<HowItWorksPage />);
    expect(html).not.toMatch(SERVICES);
    expect(html).toContain("Earning that elsewhere instead takes around");
  });

  it("has none in its route file, metadata or the llms.txt line for it", () => {
    const root = join(import.meta.dirname, "../../..");
    expect(readFileSync(join(root, "app/how-it-works/page.tsx"), "utf8")).not.toMatch(SERVICES);
    expect(readFileSync(join(root, "public/llms.txt"), "utf8")).not.toMatch(SERVICES);
  });
});
