"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { SILHOUETTES } from "@/lib/silhouettes";
import { shuffle } from "@/lib/shuffle";
import { useMaskedReveal } from "@/lib/useMaskedReveal";
import { useParallax } from "@/lib/useParallax";
import { useReveal } from "@/lib/useReveal";
import Ring from "@/components/Ring";
import Silhouette from "@/components/Silhouette";
import HaloVideo from "@/components/HaloVideo";
import { type RaaydrAudience } from "@/components/PageSpectraNoise";
// Code-split the OGL background out of the initial bundle (the type import
// above is erased at build time, so it doesn't pull the module in).
const PageSpectraNoise = dynamic(
  () => import("@/components/PageSpectraNoise"),
  { ssr: false }
);
import LazyMount from "@/components/LazyMount";
import HeroCallout from "@/components/HeroCallout";
import TintedSection, {
  type TintedParagraph,
} from "@/components/TintedSection";
import TickerMarquee from "@/components/TickerMarquee";
import FaqAccordion from "@/components/FaqAccordion";
import type { FaqItem } from "@/lib/faqData";
import WaitlistForm, { type ROLES } from "@/components/WaitlistForm";
import styles from "./AudiencePage.module.css";

type Point = { title: string; body: string };

type AudiencePageProps = {
  eyebrow: string;
  title: string;
  lead: string;
  points: Point[];
  /** An optional emotional beat rendered as a full-width section between the
   *  hero and the numbered points — heading plus one or more body paragraphs,
   *  in the same treatment as the rest of the page. Omitted when absent. */
  beat?: { heading: string; body: string[] };
  /** A short standalone line rendered under the numbered points, before the
   *  calculator. Omitted when absent. */
  pointsNote?: string;
  /** A one line cross reference to the pledges, rendered under the numbered
   *  points in the same place on every audience page. Kept separate from
   *  `pointsNote` so a page can carry both, and so the pledge copy stays
   *  identifiable when /terms grows the matching clauses. Omitted when
   *  absent. */
  pledgeNote?: string;
  /** The full pledge section (components/sections/Pledges), rendered after the
   *  calculator. It carries the anchor the homepage pledge timeline deep links
   *  to, so only one page should pass it. Omitted when absent. */
  pledges?: React.ReactNode;
  /** A closing beat rendered immediately before the join CTA. Omitted when
   *  absent. */
  closing?: string;
  /** The audience colour — carried by the halo, never by flat UI. */
  color: string;
  /** Media stem for the living halo film (e.g. "artists") — also drives the
   *  top-of-page noise band's colour, since both key off the same audience
   *  identifier. Falls back to a static silhouette + code halo (and skips
   *  the noise band, with no audience to colour it) when absent. */
  halo?: RaaydrAudience;
  /** Preselect the waitlist role for this audience. */
  role?: (typeof ROLES)[number];
  /** Source tag persisted with the signup so this page's captures can be told
   *  apart in the email tool (e.g. "artists-page"). */
  waitlistSource?: string;
  /** A second waitlist capture rendered immediately above the calculator, with its own
   *  analytics source so the two positions can be told apart. Board row 1075; only
   *  `/artists` sets it today. Omitted entirely when absent, so no other page changes. */
  calculatorCapture?: { source: string };
  /** An earnings calculator specific to this audience (producer/songwriter
   *  split, tastemaker fund) — rendered between the points and the join
   *  section. Omitted entirely (not just hidden) when a page has none. */
  calculator?: React.ReactNode;
  /** A full-bleed animated-gradient callout rendered after the numbered points
   *  and before the calculator. Needs `halo` set (it drives the gradient
   *  colour). While it is on screen the page's PageSpectraNoise is unmounted,
   *  so only one heavy WebGL context is ever live. Omitted when absent. */
  heroCallout?: { heading: string; body: string; boldNote?: string };
  /** Lighter tinted add-ons (a softly tinted band, no WebGL) rendered in order
   *  after the Hero Callout and before the calculator — "coming soon" lines and
   *  secondary sections. Omitted when absent. */
  tintSections?: {
    heading?: string;
    /** Several paragraphs share one tint band rather than seaming two washes
     *  together as consecutive sections. */
    body: TintedParagraph | TintedParagraph[];
    dotPulse?: boolean;
    boldNote?: string;
    /** Sit above the Hero Callout rather than after it — directly under the
     *  marquee when that is placed above the callout too. */
    beforeCallout?: boolean;
  }[];
  /** Optional ticker marquee rendered just above the tinted sections, in place
   *  of the first section's heading. Same tilted bands as the homepage. Set
   *  `beforeCallout` to move it up above the Hero Callout instead, or
   *  `tuckUnder` to drop the gap below so what follows sits under the bands. */
  tintMarquee?: {
    top: string;
    middle: string;
    bottom: string;
    beforeCallout?: boolean;
    tuckUnder?: boolean;
  };
  /** FAQ items for this page's closing FAQ section, rendered after everything
   *  else and before the site footer. Omitted when absent. */
  faqItems?: FaqItem[];
  /** An APPLICATION replaces the waitlist capture in the `#join` section.
   *
   *  Ric, 11 November 21:49, board row 5347: tastemakers **apply**, there is no tastemaker
   *  waitlist, and the form on this page was still collecting one. Row 5369 extends the same
   *  move to artists. Listeners no longer wait on a list: sign up is open and free since
   *  the app reached the stores (row 9808, replacing the 29 October ruling), and the listener
   *  calls to action go to the free account (`platformJoinUrl` in lib/siteConfig).
   *
   *  When it is set, `#join` renders the button and its line INSTEAD of `WaitlistForm`, so
   *  there is no path left on the page that writes a row nobody reads. The hero and header
   *  calls to action already point at `#join`, so they land on the button without changing. */
  applyCta?: {
    /** The button label, e.g. "Apply to join". */
    label: string;
    /** The platform application URL, UTMs included — see `applyUrl` in lib/siteConfig. */
    href: string;
    /** The line under the button. Says what applying involves, so the button is not the
     *  first time somebody learns they are about to be asked questions. */
    note: string;
  };
};

export default function AudiencePage({
  eyebrow,
  title,
  lead,
  points,
  color,
  halo,
  role,
  calculator,
  calculatorCapture,
  beat,
  pointsNote,
  pledgeNote,
  pledges,
  closing,
  heroCallout,
  tintSections,
  tintMarquee,
  waitlistSource,
  faqItems,
  applyCta,
}: AudiencePageProps) {
  const headerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const figureRef = useRef<HTMLDivElement>(null);
  const beatHeadingRef = useRef<HTMLHeadingElement>(null);
  const beatRef = useRef<HTMLDivElement>(null);
  const pointsRef = useRef<HTMLDivElement>(null);
  const closingRef = useRef<HTMLDivElement>(null);
  const joinRef = useRef<HTMLDivElement>(null);
  const calloutRef = useRef<HTMLElement>(null);
  useReveal(headerRef);
  useMaskedReveal(titleRef);
  useParallax(figureRef, 1.05, 240);
  useMaskedReveal(beatHeadingRef);
  useReveal(beatRef);
  useReveal(pointsRef);
  useReveal(closingRef);
  useReveal(joinRef);

  // Tinted sections split around the Hero Callout, so a page can seat one
  // between the marquee and the callout rather than only after it.
  const beforeCalloutSections = tintSections?.filter((s) => s.beforeCallout) ?? [];
  const afterCalloutSections = tintSections?.filter((s) => !s.beforeCallout) ?? [];

  // Client-only randomness, deferred a frame so server and client markup
  // agree and hydration stays clean. Only used for the static fallback.
  const [face, setFace] = useState<string | null>(null);
  useEffect(() => {
    if (halo) return;
    const frame = requestAnimationFrame(() => setFace(shuffle(SILHOUETTES)[0]));
    return () => cancelAnimationFrame(frame);
  }, [halo]);

  // One IntersectionObserver drives the single-WebGL-context rule: while the
  // Hero Callout is on screen its gradient is the only live context, and the
  // full-page PageSpectraNoise (which is fixed, so it never scrolls off on its
  // own) is unmounted. Both flip from this one boolean in a single React
  // commit, so the two are never live at once.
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
  }, [heroCallout, halo]);

  const showCallout = Boolean(heroCallout && halo);

  return (
    <main
      className={styles.page}
      style={{ "--halo-color": color } as React.CSSProperties}
    >
      {/*
        THE BACKGROUND WAITS FOR THE PAGE TO LOAD BEFORE IT BUILDS ITSELF.

        Board rows 1078 and 1082. `raaydr.com/artists` killed iOS Safari's content
        process for a real visitor Ric sent the link to, the night before paid ads
        pointed at that page. That message is nearly always memory.

        Ric ruled what changes and what does not: *"I don't want the functionality to
        change, because that's the beauty of people landing... We just have to find a way
        to load them quicker. I don't mind the preload, but when the preload finishes,
        everything should load, or at least the halo should load... The problem before was
        everything was trying to load at once and it didn't need to."*

        So nothing here is removed or downgraded. What changes is WHEN this starts.

        Until now this WebGL surface was created during hydration, which put its context
        creation and shader compilation (on an iPhone, a main-thread stall measured in
        seconds) alongside the halo film's download, React hydrating, six web fonts and
        GSAP. All at once, which is the sentence above. `LazyMount` holds it until the
        `load` event, so the film has finished arriving before the GL context is built.
        Serial rather than simultaneous, which lowers the peak that was killing the tab.

        `eager` because this layer is `position: fixed` and therefore always in view:
        an IntersectionObserver has nothing useful to say about it, and waiting for its
        first callback would only add a round trip. `eager` skips the observer, NOT the
        load gate, which is the part that matters here.

        `persistent` so LazyMount never tears it down on its own. Teardown here is the
        `calloutActive` conditional immediately around this block, which is the existing
        single-context rule: while the Hero Callout's gradient is on screen this is
        unmounted, so the two are never alive together. That rule is untouched.
      */}
      {halo && !calloutActive && (
        <div className={styles.noiseBg}>
          <LazyMount eager persistent style={{ position: "absolute", inset: 0 }}>
            <PageSpectraNoise audience={halo} />
          </LazyMount>
        </div>
      )}

      <section className={styles.hero}>
        <div className={`container ${styles.heroGrid}`}>
          <div ref={headerRef} className={styles.heroCopy}>
            <p className="eyebrow" data-reveal>
              {eyebrow}
            </p>
            <h1 ref={titleRef} className={`display-section ${styles.title}`}>
              {title}
            </h1>
            <p className={styles.lead} data-reveal>
              {lead}
            </p>
          </div>
          <div
            ref={figureRef}
            className={halo ? styles.figureVideo : styles.figure}
          >
            {halo ? (
              <HaloVideo name={halo} className={styles.haloVideo} />
            ) : (
              <>
                <div className={styles.halo}>
                  <Ring mode="halo" />
                </div>
                <Silhouette src={face} className={styles.portrait} />
              </>
            )}
          </div>
        </div>
      </section>

      {beat && (
        <section className={styles.beat}>
          <div className={`container ${styles.beatInner}`}>
            <h2
              ref={beatHeadingRef}
              className={`display-section ${styles.beatHeading}`}
            >
              {beat.heading}
            </h2>
            <div ref={beatRef} className={styles.beatBody}>
              {beat.body.map((para) => (
                <p key={para} data-reveal>
                  {para}
                </p>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className={styles.points}>
        <div className="container">
          <div ref={pointsRef}>
            <div
              className={styles.pointsGrid}
              style={{ "--points-count": points.length } as React.CSSProperties}
            >
              {points.map((point, i) => (
                <div key={point.title} className={styles.point} data-reveal>
                  <span className={`mono-figure ${styles.pointNumber}`} aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h2 className={styles.pointTitle}>{point.title}</h2>
                  <p className={styles.pointBody}>{point.body}</p>
                </div>
              ))}
            </div>
            {pointsNote && (
              <p className={styles.pointsNote} data-reveal>
                {pointsNote}
              </p>
            )}
            {pledgeNote && (
              <p className={styles.pledgeNote} data-reveal>
                {pledgeNote}
              </p>
            )}
          </div>
        </div>
      </section>

      {/*
        A SECOND CAPTURE, IMMEDIATELY ABOVE THE CALCULATOR. Board row 1075.

        Ric: *"I want to have it in two places. So leave it where it is now on the artist
        page and then have another one that is above the, just above the calculator."*

        From 1 October the ads drive artists here, and a form only at the foot of a long
        page is a long way down for somebody who arrived already intending to apply.

        THE ONE AT `#join` IS UNTOUCHED, and so are the hero and header calls to action,
        which still point at `#join`. Ric was explicit about the first; the second is a
        separate decision and has been raised rather than assumed.

        IT CARRIES ITS OWN SOURCE so `waitlist_signups.source` can answer which position
        actually converts. Without that we would have doubled the surface area and
        learned nothing, and it is a column Ric reads.
      */}
      {calculatorCapture && (
        <section className={styles.calcCapture}>
          <div className="container">
            <div data-reveal>
              <WaitlistForm
                variant="closing"
                defaultRole={role}
                source={calculatorCapture.source}
              />
            </div>
          </div>
        </section>
      )}

      {calculator && (
        <section className={styles.calcSection} id="calculator">
          <div className="container">
            <p className="eyebrow" data-reveal>
              Do the maths
            </p>
            {calculator}
          </div>
        </section>
      )}

      {pledges}

      {/* Above the callout the bands keep their natural bottom overlap, so
          whatever follows tucks up under the last band rather than clearing
          it — and gets padded to keep its own copy out from behind it. */}
      {tintMarquee?.beforeCallout && (
        <TickerMarquee
          top={tintMarquee.top}
          middle={tintMarquee.middle}
          bottom={tintMarquee.bottom}
        />
      )}

      {beforeCalloutSections.map((section, i) => (
        <TintedSection
          key={section.heading ?? String(section.body)}
          heading={section.heading}
          body={section.body}
          color={color}
          dotPulse={section.dotPulse}
          boldNote={section.boldNote}
          clearsMarquee={i === 0 && tintMarquee?.beforeCallout}
        />
      ))}

      {showCallout && halo && heroCallout && (
        <HeroCallout
          ref={calloutRef}
          audience={halo}
          color={color}
          heading={heroCallout.heading}
          body={heroCallout.body}
          boldNote={heroCallout.boldNote}
          active={calloutActive}
        />
      )}

      {tintMarquee && !tintMarquee.beforeCallout && (
        <TickerMarquee
          top={tintMarquee.top}
          middle={tintMarquee.middle}
          bottom={tintMarquee.bottom}
          spaceBelow={!tintMarquee.tuckUnder}
        />
      )}

      {afterCalloutSections.map((section, i) => (
        <TintedSection
          key={section.heading ?? String(section.body)}
          heading={section.heading}
          body={section.body}
          color={color}
          dotPulse={section.dotPulse}
          boldNote={section.boldNote}
          clearsMarquee={
            i === 0 && !tintMarquee?.beforeCallout && tintMarquee?.tuckUnder
          }
        />
      ))}

      {closing && (
        <section className={styles.closing}>
          <div className="container">
            <p ref={closingRef} className={styles.closingText} data-reveal>
              {closing}
            </p>
          </div>
        </section>
      )}

      <section className={styles.join} id="join">
        <div className="container">
          <div
            ref={joinRef}
            className={
              applyCta ? `${styles.joinInner} ${styles.joinApply}` : styles.joinInner
            }
          >
            <p className="eyebrow" data-reveal style={{ fontWeight: 700 }}>
              Join the first wave
            </p>
            {applyCta ? (
              /*
                AN APPLICATION, NOT A LIST. Board row 5347. The form that was here captured a
                waitlist signup for an audience that no longer has a waitlist, so it is replaced
                rather than hidden: a hidden form is still a path somebody can reach.

                A plain anchor rather than a client component. It leaves the site for the
                platform, so there is nothing to submit, nothing to validate and no state to
                hold, and `target` is deliberately absent: this is the end of the journey on
                this page and a new tab would leave the marketing page sitting behind it.
              */
              <div data-reveal className={styles.applyCta}>
                <a href={applyCta.href} className="btn">
                  {applyCta.label}
                </a>
                <p className={styles.applyNote}>{applyCta.note}</p>
              </div>
            ) : (
              <div data-reveal>
                <WaitlistForm
                  variant="closing"
                  defaultRole={role}
                  source={waitlistSource}
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {faqItems && <FaqAccordion items={faqItems} />}
    </main>
  );
}
