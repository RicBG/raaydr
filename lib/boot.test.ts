import { existsSync, readFileSync } from "node:fs";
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
  shouldPlayHomeOpening,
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
  return { search: "", hash: "", reducedMotion: false, storage: store(), ...over };
}

describe("when the locked opening plays on the home page (row 9338)", () => {
  it("plays on the first visit of a session, and says so in storage at the start", () => {
    const storage = store();
    expect(shouldPlayHomeOpening(input({ storage }))).toBe(true);
    expect(storage.m.get(OPENING_STORAGE_KEY)).toBe("1");
  });

  it("does not play again on a later visit in the same session", () => {
    expect(shouldPlayHomeOpening(input({ storage: store({ [OPENING_STORAGE_KEY]: "1" }) }))).toBe(false);
  });

  it("does not play a second time after a refresh at one second, because the flag was set at the start", () => {
    const storage = store();
    shouldPlayHomeOpening(input({ storage }));
    expect(shouldPlayHomeOpening(input({ storage }))).toBe(false);
  });

  it("replays with ?opening=1 even when it has already played", () => {
    const storage = store({ [OPENING_STORAGE_KEY]: "1" });
    expect(shouldPlayHomeOpening(input({ storage, search: `?${OPENING_REPLAY_PARAM}=1` }))).toBe(true);
    expect(shouldPlayHomeOpening(input({ storage, search: `?a=b&${OPENING_REPLAY_PARAM}=1&c=d` }))).toBe(true);
  });

  it("does not take ?opening=11 or another parameter's value for the replay", () => {
    const storage = store({ [OPENING_STORAGE_KEY]: "1" });
    expect(shouldPlayHomeOpening(input({ storage, search: `?${OPENING_REPLAY_PARAM}=11` }))).toBe(false);
    expect(shouldPlayHomeOpening(input({ storage, search: `?x_${OPENING_REPLAY_PARAM}=1` }))).toBe(false);
  });

  it("is skipped under reduced motion, even with ?opening=1", () => {
    expect(shouldPlayHomeOpening(input({ reducedMotion: true, search: `?${OPENING_REPLAY_PARAM}=1` }))).toBe(false);
  });

  it("is skipped for a link to a part of a page", () => {
    expect(shouldPlayHomeOpening(input({ hash: "faq" }))).toBe(false);
  });

  it("plays where storage is blocked or throws, because the home page cannot tell it has played", () => {
    expect(shouldPlayHomeOpening(input({ storage: null }))).toBe(true);
    const throwing = { getItem: () => { throw new Error("blocked"); }, setItem: () => {} };
    expect(shouldPlayHomeOpening(input({ storage: throwing }))).toBe(true);
  });

  it("belongs to the home page and the audience pages that render it", () => {
    for (const pathname of AUDIENCE_PATHS) expect(HOME_PATHS).toContain(pathname);
  });
});

describe("no inner page plays the opening", () => {
  it("has no SiteOpening component, no mount in the layout and no .opx styles", () => {
    expect(existsSync("components/site-v2/SiteOpening.tsx")).toBe(false);
    expect(readFileSync("app/layout.tsx", "utf8")).not.toContain("SiteOpening");
    expect(readFileSync("components/site-v2/page-v2.css", "utf8")).not.toContain(".opx");
  });

  it("mounts the opening's iframe in the home page and nowhere else", () => {
    expect(readFileSync("components/site-v2/SiteHome.tsx", "utf8")).toContain("/site-v2/opening.html");
    expect(readFileSync("components/site-v2/SiteHome.tsx", "utf8")).toContain("shouldPlayHomeOpening");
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
