import WaitlistForm from "@/components/WaitlistForm";
import type { WaitlistRoleLabel } from "@/lib/waitlistRoles";
import RailToc from "./RailToc";
import CopyLink from "./CopyLink";
import type { TocItem } from "./toc";
import styles from "./PostRail.module.css";

/*
 * THE RAIL ON A PULSE POST (row 9320 fix 1, Riz check at 1440). The reading column keeps its measure, because a long read
 * wants one; what the right half of the page was doing was nothing. From 1024 this sits beside the words and stays on screen
 * while they scroll: where you are (the post's own `##` headings), a short way in (the same sign-up as the foot of the page,
 * role preset from the post, source `site-v2-pulse-<slug>`), and the share links. Under 1024 it is not drawn at all (display
 * none, so its form and links are out of the tab order too); the sign-up at the foot of the page is the way in there.
 *
 * Share links carry UTMs, because a link back to raaydr.com does: `utm_source=share`, the channel as the medium, the post as the campaign.
 */
export default function PostRail({
  slug,
  title,
  url,
  toc,
  role,
}: {
  slug: string;
  title: string;
  url: string;
  toc: TocItem[];
  role?: WaitlistRoleLabel;
}) {
  const tagged = (medium: string) =>
    `${url}?utm_source=share&utm_medium=${medium}&utm_campaign=pulse-${slug}`;
  const enc = encodeURIComponent;
  const shares = [
    { label: "X", href: `https://twitter.com/intent/tweet?text=${enc(title)}&url=${enc(tagged("x"))}` },
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(tagged("linkedin"))}` },
    { label: "WhatsApp", href: `https://wa.me/?text=${enc(`${title} ${tagged("whatsapp")}`)}` },
    { label: "Email", href: `mailto:?subject=${enc(title)}&body=${enc(tagged("email"))}` },
  ];

  return (
    <aside className={styles.rail} aria-label="Around this post">
      {toc.length > 0 && (
        <nav className={styles.toc} aria-labelledby={`rail-toc-${slug}`}>
          <p id={`rail-toc-${slug}`} className={`eyebrow ${styles.railHead}`}>
            On this page
          </p>
          <RailToc items={toc} />
        </nav>
      )}

      <section className={styles.join} aria-labelledby={`rail-join-${slug}`}>
        <p className={styles.joinKicker}>
          <em aria-hidden="true">//</em> Join RAAYDR
        </p>
        <h2 id={`rail-join-${slug}`} className={styles.joinHead}>
          Be a Day One.
        </h2>
        <p className={styles.joinBody}>Tell us who you are. We will tell you the moment your place opens.</p>
        <WaitlistForm variant="closing" defaultRole={role} source={`site-v2-pulse-${slug}`} theme="light" />
      </section>

      <section className={styles.share} aria-labelledby={`rail-share-${slug}`}>
        <p id={`rail-share-${slug}`} className={`eyebrow ${styles.railHead}`}>
          Share this
        </p>
        <ul className={styles.shareList}>
          {shares.map((s) => (
            <li key={s.label}>
              <a href={s.href} className={styles.shareLink} target="_blank" rel="noopener noreferrer">
                {s.label}
              </a>
            </li>
          ))}
          <li>
            <CopyLink url={url} />
          </li>
        </ul>
      </section>
    </aside>
  );
}
