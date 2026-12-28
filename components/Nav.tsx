"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ctaCopy, platformLoginUrl, platformSubscribeUrl } from "@/lib/siteConfig";
import { isHomePath } from "@/lib/trackingPaths";
import { socialAccounts } from "@/lib/socials";
import styles from "./Nav.module.css";

// The four audience routes are the primary row — these are the conversion
// paths, so they keep the pills to themselves.
const audienceLinks = [
  { href: "/for-listeners", label: "Listeners" },
  { href: "/artists", label: "Artists" },
  { href: "/producers-songwriters", label: "Producers & Songwriters" },
  { href: "/tastemakers", label: "Tastemakers" },
];

// Secondary routes, set lighter and without pills so they read as a tier below
// the audience pages rather than as peers of them.
const secondaryLinks = [
  { href: "/about", label: "About" },
  { href: "/pulse", label: "Blog" },
];

const allLinks = [...audienceLinks, ...secondaryLinks];

/* One list, shared with the footer. See lib/socials.ts for why it is not two. */
const socials = socialAccounts;

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const pathname = usePathname();
  // The waitlist CTAs point at the mid page form (#waitlist), not the closing
  // one (#join): it sits right after How It Works, so it catches people at the
  // moment they have understood the model rather than after the whole page.
  const ctaHref = isHomePath(pathname) ? "#waitlist" : "/#waitlist";

  // Hide on scroll down, reveal on scroll up; blurred canvas background once
  // past the hero.
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > window.innerHeight * 0.85);
      const delta = y - lastY;
      if (Math.abs(delta) > 8) {
        setHidden(delta > 0 && y > 160);
        lastY = y;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={`${styles.nav} ${scrolled ? styles.scrolled : ""} ${
        hidden && !open ? styles.hidden : ""
      } ${open ? styles.menuOpen : ""}`}
    >
      <div className={`container ${styles.inner}`}>
        <Link href="/" className={styles.wordmark}>
          {/* The green blip is part of the mark; never crop it. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo/raaydr-wordmark-blip-ink.svg"
            alt="RAAYDR"
            className={styles.wordmarkImg}
          />
        </Link>

        <nav className={styles.links} aria-label="Primary">
          {audienceLinks.map((l) => (
            <Link key={l.href} href={l.href} className={styles.pillLink}>
              {l.label}
            </Link>
          ))}
          <span className={styles.linkDivider} aria-hidden="true" />
          {secondaryLinks.map((l) => (
            <Link key={l.href} href={l.href} className={styles.textLink}>
              {l.label}
            </Link>
          ))}
        </nav>

        <div className={styles.actions}>
          <div className={styles.navSocial}>
            {socials.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`RAAYDR on ${label}`}
                className={styles.navSocialLink}
              >
                <Icon className={styles.navSocialIcon} />
              </a>
            ))}
          </div>
          {/* For artists who already have an account. Plain text so it never
              competes with the waitlist button beside it. */}
          <a href={platformLoginUrl} className={styles.loginLink}>
            Log in
          </a>
          {/* The Subscribe door (rows 9583 and 9586): for somebody sent here from the app, or already a listener, who is ready to pay or to manage
              their account. It stays in the bar at every width (a quiet link on a desktop, a pill beside the menu on a phone) so it is seen
              without scrolling. */}
          <a href={platformSubscribeUrl} className={styles.subscribeLink}>
            Subscribe
          </a>
          <a href={ctaHref} className={`btn ${styles.cta}`}>
            {ctaCopy().primary}
          </a>
          <button
            type="button"
            className={styles.menuButton}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            <span className={`${styles.burger} ${open ? styles.burgerOpen : ""}`} />
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        className={`${styles.mobileMenu} ${open ? styles.mobileMenuOpen : ""}`}
      >
        <nav aria-label="Primary, mobile">
          {allLinks.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)}>
              {l.label}
            </Link>
          ))}
          <a href={ctaHref} className="btn" onClick={() => setOpen(false)}>
            {ctaCopy().primary}
          </a>
          <a href={platformSubscribeUrl} className={styles.mobileSubscribeLink} onClick={() => setOpen(false)}>
            Subscribe or manage your account
          </a>
          <a
            href={platformLoginUrl}
            className={styles.mobileLoginLink}
            onClick={() => setOpen(false)}
          >
            Log in
          </a>
          <div className={styles.mobileSocial}>
            {socials.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`RAAYDR on ${label}`}
                onClick={() => setOpen(false)}
              >
                <Icon className={styles.mobileSocialIcon} />
              </a>
            ))}
          </div>
        </nav>
      </div>
    </header>
  );
}
