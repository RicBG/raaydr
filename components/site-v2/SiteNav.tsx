"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { platformLoginUrl } from "@/lib/siteConfig";
import { socialAccounts } from "@/lib/socials";

/*
 * The new home page's navigation, ported from prototype v0.21 (`#nav` and `#menu`).
 *
 * THE LOGO IS HOLDING A PLACE FOR THE OPENING. `.lo` is the target the opening's wordmark flies to
 * on scroll (`SiteHome` measures it), and `.sv2.lgofly .lo` hides it while the flying copy is on
 * its way, so there is never a second wordmark on screen.
 *
 * LINKS THAT ARE NOT HERE YET, AND WHY. The prototype also lists "Inside RAAYDR" (a menu of nine
 * feature pages) and "Pricing". Neither exists as a page on raaydr.com today (both answer 404,
 * checked 22 December 2026) and neither is signed off, so they are left out rather than pointed at
 * nothing. The Who it's for photo menu is step 3. Raised on row 8803's reply.
 *
 * Section anchors (`#how3`, `#who`, `#appb`, `#join`) are the prototype's own section ids. They
 * land as each section is ported, so until then they scroll nowhere.
 */
const PEOPLE = [
  { href: "/for-listeners", label: "I’m a listener" },
  { href: "/artists", label: "I’m an artist" },
  { href: "/producers-songwriters", label: "I’m a producer" },
  { href: "/producers-songwriters", label: "I’m a songwriter" },
  { href: "/tastemakers", label: "I’m a tastemaker" },
] as const;

export default function SiteNav() {
  const [open, setOpen] = useState(false);
  const openRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    (open ? closeRef.current : openRef.current)?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <nav id="nav" aria-label="Main">
        <Link className="lo" href="/" aria-label="RAAYDR home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="mk" src="/site-v2/img/mark.svg" alt="" />
          <span className="wm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/site-v2/img/word.svg" alt="" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/site-v2/img/word-ink.svg" alt="" />
          </span>
        </Link>
        <div className="ls">
          <Link href="/#how3">How it works</Link>
          <Link href="/#who" data-to="who">
            Who it’s for
          </Link>
          <Link href="/pulse">Posts</Link>
        </div>
        <span className="sp" />
        <span className="so">
          {socialAccounts.map(({ label, href, Icon }) => (
            <a key={label} href={href} aria-label={`RAAYDR on ${label}`} target="_blank" rel="noopener noreferrer">
              <Icon aria-hidden="true" />
            </a>
          ))}
        </span>
        <a className="lg" href={platformLoginUrl}>
          Log in
        </a>
        <Link className="lg" href="/#appb" data-to="appb">
          Get the app
        </Link>
        <Link className="sbtn" href="/#join" data-to="join">
          Sign up now
        </Link>
        <button
          id="mb"
          ref={openRef}
          type="button"
          aria-label="Open menu"
          aria-expanded={open}
          onClick={() => setOpen(true)}
        >
          <svg width="20" height="14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="M1 2h18M1 12h12" />
          </svg>
        </button>
      </nav>
      <div id="menu" className={open ? "o" : undefined} role="dialog" aria-label="Menu" aria-hidden={!open}>
        <button id="mx" ref={closeRef} type="button" aria-label="Close menu" onClick={() => setOpen(false)}>
          <svg width="18" height="18" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
            <path d="M2 2l14 14M16 2L2 16" />
          </svg>
        </button>
        <Link href="/" onClick={() => setOpen(false)}>
          Home
        </Link>
        <Link href="/#how3" onClick={() => setOpen(false)}>
          How it works
        </Link>
        <p>Who it’s for</p>
        {PEOPLE.map((p) => (
          <Link key={p.label} href={p.href} onClick={() => setOpen(false)}>
            {p.label}
          </Link>
        ))}
        <p>Join</p>
        <Link href="/pulse" onClick={() => setOpen(false)}>
          Posts
        </Link>
        <Link href="/#appb" onClick={() => setOpen(false)}>
          Get the app
        </Link>
        <Link className="sbtn ink" href="/#join" onClick={() => setOpen(false)}>
          Sign up now
        </Link>
      </div>
    </>
  );
}
