"use client";

import type { CSSProperties } from "react";
import { useSteps } from "../audience/motion";

/*
 * TAPE ROWS: the short "what you get / what you do / what changes" lists, as a term on the left
 * with the explanation beside it (the tape strip behind each term came off in row 9331) (rows 9250 and 9267 point 3: the plain list rows "read as AI"). One component for every
 * audience page, so the five pages cannot drift. Styles are the `.tr` block in `audience.css`.
 *
 * SCROLL LIT (row 9591 item 7): every row is drawn finished and lit by the server; script dims the rows not yet reached and lights each
 * one as it comes to the middle of the screen (`useSteps`): its number fills, an underline draws under its title in the audience colour, its
 * words brighten, and the rows above stay lit. Reduced motion leaves them all lit. A thin line runs between the rows, as on /artists (row 9591 item 10). The markup stays a description list so a screen reader still hears term and detail.
 */

const style = (vars: Record<string, string | number>) => vars as CSSProperties;

export default function TapeRows({
  id,
  heading,
  items,
  label = "Details",
  headingId,
  kicker,
}: {
  id: string;
  heading: string;
  items: readonly (readonly [string, string])[];
  label?: string;
  /** when set, the heading carries this id and names the section, instead of `label` */
  headingId?: string;
  /** an optional mono line over the heading, without the leading `//` (row 9651 item D: /tastemakers' "What the tastemaker fund is for") */
  kicker?: string;
}) {
  const ref = useSteps<HTMLDListElement>();
  return (
    <section id={id} className="solid tr" {...(headingId ? { "aria-labelledby": headingId } : { "aria-label": label })}>
      {kicker && (
        <p className="ek">
          <em>//</em> {kicker}
        </p>
      )}
      <h2 id={headingId}>{heading}</h2>
      <dl ref={ref} className="sl">
        {items.map(([term, detail], i) => (
          <div key={term} style={style({ "--i": i })}>
            <dt>
              <i aria-hidden="true">// {String(i + 1).padStart(2, "0")}</i>
              <span>{term}</span>
            </dt>
            <dd>{detail}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
