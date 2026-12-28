import Link from "next/link";
import { INSIDE_DROPS, insideFeature, type InsideAudience, type InsideSlug } from "@/lib/inside";
import InsideFeature from "./InsideFeature";
import InsideHub from "./InsideHub";
import "./inside.css";

/*
 * THE THREE PLACES INSIDE RAAYDR SHOWS UP OUTSIDE ITS OWN PAGES (row 9652 items 4 and 5).
 *
 * `InsideHome` is the home page's mosaic, a section titled Inside RAAYDR with each tile opening its feature. It is placed after the
 * existing sections and before the Day One block, so the signed off opening, hero and Who it's for are untouched.
 *
 * `InsideDrop` is the strip an audience page carries: the features row 9558's reply table maps to that audience, each one the same
 * component the hub and the feature pages use. Ric decides the final placement after seeing them, so each page has ONE line that mounts
 * it (`<InsideDrop audience={...} />` in `AudienceV2`), and moving it is moving that line. What goes in it is `INSIDE_DROPS` in
 * `lib/inside.ts`.
 */

export function InsideHome() {
  return (
    <section id="inside" className="solid ins ins-home" aria-labelledby="inside-h">
      <div className="ins-w">
        <p className="ins-eye">
          <em aria-hidden="true">//</em> Inside RAAYDR
        </p>
        <h2 id="inside-h" className="ins-title">
          Inside RAAYDR
        </h2>
        <p className="ins-lead">Everything that makes it work. Pick one and open it.</p>
        <InsideHub variant="home" />
        <p className="ins-more">
          <Link className="ins-go" href="/inside">
            Open Inside RAAYDR
            <span aria-hidden="true"> →</span>
          </Link>
        </p>
      </div>
    </section>
  );
}

export function InsideDrop({ audience }: { audience: InsideAudience }) {
  const slugs: readonly InsideSlug[] = INSIDE_DROPS[audience].filter((s) => insideFeature(s));
  return (
    <section id="inside" className="solid ins ins-drop" aria-labelledby="inside-drop-h" data-audience={audience}>
      <div className="ins-w">
        <p className="ins-eye">
          <em aria-hidden="true">//</em> Inside RAAYDR
        </p>
        <h2 id="inside-drop-h" className="ins-title">
          What you get inside
        </h2>
        <div className="ins-dg">
          {slugs.map((s) => (
            <InsideFeature key={s} slug={s} variant="drop" headingLevel={3} id={`ins-drop-${s}`} />
          ))}
        </div>
        <p className="ins-more">
          <Link className="ins-go" href="/inside">
            Open Inside RAAYDR
            <span aria-hidden="true"> →</span>
          </Link>
        </p>
      </div>
    </section>
  );
}
