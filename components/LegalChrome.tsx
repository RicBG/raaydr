import { MarkedLink } from "./AppMarker";
import CookieSettingsLink from "./CookieSettingsLink";
import { LEGAL_LINKS, REGISTRATION } from "@/lib/legalChrome";
import styles from "./LegalChrome.module.css";

/*
 * What stands in for the site header and footer on the legal only pages
 * (lib/legalChrome.ts). Nothing here links to prices, sign up, the waitlist,
 * a sign in or the homepage. Row 7729.
 *
 * Row 9636: the four footer links keep `?app=1` when the visitor arrived with it (`MarkedLink`), so the marker survives a tap
 * from one legal page to the next. They are still the same four addresses.
 *
 * Row 9343: Terms and Privacy are black like the rest of the new site, so the wordmark is the light one and the footer
 * is bone type on black. Still no link in the header, still the four legal links in the footer, nothing else.
 */

export function LegalHeader() {
  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        {/* The mark, not a link: the homepage is a way out to the whole site.
            The green blip is part of the mark; never crop it. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo/raaydr-wordmark-blip-light.svg"
          alt="RAAYDR"
          className={styles.wordmark}
        />
      </div>
    </header>
  );
}

export function LegalFooter() {
  return (
    <footer className={styles.footer}>
      <div className="container">
        <nav aria-label="Legal" className={styles.links}>
          {LEGAL_LINKS.map((l) => (
            <MarkedLink key={l.href} href={l.href} className="link-sweep">
              {l.label}
            </MarkedLink>
          ))}
          <CookieSettingsLink className={`link-sweep ${styles.textButton}`} />
        </nav>
      </div>
      <div className={`container ${styles.bottom}`}>
        <p className={styles.registration}>{REGISTRATION}</p>
      </div>
    </footer>
  );
}
