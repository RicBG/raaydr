import { describe, expect, it, vi } from "vitest";
import { releaseVideo } from "./media";

function fakeVideo() {
  const calls: string[] = [];
  const source = { remove: vi.fn(() => calls.push("source.remove")) };
  const video = {
    pause: vi.fn(() => calls.push("pause")),
    removeAttribute: vi.fn((n: string) => calls.push(`removeAttribute:${n}`)),
    querySelectorAll: vi.fn(() => [source]),
    load: vi.fn(() => calls.push("load")),
  };
  return { video: video as unknown as HTMLVideoElement, calls };
}

describe("releaseVideo (row 9736)", () => {
  it("pauses, drops the source and reloads, in that order, so iOS gives the decoder back", () => {
    const { video, calls } = fakeVideo();
    releaseVideo(video);
    expect(calls).toEqual(["pause", "removeAttribute:src", "source.remove", "load"]);
  });
  it("does nothing for null and never throws", () => {
    expect(() => releaseVideo(null)).not.toThrow();
    const bad = { pause() { throw new Error("gone"); } } as unknown as HTMLVideoElement;
    expect(() => releaseVideo(bad)).not.toThrow();
  });
});
