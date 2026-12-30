"use client";

import { useEffect, useRef, useState } from "react";
import HeroCallout from "@/components/HeroCallout";
import FaqAccordion from "@/components/FaqAccordion";
import { InstagramIcon, TikTokIcon } from "@/components/SocialIcons";
import { socialAccounts } from "@/lib/socials";
import { DAY_ONE_TERMS } from "@/lib/dayOneTerms";
import { faqData } from "@/lib/faqData";
import { siteConfig } from "@/lib/siteConfig";
import { useMaskedReveal } from "@/lib/useMaskedReveal";
import { useReveal } from "@/lib/useReveal";
import PageJoin from "@/components/site-v2/shared/PageJoin";
import ScrollPassage from "@/components/ScrollPassage";
import AboutPeople from "@/components/AboutPeople";
import styles from "@/app/about/about.module.css";

/**
 * The About page body. Client-side because the IntersectionObserver below
 * gates the Hero Callout's own WebGL gradient, mounting it only while the
 * section is actually on screen.
 *
 * NO NOISE BAND, UNLIKE AN AUDIENCE PAGE. This page carried one until 24
 * September, tinted "listeners" green on the strength of a comment claiming
 * Signal Green was "the site's own primary/action colour, the closest thing
 * to a neutral pick" — true before 25 August, false since: that ruling moved
 * the site's action colour to `--brand` (#9B6BFF) and left green scoped to
 * listeners specifically (`app/globals.css` carries the exact wording,
 * "Ruled 25 Aug 2026, replacing Signal Green"). About was rendering as a
 * listener page.
 * `AudiencePage.tsx`'s own `halo?: RaaydrAudience` is already optional and
 * already skips the noise band entirely when a page has no natural audience
 * ("no audience to colour it" is that prop's own comment) — About follows
 * that existing precedent instead of inventing a fifth audience.
 */
export default function AboutContent() {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const leadRef = useRef<HTMLDivElement>(null);
  const calloutRef = useRef<HTMLElement>(null);
  useMaskedReveal(titleRef);
  useReveal(leadRef);

  const [calloutActive, setCalloutActive] = useState(false);
  useEffect(() => {
    const el = calloutRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => setCalloutActive(entries.some((e) => e.isIntersecting)),
      { threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <main className={`v2p dk ${styles.page}`}>
      <section className={styles.content}>
        <div className="container" style={{ position: "relative" }}>
          <div className={styles.head}>
            <div className={styles.headText}>
              <p className="ph2e">
                <em aria-hidden="true">//</em> About
              </p>
              <h1 ref={titleRef} className={`display-section ${styles.title}`}>
                Built for the culture. Owned by the community.
              </h1>

              {/* The attitude paragraph now leads, immediately after the hero. */}
              <div ref={leadRef} className={styles.lead}>
                <p data-reveal>
                  RAAYDR is built by people who make music, produce music, and spend
                  too much money going to see it live. If the last decade of
                  streaming worked for you, this platform isn&rsquo;t for you. If it
                  didn&rsquo;t, welcome.
                </p>
              </div>
            </div>
            <AboutPeople />
          </div>
        </div>
      </section>

      <HeroCallout
        ref={calloutRef}
        audience="listeners"
        color="#9B6BFF"
        active={calloutActive}
        blackInk
        heading="Why we built RAAYDR."
        body={[
          "We kept seeing the same things. Artists with real fans were paid pocket change. Producers and songwriters waited months for a statement they could not check. The people who find great music first got nothing for it.",
          "So we built the platform we wanted to use. Your subscription follows your listening, so the artists you play are the artists you pay. Producers and songwriters are paid when their work plays, every month, with nobody to chase. Tastemakers are paid for putting people on. And if you listen, you can see where your money went.",
          "That is why RAAYDR exists. Everything we build starts there.",
        ]}
      />

      <ScrollPassage
        label="About RAAYDR"
        paragraphs={[
          "RAAYDR is an independent music streaming platform, and it is live. Artists upload their own music and keep their masters. Listeners subscribe and play. Tastemakers pick the music they believe in and put it in front of people. Producers and songwriters are credited on every song they worked on and paid their share every month.",
          "Everyone on RAAYDR has a name. Fans can follow the artists they love, and artists can see who is listening, by name for the fans who choose to show it, so the people who make the music and the people who love it can find each other. The money follows the listening, and you can trace where it went.",
          `We\u2019re launching in waves. The first ${siteConfig.pricing.dayOneCap} Day Ones back the first cohort of independent artists on the platform, at ${DAY_ONE_TERMS.they}. After that, RAAYDR is \u00a3${siteConfig.pricing.standard}. Early counts here.`,
        ]}
      />

      <PageJoin source="site-v2-about" />

      <section className={styles.follow}>
        <div className="container">
          <div className={styles.followInner}>
            <h2 className={styles.followHeading}>Follow the build</h2>
            <p className={styles.followText}>
              We&rsquo;re building RAAYDR in public. Follow along on Instagram,
              TikTok, Threads, LinkedIn and YouTube for the process, the progress, and
              everything in between.
            </p>
            <p className={styles.followAsk}>Are you on it already?</p>
            <div className={styles.followLinks}>
              <a
                href="https://instagram.com/raaydrmusicofficial"
                target="_blank"
                rel="noopener noreferrer"
                className="btn"
              >
                <InstagramIcon className={styles.followIcon} />
                Instagram
              </a>
              <a
                href="https://tiktok.com/@raaydrmusicofficial"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.followGhost}
              >
                <TikTokIcon className={styles.followIcon} />
                TikTok
              </a>
              {socialAccounts
                .filter((a) => a.label === "Threads" || a.label === "LinkedIn" || a.label === "YouTube")
                .map(({ label, href, Icon }) => (
                  <a key={label} href={href} target="_blank" rel="noopener noreferrer" className={styles.followGhost}>
                    <Icon className={styles.followIcon} aria-hidden="true" />
                    {label}
                  </a>
                ))}
            </div>
          </div>
        </div>
      </section>

      <FaqAccordion items={faqData.about} />
    </main>
  );
}
