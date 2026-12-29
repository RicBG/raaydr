import { MarkedLink } from "@/components/AppMarker";
import type { ReactNode } from "react";
import type { Inline, LegalDoc } from "@/lib/legal";
import PageHero from "@/components/site-v2/shared/PageHero";
import styles from "./LegalDocument.module.css";

/*
 * One layout for all four legal pages and the help page, in the new look (site v2, rows 9077 and 9343). The page is
 * black like About and The Pulse (`main.v2p.dk`, `lib/darkPages.ts`), opens with the same `//` eyebrow and Clash title
 * (`PageHero`), and carries the same footer. The words, the contents list and the order are unchanged, and a test
 * (`components/LegalDocument.test.tsx`) pins the rendered text to `content/legal/*.md` and `content/help.md`.
 *
 * On a phone it is a single reading column. From 1024px it uses the width on purpose: a sticky contents list on the
 * left (every section, one tap away) and the text beside it at a reading measure. From 1280px there is a third
 * column: a sticky card with the support address and the version line. Below 1280 the same card sits under the
 * contents list in the left column, so the page never leaves a gap and never repeats it on one screen.
 */

const OTHER_PAGES = [
  { href: "/terms", label: "Terms of service" },
  { href: "/website-terms", label: "Website terms" },
  { href: "/privacy", label: "Privacy policy" },
  { href: "/cookies", label: "Cookie policy" },
];

function plain(nodes: Inline[]): string {
  return nodes
    .map((n) => (n.kind === "text" ? n.text : plain(n.children)))
    .join("");
}

function renderInline(nodes: Inline[], keyPrefix = ""): ReactNode[] {
  return nodes.map((n, i) => {
    const key = `${keyPrefix}${i}`;
    switch (n.kind) {
      case "text":
        return n.text;
      case "bold":
        return <strong key={key}>{renderInline(n.children, `${key}-`)}</strong>;
      case "italic":
        return <em key={key}>{renderInline(n.children, `${key}-`)}</em>;
      case "link": {
        const internal = n.href.startsWith("/");
        return internal ? (
          <MarkedLink key={key} href={n.href} className="link-sweep">
            {renderInline(n.children, `${key}-`)}
          </MarkedLink>
        ) : (
          <a
            key={key}
            href={n.href}
            className="link-sweep"
            target="_blank"
            rel="noopener noreferrer"
          >
            {renderInline(n.children, `${key}-`)}
          </a>
        );
      }
    }
  });
}

/** The sticky card: where to write, and the version line the document already carries. Nothing here is new wording
 *  about the document itself; the version line is the document's own. */
function HelpCard({ meta }: { meta: Inline[] | null }) {
  return (
    <div className={styles.card}>
      <p className={styles.cardLabel}>
        <em aria-hidden="true">//</em> Questions?
      </p>
      <a className={styles.cardMail} href="mailto:help@raaydr.com">
        help@raaydr.com
      </a>
      {meta ? <p className={styles.cardMeta}>{renderInline(meta, "card-")}</p> : null}
    </div>
  );
}

export default function LegalDocument({
  doc,
  current,
  eyebrow = "Legal",
  showLegalLinks = true,
  children,
}: {
  doc: LegalDoc;
  current: string;
  /** The small word above the title. "Legal" for the four policies; the help page says "Help". */
  eyebrow?: string;
  /** The help page lists its own policies in the text, so it does not repeat them beside it. */
  showLegalLinks?: boolean;
  /** Anything that follows the document inside the same dark page (the Help page's sign-up block). */
  children?: ReactNode;
}) {
  const metaBlock = doc.blocks.find((b) => b.kind === "meta");
  const meta = metaBlock && metaBlock.kind === "meta" ? metaBlock.content : null;
  return (
    <main className={`v2p dk ${styles.page}`}>
      <PageHero eyebrow={eyebrow} title={doc.title} />
      {showLegalLinks ? (
        /* ROW 9591 ITEM 15 (Ric, 28 December 15:47): "there is no way back to the main site from them". A switcher at the top of every legal page lists all four, the
           current one marked, so people can move between them. It links to the four legal pages and nothing else, so it is safe on /terms and /privacy, which are
           shown in the app's in-app browser and carry no other way out (row 7729, `lib/legalChrome.ts`). Row 9636: the links keep `?app=1` when
           the visitor arrived with it, so the marker the apps send survives a tap to the next legal page. */
        <nav className={`container ${styles.switch}`} aria-label="Legal pages">
          <ul>
            {OTHER_PAGES.map((p) => (
              <li key={p.href}>
                {p.href === current ? (
                  <span aria-current="page">{p.label}</span>
                ) : (
                  <MarkedLink href={p.href}>{p.label}</MarkedLink>
                )}
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
      <div className={`container ${styles.content}`}>
        <div className={styles.layout}>
          <aside className={styles.aside} aria-label="On this page">
            {doc.sections.length > 1 && (
              <nav className={styles.toc}>
                <p className={styles.asideLabel}>On this page</p>
                <ol>
                  {doc.sections.map((s) => (
                    <li key={s.id}>
                      <a href={`#${s.id}`}>{s.text}</a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}
            {showLegalLinks ? (
            <nav className={styles.others} aria-label="Other legal pages">
              <p className={styles.asideLabel}>Legal</p>
              <ul>
                {OTHER_PAGES.map((p) => (
                  <li key={p.href}>
                    {p.href === current ? (
                      <span aria-current="page">{p.label}</span>
                    ) : (
                      <MarkedLink href={p.href}>{p.label}</MarkedLink>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
            ) : null}
            <div className={styles.cardNarrow}>
              <HelpCard meta={meta} />
            </div>
          </aside>

          <article className={styles.body}>
            {doc.blocks.map((b, i) => {
              switch (b.kind) {
                case "h2":
                  return (
                    <h2 key={i} id={b.id} className={styles.h2}>
                      {b.text}
                    </h2>
                  );
                case "meta":
                  return (
                    <p key={i} className={styles.meta}>
                      {renderInline(b.content)}
                    </p>
                  );
                case "p":
                  return <p key={i}>{renderInline(b.content)}</p>;
                case "ul":
                  return (
                    <ul key={i} className={styles.list}>
                      {b.items.map((it, j) => (
                        <li key={j}>{renderInline(it)}</li>
                      ))}
                    </ul>
                  );
                case "ol":
                  return (
                    <ol key={i} className={styles.list}>
                      {b.items.map((it, j) => (
                        <li key={j}>{renderInline(it)}</li>
                      ))}
                    </ol>
                  );
                case "table":
                  return (
                    <div key={i} className={styles.tableWrap}>
                      <table className={styles.table}>
                        <thead>
                          <tr>
                            {b.head.map((c, j) => (
                              <th key={j} scope="col">
                                {renderInline(c)}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {b.rows.map((r, j) => (
                            <tr key={j}>
                              {r.map((c, k) => (
                                <td key={k} data-label={plain(b.head[k] ?? [])}>
                                  {renderInline(c)}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
              }
            })}
          </article>

          <div className={styles.rail}>
            <HelpCard meta={meta} />
          </div>
        </div>
      </div>
      {children}
    </main>
  );
}
