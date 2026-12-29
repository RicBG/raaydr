/**
 * THE SHARE CARDS (rows 9848 and 9850, Ric 29 December 2026: "Alright, sick. Yeah, I approve.").
 *
 * What WhatsApp, LinkedIn, X and Facebook draw when a raaydr.com page is shared. One 1200 by 630 JPEG per main page, in the site v2
 * look, drawn ONCE by `scripts/og/build-share-cards.mjs` from the spec on row 9850 and committed to `public/og/`. Nothing is drawn on
 * a request, so a card costs the page no speed: it is a static file the sharing site fetches.
 *
 * THIS FILE IS PLAIN DATA ON PURPOSE, with no imports, so the script can read it with Node and the pages and the tests can read it
 * with the build. It is the only place a card's words are written. The words of an audience page's card are that page's hero
 * headline, and `shareCards.test.ts` fails if they drift from `audienceData.ts`.
 *
 * A "no photo" card is drawn with the glow alone. There is no URL on any card: the sharing site already shows the domain.
 */

export type ShareCard = {
  /** the file in `public/og/`, without the folder */
  file: string;
  /** a short line over the headline, in the mono face; none on the home card */
  eyebrow?: string;
  /** the headline, one entry per forced line break */
  headline: readonly string[];
  /** one line under the headline */
  sub?: string;
  /** a photo from `public/site-v2/img/` (or an absolute URL, for a Pulse hero) for the right hand 700px; none for the glow alone */
  photo?: string;
  /** `home`: no photo, a wide column and a very large headline. Otherwise the standard column. */
  size?: "home" | "wide" | "standard";
};

export const SHARE_CARD_FOLDER = "/og";

export const SHARE_CARDS: Record<string, ShareCard> = {
  "/": {
    file: "home.jpg",
    headline: ["Attention pays."],
    sub: "Music streaming where your subscription goes to the artists you play.",
    size: "home",
  },
  "/artists": {
    file: "artists.jpg",
    eyebrow: "For artists",
    headline: ["Thousands of listeners.", "Pocket change."],
    sub: "Get paid by the fans who actually play you.",
    photo: "h_artists.webp",
  },
  "/for-listeners": {
    file: "for-listeners.jpg",
    eyebrow: "For listeners",
    headline: ["Your favourite artist should know your name."],
    sub: "Your money follows what you actually play.",
    photo: "h_listeners.webp",
  },
  "/tastemakers": {
    file: "tastemakers.jpg",
    eyebrow: "For tastemakers",
    headline: ["Put someone on.", "Get paid for it."],
    sub: "Back music early and earn for your taste.",
    photo: "h_tastemakers.webp",
  },
  "/producers": {
    file: "producers.jpg",
    eyebrow: "For producers",
    headline: ["Your name\u2019s on the credits.", "Your money should be too."],
    sub: "Your split lands every month, paid direct by RAAYDR.",
    photo: "p_producers.webp",
  },
  "/songwriters": {
    file: "songwriters.jpg",
    eyebrow: "For songwriters",
    headline: ["You wrote it.", "You should be paid for it every month."],
    sub: "Set once by the artist, paid direct by RAAYDR.",
    photo: "h_writer.webp",
  },
  "/about": {
    file: "about.jpg",
    eyebrow: "About",
    headline: ["Built for the culture.", "Owned by the community."],
    sub: "An independent platform that pays the artists you actually play.",
    size: "wide",
  },
  "/how-it-works": {
    file: "how-it-works.jpg",
    eyebrow: "How it works",
    headline: ["One subscription.", "Everyone paid."],
    sub: "See how everyone on RAAYDR gets paid.",
    size: "wide",
  },
  "/pulse": {
    file: "pulse.jpg",
    eyebrow: "The blog",
    headline: ["Honest answers about the music economy."],
    sub: "Numbers and models on streaming royalties.",
    size: "wide",
  },
};

/** the card a page with no card of its own (the legal pages, Help, Contact, the calculators) shows: the home card */
export const DEFAULT_SHARE_CARD = SHARE_CARDS["/"];

export const shareCardUrl = (card: ShareCard) => `${SHARE_CARD_FOLDER}/${card.file}`;

/** a Pulse post's card file: `pulse-<slug>.jpg`, drawn from the post's title and its hero */
export const pulseCardFile = (slug: string) => `pulse-${slug}.jpg`;
export const pulseCardUrl = (slug: string) => `${SHARE_CARD_FOLDER}/${pulseCardFile(slug)}`;

/** the card for a root relative path ("/artists"); the home card where there is none */
export function shareCardForPath(path: string): ShareCard {
  return SHARE_CARDS[path] ?? DEFAULT_SHARE_CARD;
}

/** `og:image:alt`: what the card says, in one sentence, since a card is a picture of words */
export function shareCardAlt(card: { eyebrow?: string; headline: readonly string[]; sub?: string }): string {
  const parts = [card.eyebrow, card.headline.join(" "), card.sub].filter(Boolean) as string[];
  return `RAAYDR. ${parts.join(". ").replace(/\.\./g, ".")}`.replace(/([.?!])\./g, "$1");
}
