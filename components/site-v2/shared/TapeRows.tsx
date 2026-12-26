"use client";

import type { CSSProperties } from "react";
import { useOnce } from "../audience/motion";

/*
 * TAPE ROWS: the short "what you get / what you do / what changes" lists, as a term on the left
 * with the explanation beside it (the tape strip behind each term came off in row 9331) (rows 9250 and 9267 point 3: the plain list rows "read as AI"). One component for every
 * audience page, so the five pages cannot drift. Styles are the `.tr` block in `audience.css`.
 *
 * Every row is drawn finished by the server; script only arms the rows to slide in as the list scrolls in, and reduced
 * motion leaves them in place. The markup stays a description list so a screen reader still hears term and detail.
 */

const style = (vars: Record<string, string | number>) => vars as CSSProperties;
const TILT = [-1.4, 0.9, -0.7, 1.2, -1, 0.6, -1.3] as const;

export default function TapeRows({
  id,
  heading,
  items,
  label = "Details",
}: {
  id: string;
  heading: string;
  items: readonly (readonly [string, string])[];
  label?: string;
}) {
  const ref = useOnce<HTMLDListElement>(0.15);
  return (
    <section id={id} className="solid tr" aria-label={label}>
      <h2>{heading}</h2>
      <dl ref={ref}>
        {items.map(([term, detail], i) => (
          <div key={term} style={style({ "--i": i, "--r": `${TILT[i % TILT.length]}deg` })}>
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
