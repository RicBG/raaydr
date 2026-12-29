import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const read = (p: string) => readFileSync(join(__dirname, "..", "..", p), "utf8");

/* Row 9651 item B: /artists is the only audience page that builds the heavy grain shader. It must not start in the middle of the
   page change, and it must not hold the page while it compiles. */
describe("the artists grain never holds the page (row 9651 item B)", () => {
  const noise = read("components/PageSpectraNoise.tsx");
  const backdrop = read("components/site-v2/audience/ArtistBackdrop.tsx");

  it("starts the compile without waiting for it, polls, and gives up after a budget", () => {
    expect(noise).toContain("KHR_parallel_shader_compile");
    expect(noise).toContain("COMPLETION_STATUS_KHR");
    expect(noise).toMatch(/COMPILE_BUDGET_MS\s*=\s*\d+/);
    expect(noise).toContain("webglcontextlost");
  });

  it("does not read the compile status before the link has been started", () => {
    const build = noise.slice(noise.indexOf("const compileShader"), noise.indexOf("const run ="));
    expect(build).not.toContain("COMPILE_STATUS");
    expect(build).not.toContain("LINK_STATUS");
  });

  it("is mounted after the page has settled, not when /artists mounts", () => {
    expect(backdrop).toContain("requestIdleCallback");
    expect(backdrop).not.toMatch(/useEffect\(\(\) => setOn\(!calm\(\)\), \[\]\)/);
  });
});
