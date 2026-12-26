"use client";

import type { CSSProperties } from "react";
import { useOnce } from "../audience/motion";

/*
 * THE WRITTEN PAGE: one component, used wherever the site makes a set of promises or states a short list of rules
 * (rows 9250 point 5 and 9267 point 3; Ric on 26 December: "the boxes feel very AI"). A sheet of paper held up by tape,
 * a stamp on each ruled line, a marker line under each title in its own colour, and, if the page wants one, a signature.
 * It replaces a row of identical rounded cards.
 *
 * Used by: `PledgeCards` on /artists (four pledges, signed) and `TastemakerPoints` on /tastemakers (three points, unsigned).
 * Styles are the `.wp` block in `audience.css`. The words are always the caller's; nothing is typed here.
 *
 * Motion: the server renders the finished page. Script arms it and the stamps land one by one; reduced motion keeps it finished.
 */

export type WrittenItem = { title: string; body: string; accent: string };

const style = (vars: Record<string, string | number>) => vars as CSSProperties;

export default function WrittenPage({
  id,
  headingId,
  heading,
  kicker,
  items,
  stamp,
  signedBy,
}: {
  /** the section id the rest of the site links to (`pledges`, `tp`) */
  id: string;
  headingId: string;
  heading: string;
  /** the mono line at the head of the sheet, without the leading `//` */
  kicker: string;
  items: readonly WrittenItem[];
  /** the word on each stamp */
  stamp: string;
  /** when set, the sheet is signed with this name */
  signedBy?: string;
}) {
  const ref = useOnce<HTMLDivElement>(0.2);
  return (
    <section id={id} className="solid wp" aria-labelledby={headingId}>
      <h2 id={headingId}>{heading}</h2>
      <div className="pg" ref={ref}>
        <span className="tpa a" aria-hidden="true" />
        <span className="tpa b" aria-hidden="true" />
        <p className="pk" aria-hidden="true">
          <em>//</em> {kicker}
        </p>
        <ol>
          {items.map((p, i) => (
            <li key={p.title} className="pc" style={style({ "--i": i, "--a": p.accent })}>
              <span className="st" aria-hidden="true">
                <b>{stamp}</b>
                <i>{String(i + 1).padStart(2, "0")}</i>
              </span>
              <h3>
                <mark>{p.title}</mark>
              </h3>
              <p>{p.body}</p>
            </li>
          ))}
        </ol>
        {signedBy && (
          <p className="sig" aria-hidden="true">
            <span>signed,</span>
            <b>{signedBy}</b>
          </p>
        )}
      </div>
    </section>
  );
}
