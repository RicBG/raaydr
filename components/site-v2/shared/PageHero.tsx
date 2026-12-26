import type { ReactNode } from "react";

/*
 * THE HEAD OF AN INNER PAGE (rows 9257 point 1, About and The Pulse): a mono `//` eyebrow, the big Clash title, a lead line, and
 * a strip of masking tape stuck across the corner, the same tape the audience pages use. One component so the inner pages
 * open the same way the audience pages do. The words are the caller's; nothing is typed here.
 */
export default function PageHero({
  eyebrow,
  title,
  lead,
  titleId = "page-title",
}: {
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  titleId?: string;
}) {
  return (
    <header className="ph2 container">
      <span className="ph2t" aria-hidden="true" />
      <p className="ph2e">
        <em aria-hidden="true">//</em> {eyebrow}
      </p>
      <h1 id={titleId} className="ph2h">
        {title}
      </h1>
      {lead && <p className="ph2l">{lead}</p>}
    </header>
  );
}
