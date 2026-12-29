import type { ReactNode, RefObject } from "react";

/*
 * THE RAAYDR+ BLOCK: one component for every page that shows it (rows 9250 point 7, 9257 point 1). Black, the moving dots
 * behind it, a big RAAYDR+ title, the page's own words on the left and its own preview card on the right. There is no
 * "Coming soon" box: anything not built yet is one quiet mono line under the copy (`soon`).
 *
 * Used by: `PlusPreview` on /artists (fans by city) and `CataloguePlus` on /producers and /songwriters (the catalogue).
 * The preview card is passed in, because what it shows differs by role; everything around it is this component. Styles
 * are the `#plus` block in `audience.css`. The dots canvas is drawn by `createDayOneDots` from `AudienceV2`, which finds
 * it by `ref`.
 */
export default function PlusBlock({
  dotsRef,
  kicker,
  copy,
  soon,
  preview,
}: {
  dotsRef?: RefObject<HTMLCanvasElement | null>;
  /** the mono line above the title, without the leading `//` */
  kicker?: string;
  /** the paragraphs on the left */
  copy: ReactNode;
  /** one quiet line for anything coming and not built; omit when there is none */
  soon?: ReactNode;
  /** the card on the right */
  preview: ReactNode;
}) {
  return (
    <section id="plus" className="solid" aria-labelledby="plus-h">
      {dotsRef && <canvas id="dp2" ref={dotsRef} aria-hidden="true" />}
      <div className="g">
        <div>
          {kicker && (
            <p className="pk" aria-hidden="true">
              <em>//</em> {kicker}
            </p>
          )}
          <h2 id="plus-h">RAAYDR+</h2>
          {copy}
          {soon && <p className="soon">{soon}</p>}
        </div>
        {preview}
      </div>
    </section>
  );
}
