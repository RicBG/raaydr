import { describe, expect, it } from "vitest";
import type { Block } from "@/lib/pulse";
import { headingIds, tocItems } from "./toc";

const h = (text: string, level = 2): Block => ({ type: "heading", level, text });
const p = (text: string): Block => ({ type: "paragraph", text });

describe("the contents of a Pulse post (row 9320 fix 1)", () => {
  it("makes one entry per h2, in order, and ignores other levels and other blocks", () => {
    const blocks = [p("intro"), h("What is it?"), h("A smaller one", 3), h("How does it pay?")];
    expect(tocItems(blocks)).toEqual([
      { id: "what-is-it", text: "What is it?" },
      { id: "how-does-it-pay", text: "How does it pay?" },
    ]);
  });

  it("keys the id by block index, so the body draws exactly the id the rail links to", () => {
    const blocks = [p("intro"), h("First"), p("x"), h("Second")];
    const ids = headingIds(blocks);
    expect([...ids.keys()]).toEqual([1, 3]);
    expect(ids.get(3)?.id).toBe("second");
  });

  it("keeps ids unique when a heading repeats", () => {
    const ids = tocItems([h("Costs"), h("Costs"), h("Costs")]).map((i) => i.id);
    expect(ids).toEqual(["costs", "costs-2", "costs-3"]);
  });

  it("drops markdown marks before reading the words", () => {
    expect(tocItems([h("**Bold** and [a link](/x) & `code`")])).toEqual([
      { id: "bold-and-a-link-and-code", text: "Bold and a link & code" },
    ]);
  });
});
