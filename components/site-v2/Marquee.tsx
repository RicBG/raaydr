import { Fragment } from "react";

/*
 * A MARQUEE BAND (prototype v0.21 `.mqb`): two tilted strips whose words slide in opposite
 * directions as you scroll. `SiteHome` moves the two `<span>`s; this file only draws them.
 *
 * The prototype fills each span at run time with `(text + '<em>//</em>') x 9`. It is drawn here at
 * render time instead, so the strip is full before any script runs and the server and the browser
 * agree on it. `aria-hidden`: it is decoration, and the words are said properly elsewhere.
 */
type Row = { text: string; bg: string; fg: string; em: string };

export default function Marquee({ id, rows }: { id: string; rows: readonly [Row, Row] }) {
  return (
    <section id={id} className="solid mqb" aria-hidden="true">
      {rows.map((r) => (
        <div key={r.text} style={{ "--bg": r.bg, "--fg": r.fg, "--em": r.em } as React.CSSProperties}>
          <span>
            {Array.from({ length: 9 }, (_, i) => (
              <Fragment key={i}>
                {r.text}
                <em>//</em>
              </Fragment>
            ))}
          </span>
        </div>
      ))}
    </section>
  );
}
