import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import PageHero from "@/components/site-v2/shared/PageHero";
import { socialAccounts } from "@/lib/socials";
import styles from "./contact.module.css";

/*
 * CONTACT (site v2, row 9077). Today's site had no contact page and Ric wants one.
 *
 * THE ONLY ADDRESS ON THIS PAGE IS help@raaydr.com, because it is the only one that has been checked
 * (content/help.md). No press, partnerships or other address is invented. If the page needs separate routes
 * for those, the addresses come from Ric through Riz, and each is one more card below.
 *
 * NO FORM. A form needs a route that sends mail, and that is Codey's, not this page's. A mailto link works
 * today and needs nothing built.
 *
 * ROW 9343: the page is black like About and The Pulse (`lib/darkPages.ts`) and opens with the shared `PageHero`, the same `//`
 * eyebrow and title. The words are the same words.
 *
 * The words about signing in, a Day One price and a wrong credit are the help page's own (content/help.md),
 * shortened, not new claims.
 */
export const metadata: Metadata = pageMetadata({
  title: "Contact RAAYDR: Talk to us",
  description: "Write to RAAYDR. We read everything. The email address, and where to follow what we are building.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <main className="v2p dk">
      <PageHero eyebrow="Contact" title="Talk to us." lead="We read everything that comes in." />

      <div className={`container ${styles.grid}`}>
        <section className={`${styles.card} ${styles.main}`} aria-labelledby="contact-email">
          <h2 id="contact-email" className={styles.cardHeading}>
            Email
          </h2>
          <a className={styles.email} href="mailto:help@raaydr.com">
            help@raaydr.com
          </a>
          <p className={styles.text}>
            Tell us the email address on your account and what happened, and we will start from there.
          </p>
          <a className="btn" href="mailto:help@raaydr.com">
            Write to us
          </a>
        </section>

        <section className={styles.card} aria-labelledby="contact-help">
          <h2 id="contact-help" className={styles.cardHeading}>
            Looking for an answer?
          </h2>
          <p className={styles.text}>
            Signing in, your Day One price, your data and your account are on the Help page.
          </p>
          <Link className="ghost" href="/help">
            Open Help
          </Link>
        </section>

        <section className={styles.card} aria-labelledby="contact-credits">
          <h2 id="contact-credits" className={styles.cardHeading}>
            Artists, producers and songwriters
          </h2>
          <p className={styles.text}>
            If you are credited on a track and cannot find it, or a credit is wrong, write to us and tell us the
            track and your name as it appears on it.
          </p>
          <a className="ghost" href="mailto:help@raaydr.com?subject=A%20credit%20on%20a%20track">
            Write about a credit
          </a>
        </section>

        <section className={`${styles.card} ${styles.wide}`} aria-labelledby="contact-follow">
          <h2 id="contact-follow" className={styles.cardHeading}>
            Follow the build
          </h2>
          <p className={styles.text}>We are building RAAYDR in public. The process and the progress are on our accounts.</p>
          <ul className={styles.socials}>
            {socialAccounts.map(({ label, href, Icon }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener noreferrer" className={styles.social}>
                  <Icon aria-hidden="true" className={styles.socialIcon} />
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
