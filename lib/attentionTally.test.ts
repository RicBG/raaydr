import { describe, expect, it } from "vitest";
import { attentionPaid, createTally, mmss, receiptView } from "./attentionTally";

describe("the attention receipt", () => {
  it("formats minutes and seconds", () => {
    expect(mmss(0)).toBe("0:00");
    expect(mmss(65.9)).toBe("1:05");
    expect(mmss(600)).toBe("10:00");
  });

  it("leaves out anything under half a second, sorts longest first and adds up to 100", () => {
    const v = receiptView(
      [
        { k: "A", t: 10 },
        { k: "B", t: 30 },
        { k: "C", t: 0.4 },
        { k: "D", t: 20 },
      ],
      7,
    );
    expect(v.rows.map((r) => r.k)).toEqual(["B", "D", "A"]);
    expect(v.rows.reduce((s, r) => s + r.pct, 0)).toBe(100);
    expect(v.total).toBe(60);
  });

  it("folds everything past the row limit into Everything else", () => {
    const chapters = Array.from({ length: 9 }, (_, i) => ({ k: `S${i}`, t: 10 + i }));
    const v = receiptView(chapters, 5);
    expect(v.rows).toHaveLength(6);
    expect(v.rows[5].k).toBe("Everything else");
    expect(v.rows[5].t).toBe(10 + 11 + 12 + 13);
    expect(v.rows.reduce((s, r) => s + r.pct, 0)).toBe(100);
  });

  it("gives an empty receipt no rows and no attention", () => {
    const v = receiptView([], 7);
    expect(v.rows).toEqual([]);
    expect(attentionPaid(v.total)).toBe("0:00");
  });

  it("tallies by chapter and tells subscribers when it is published", () => {
    const t = createTally();
    let seen = 0;
    const off = t.subscribe(() => seen++);
    t.add("RAAYDR", 1.5);
    t.add("RAAYDR", 1);
    t.add("How it works", 2);
    expect(t.total()).toBe(4.5);
    expect(t.chapters().find((c) => c.k === "RAAYDR")?.t).toBe(2.5);
    t.publish();
    expect(seen).toBe(1);
    expect(t.version()).toBe(1);
    off();
    t.publish();
    expect(seen).toBe(1);
  });
});
