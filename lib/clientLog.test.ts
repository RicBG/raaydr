import { describe, expect, it } from "vitest";
import { CLIENT_LOG_MAX_BYTES, formatClientLogLine, parseClientReport, stackTop } from "./clientLog";

describe("client log (row 9736)", () => {
  it("accepts a report and strips the query string and hash from the path", () => {
    const r = parseClientReport({ kind: "error", path: "/artists?email=a@b.co#x", message: "boom", stack: "a\nb", pages: 3, up: 12 });
    expect(r?.path).toBe("/artists");
    expect(r?.kind).toBe("error");
    expect(r?.pages).toBe(3);
  });
  it("refuses anything that is not a known kind or not an object", () => {
    expect(parseClientReport(null)).toBeNull();
    expect(parseClientReport("x")).toBeNull();
    expect(parseClientReport({ kind: "evil", path: "/" })).toBeNull();
  });
  it("clips long fields, flattens newlines and clamps numbers", () => {
    const r = parseClientReport({ kind: "boundary", path: "/", message: "m\n".repeat(500), pages: 1e12, heapMb: Infinity, videos: -4 });
    expect(r?.message.length).toBeLessThanOrEqual(300);
    expect(r?.message).not.toMatch(/\n/);
    expect(r?.pages).toBe(100000);
    expect(r?.heapMb).toBeNull();
    expect(r?.videos).toBe(0);
  });
  it("keeps prev only on died, with the hidden flag", () => {
    const d = parseClientReport({ kind: "died", path: "/", prev: { path: "/producers?x=1", pages: 9, up: 40, at: 5, hidden: true } });
    expect(d?.prev).toEqual({ path: "/producers", pages: 9, up: 40, at: 5, hidden: true });
    expect(parseClientReport({ kind: "error", path: "/", prev: { path: "/a" } })?.prev).toBeUndefined();
  });
  it("writes one line with a fixed prefix and no newline", () => {
    const line = formatClientLogLine(parseClientReport({ kind: "pagehide", path: "/", message: "left" })!, "Mozilla/5.0 (iPhone)\nx");
    expect(line.startsWith("CLIENT_LOG {")).toBe(true);
    expect(line).not.toMatch(/\n/);
    expect(line).toContain("iPhone");
  });
  it("takes the top lines of a stack", () => {
    expect(stackTop("a\nb\nc\nd\ne\nf", 2)).toBe("a | b");
    expect(CLIENT_LOG_MAX_BYTES).toBe(4096);
  });
});
