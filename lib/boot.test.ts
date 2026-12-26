import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AUDIENCE_PATHS } from "./audiencePaths";
import {
  HOME_PATHS,
  MOTION_ATTR,
  MOTION_PREPAINT_SCRIPT,
  OPENING_FAILSAFE_MS,
  OPENING_REPLAY_PARAM,
  OPENING_SRC,
  OPENING_STORAGE_KEY,
  shouldPlayOpening,
  type OpeningInput,
} from "./boot";

/*
 * The pre-paint script runs in <head> before anything else exists, so it is written against bare globals. It is
 * tested by stubbing the two it touches and running the source, the way the consent script is.
 *
 * THERE IS NO CURTAIN (row 9331). The tests that used to be here were about a cream first-load curtain: that it lifted,
 * that it could always be escaped, that it stood down for the signup cover. All of that is deleted with the curtain. What
 * is pinned now is the motion stamp, that nothing else is stamped, and the one rule for when the locked opening plays
 * over a page that is not the home page.
 */

function runStamp(reducedMotion: boolean) {
  const attrs = new Map<string, string>();
  vi.stubGlobal("document", {
    documentElement: { setAttribute: (k: string, v: string) => void attrs.set(k, v) },
  });
  vi.stubGlobal("matchMedia", (q: string) => ({ matches: q.includes("reduce") ? reducedMotion : !reducedMotion }));
  new Function(MOTION_PREPAINT_SCRIPT)();
  return attrs;
}

afterEach(() => vi.unstubAllGlobals());

describe("the motion stamp", () => {
  it("is on when script runs and motion is welcome", () => {
    expect(runStamp(false).get(MOTION_ATTR)).toBe("on");
  });

  it("is absent under reduced motion", () => {
    expect(runStamp(true).has(MOTION_ATTR)).toBe(false);
  });

  it("is the only thing the script stamps: there is no curtain to hold a page back", () => {
    expect([...runStamp(false).keys()]).toEqual([MOTION_ATTR]);
  });

  it("never throws where matchMedia is missing", () => {
    vi.stubGlobal("document", { documentElement: { setAttribute: () => {} } });
    vi.stubGlobal("matchMedia", undefined);
    expect(() => new Function(MOTION_PREPAINT_SCRIPT)()).not.toThrow();
  });
});

function store(initial: Record<string, string> = {}) {
  const m = new Map(Object.entries(initial));
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), m };
}

function input(over: Partial<OpeningInput> = {}): OpeningInput {
  return { pathname: "/about", search: "", hash: "", reducedMotion: false, storage: store(), ...over };
}

describe("when the locked opening plays over an inner page", () => {
  it("plays on the first inner page of a session, and says so in storage at the start", () => {
    const storage = store();
    expect(shouldPlayOpening(input({ storage }))).toBe(true);
    expect(storage.m.get(OPENING_STORAGE_KEY)).toBe("1");
  });

  it("does not play on a later page in the same session", () => {
    expect(shouldPlayOpening(input({ storage: store({ [OPENING_STORAGE_KEY]: "1" }) }))).toBe(false);
  });

  it("does not play a second time after a refresh at one second, because the flag was set at the start", () => {
    const storage = store();
    shouldPlayOpening(input({ storage }));
    expect(shouldPlayOpening(input({ storage }))).toBe(false);
  });

  it("replays with ?opening=1 even when it has already played", () => {
    const storage = store({ [OPENING_STORAGE_KEY]: "1" });
    expect(shouldPlayOpening(input({ storage, search: `?${OPENING_REPLAY_PARAM}=1` }))).toBe(true);
    expect(shouldPlayOpening(input({ storage, search: `?a=b&${OPENING_REPLAY_PARAM}=1&c=d` }))).toBe(true);
  });

  it("does not take ?opening=11 or another parameter's value for the replay", () => {
    const storage = store({ [OPENING_STORAGE_KEY]: "1" });
    expect(shouldPlayOpening(input({ storage, search: `?${OPENING_REPLAY_PARAM}=11` }))).toBe(false);
    expect(shouldPlayOpening(input({ storage, search: `?x_${OPENING_REPLAY_PARAM}=1` }))).toBe(false);
  });

  it("is skipped under reduced motion, even with ?opening=1", () => {
    expect(shouldPlayOpening(input({ reducedMotion: true, search: `?${OPENING_REPLAY_PARAM}=1` }))).toBe(false);
  });

  it("is skipped for a link to a part of a page", () => {
    expect(shouldPlayOpening(input({ hash: "faq" }))).toBe(false);
  });

  it("is skipped where storage is blocked or throws: never an opening on every page", () => {
    expect(shouldPlayOpening(input({ storage: null }))).toBe(false);
    const throwing = { getItem: () => { throw new Error("blocked"); }, setItem: () => {} };
    expect(shouldPlayOpening(input({ storage: throwing }))).toBe(false);
  });

  it("is left to the home page and the five audience pages, which draw their own", () => {
    for (const pathname of HOME_PATHS) expect(shouldPlayOpening(input({ pathname }))).toBe(false);
    for (const pathname of AUDIENCE_PATHS) expect(HOME_PATHS).toContain(pathname);
  });

  it("plays on About, The Pulse and a post", () => {
    for (const pathname of ["/about", "/pulse", "/pulse/a-post", "/help", "/contact"]) {
      expect(shouldPlayOpening(input({ pathname, storage: store() }))).toBe(true);
    }
  });
});

describe("the opening file", () => {
  it("is the one file the home page plays, and it gives up at 9 seconds", () => {
    expect(OPENING_SRC).toBe("/site-v2/opening.html");
    expect(OPENING_FAILSAFE_MS).toBe(9000);
  });

  it("reports when it is done, which is what takes the frame down", () => {
    const html = readFileSync("public/site-v2/opening.html", "utf8");
    expect(html).toContain("rd:done");
    expect(html).toContain("d.rd==='target'");
  });
});

describe("the cream curtain is gone", () => {
  it("has no BootScreen, no curtain script and no curtain styles", () => {
    const layout = readFileSync("app/layout.tsx", "utf8");
    const css = readFileSync("app/globals.css", "utf8");
    expect(layout).not.toContain("BootScreen");
    expect(layout).not.toContain("BOOT_PREPAINT_SCRIPT");
    expect(css).not.toMatch(/data-booting|data-opening|\.bootInner|\.bootMark/);
  });
});
