"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent } from "react";
import ApplyLink from "@/components/ApplyLink";
import { platformLoginUrl, platformSubscribeUrl } from "@/lib/siteConfig";
import GetAppLink from "./GetAppLink";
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
 * nothing. The Who it's for photo menu came in step 3 (row 8828).
 *
 * Section anchors (`#who`, `#appb`, `#join`) are the prototype's own section ids. They
 * land as each section is ported, so until then they scroll nowhere.
 */
/*
 * ROW 9911 items 3 and 4: THE MENU HOP IS ONE MOVE, AND THE MENU CARRIES ACROSS THE PAGE CHANGE.
 *
 * Ric's phone recording showed the old close, a circle shrinking to the top right with the new page behind it, drawing a second shape
 * (a purple wedge bottom left, a pink curve) and menu text and new page text on screen together. Two causes, both fixed here:
 * the menu was unmounting mid wipe (the home page and the audience pages draw their own `SiteNav`, so a hop between them replaces
 * the instance that was closing), and a `clip-path` circle animated on a full screen fixed layer is not clean in WebKit.
 *
 * So a tap on an internal link no longer closes the menu. It leaves the menu up, marks the hop here in module scope (which survives a
 * client side page change), and the page changes UNDER the opaque menu. When the new page is in, the menu fades out (opacity only,
 * 220ms) while the page rises behind it (`.page-arrive`, globals.css). If the hop comes from a `SiteNav` that is replaced, the new
 * one starts open and quiet (no wipe in) and fades. If it never lands, the menu closes itself after `HOLD_MS`.
 */
let carriedAt = 0;
const HOLD_MS = 2000;
const hopIsFresh = () => carriedAt > 0 && Date.now() - carriedAt < HOLD_MS;
const pathOf = (href: string) => {
  try {
    return new URL(href, "https://x.invalid").pathname;
  } catch {
    return href;
  }
};

const PEOPLE = [
  { href: "/for-listeners", label: "I’m a listener" },
  { href: "/artists", label: "I’m an artist" },
  { href: "/producers", label: "I’m a producer" },
  { href: "/songwriters", label: "I’m a songwriter" },
  { href: "/tastemakers", label: "I’m a tastemaker" },
] as const;

/*
 * THE WHO IT'S FOR MENU (prototype v0.21 `.mxw`, signed off in full on 20 December, row 8824): five
 * colour cards, one per audience, each with a generated photo from `public/site-v2/img`. Songwriter
 * is the one photo that needs brightening (`.br` in the prototype) because the picture is dark.
 * Every card goes to its own route. It opens on hover and on keyboard focus, as in the prototype;
 * on a phone the full screen menu below lists the same five as links.
 */
type Card = {
  href: string;
  c: string;
  /** the generated photo, `public/site-v2/img` */
  img: string;
  /** the silhouette, the same four people the home page's Who it's for panels use (`whoPanels.ts`) */
  sil: string;
  art: string;
  role: string;
  line: string;
  bright?: boolean;
};
/*
 * WHICH PICTURE THE MENU CARDS CARRY (Ric, 27 December, row 9404 item 5, Riz's call on "I'm unsure if I want to
 * go back to the silhouettes rather than images. Think about it"): the SILHOUETTES, so there is one set of
 * people across the home page, the menu and the audience pages, with colour carrying the meaning. The photos
 * stay in `public/site-v2/img` and in `CARDS` below; changing this one word to "photos" brings them back.
 */
const MENU_PEOPLE: "silhouettes" | "photos" = "silhouettes";
const CARDS: readonly Card[] = [
  { href: "/for-listeners", c: "#3bce7b", img: "h_listeners", sil: "s12", art: "I’m a", role: "listener", line: "Get closer to the artists you play" },
  { href: "/artists", c: "#eba83a", img: "h_singer", sil: "s06", art: "I’m an", role: "artist", line: "Paid by the people who play you" },
  { href: "/producers", c: "#3fc8d6", img: "h_credits", sil: "s14cap", art: "I’m a", role: "producer", line: "Your split, every month" },
  { href: "/songwriters", c: "#8ab4ff", img: "h_writer", sil: "s14", art: "I’m a", role: "songwriter", line: "Your name and your share", bright: true },
  { href: "/tastemakers", c: "#e585ac", img: "h_tastemakers", sil: "s08", art: "I’m a", role: "tastemaker", line: "Put someone on, get paid" },
];

/**
 * `home` is true on the home page and the five audience pages, which have a Day One block of their own to
 * scroll to. Everywhere else (row 9077: the Pulse, About, Help, the legal pages, the tools, Contact) there is
 * no `#join` on the page, so "Sign up now" goes to the one on the home page.
 */
/**
 * `cta` is the audience pages' own pill (row 9190): the words ("Apply now" where the audience applies) and where it goes.
 * `applyBase` makes it a link to the platform application that carries the visitor's own UTMs; otherwise `href` is an
 * anchor on the page.
 */
export type NavCta = { label: string; href?: string; applyBase?: string };

export default function SiteNav({ home = true, cta }: { home?: boolean; cta?: NavCta }) {
  const join = cta?.href ?? (home ? "#join" : "/#join");
  const label = cta?.label ?? "Sign up now";
  const pathname = usePathname();
  /* a menu carried over from the page we came from starts open and is not wiped in again (row 9911 item 4) */
  const [carried] = useState(() => hopIsFresh());
  const [open, setOpen] = useState(carried);
  const [quiet, setQuiet] = useState(carried);
  const openRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const lastPath = useRef(pathname);
  const hold = useRef(0);
  const settling = useRef(0);
  /* whether the last thing the visitor did was press a key. Only then does focus move into and out of the menu with a ring: a tap must never leave a focus ring on the close button (row 9911 item 2). */
  const modality = useRef<"key" | "pointer">("pointer");

  const settle = () => {
    window.clearTimeout(hold.current);
    cancelAnimationFrame(settling.current);
    /* two frames, so the new page has been painted under the opaque menu before it starts to fade */
    settling.current = requestAnimationFrame(() => {
      settling.current = requestAnimationFrame(() => {
        carriedAt = 0;
        modality.current = "pointer";
        setOpen(false);
      });
    });
  };

  useEffect(() => {
    const key = () => {
      modality.current = "key";
    };
    const pointer = () => {
      modality.current = "pointer";
    };
    addEventListener("keydown", key, true);
    addEventListener("pointerdown", pointer, true);
    return () => {
      removeEventListener("keydown", key, true);
      removeEventListener("pointerdown", pointer, true);
    };
  }, []);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      if (carried) settle();
      return;
    }
    if (modality.current !== "key") {
      if (open) menuRef.current?.focus({ preventScroll: true });
      return;
    }
    (open ? closeRef.current : openRef.current)?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  /* the address changed: the page we tapped towards is in, so the menu can fade */
  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    if (open && hopIsFresh()) settle();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    addEventListener("keydown", onKey);
    return () => {
      removeEventListener("keydown", onKey);
      window.clearTimeout(hold.current);
      cancelAnimationFrame(settling.current);
    };
  }, []);

  /* a tap on an internal link: keep the menu up while the page changes under it, unless there is no page change to wait for */
  const hop = (href: string) => (e: ReactMouseEvent<HTMLAnchorElement>) => {
    const plain = e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && !e.defaultPrevented;
    if (!plain || pathOf(href) === location.pathname) {
      setOpen(false);
      return;
    }
    carriedAt = Date.now();
    window.clearTimeout(hold.current);
    hold.current = window.setTimeout(() => {
      carriedAt = 0;
      setOpen(false);
    }, HOLD_MS);
  };

  const openMenu = () => {
    setQuiet(false);
    setOpen(true);
  };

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
          <Link href="/how-it-works">
            How it works
          </Link>
          <div className="dd">
            <Link href="/#who" data-to="who" aria-haspopup="true">
              Who it’s for
            </Link>
            <div className="mxw">
              <p className="mxh">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/site-v2/img/mark.svg" alt="" />
                Find your way in
              </p>
              {CARDS.map((c) => (
                <Link key={c.href} href={c.href} style={{ "--c": c.c } as CSSProperties}>
                  {MENU_PEOPLE === "photos" ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img className={c.bright ? "ph br" : "ph"} src={`/site-v2/img/${c.img}.webp`} alt="" />
                  ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img className="sv" data-sil={c.sil} src={`/site-v2/img/${c.sil}.webp`} alt="" />
                  )}
                  <em>{c.art}</em>
                  <b>{c.role}</b>
                  <span>{c.line}</span>
                </Link>
              ))}
            </div>
          </div>
          <Link href="/pulse">Blog</Link>
          <Link href="/about">About</Link>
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
        <GetAppLink className="lg" placement="header">
          Get the app
        </GetAppLink>
        {cta?.applyBase ? (
          <ApplyLink className="sbtn" base={cta.applyBase}>
            {label}
          </ApplyLink>
        ) : (
          <Link className="sbtn" href={join} data-to="join">
            {label}
          </Link>
        )}
        <button
          id="mb"
          ref={openRef}
          type="button"
          aria-label="Open menu"
          aria-expanded={open}
          onClick={openMenu}
        >
          <svg width="20" height="14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="M1 2h18M1 12h12" />
          </svg>
        </button>
      </nav>
      <div id="menu" ref={menuRef} tabIndex={-1} className={open ? (quiet ? "o q" : "o") : undefined} role="dialog" aria-label="Menu" aria-hidden={!open}>
        <button id="mx" ref={closeRef} type="button" aria-label="Close menu" onClick={() => setOpen(false)}>
          <svg width="18" height="18" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
            <path d="M2 2l14 14M16 2L2 16" />
          </svg>
        </button>
        <Link href="/" onClick={hop("/")}>
          Home
        </Link>
        <Link href="/how-it-works" onClick={hop("/how-it-works")}>
          How it works
        </Link>
        <p>Who it’s for</p>
        {PEOPLE.map((p) => (
          <Link key={p.label} href={p.href} onClick={hop(p.href)}>
            {p.label}
          </Link>
        ))}
        <p>Join</p>
        <Link href="/pulse" onClick={hop("/pulse")}>
          Blog
        </Link>
        <Link href="/about" onClick={hop("/about")}>
          About
        </Link>
        <Link href="/contact" onClick={hop("/contact")}>
          Contact
        </Link>
        <GetAppLink placement="menu" onClick={() => setOpen(false)}>
          Get the app
        </GetAppLink>
        {cta?.applyBase ? (
          <ApplyLink className="sbtn ink" base={cta.applyBase} onClick={() => setOpen(false)}>
            {label}
          </ApplyLink>
        ) : (
          <Link className="sbtn ink" href={join} data-to="join" onClick={hop(join)}>
            {label}
          </Link>
        )}
        {/* The Subscribe door in the open menu (main's #134, rows 9583 and 9586, 9808). */}
        <a className="door" href={platformSubscribeUrl} onClick={() => setOpen(false)}>
          Subscribe or manage your account
        </a>
      </div>
    </>
  );
}
