/*
 * A "Sign up now" PILL THAT HAS SCROLLED UP UNDER THE NAV (row 9127, Riz's check of step 9).
 *
 * The nav is fixed and transparent until a page turns its `bar` on, and each page turns it on only over the
 * dark sections. So over a pale or coloured section (the audience hero, the About card, the home hero) an
 * in-page pill that scrolled up behind the nav showed through the transparent strip, right under the logo on a
 * phone: a second dark "Sign up now" sitting on the wordmark next to the nav's own pill. Measured on a local
 * build at 390 and 375 on all six pages: 6 to 10 overlapping scroll positions each, none of them on the
 * prototype's dark sections, which is why the existing rule never saw it.
 *
 * This answers one question, once per frame: is any pill from the page (not the nav's own, not the menu's)
 * inside the nav's 80px strip, or about to be (it is looked for 56px early, because the bar takes .3s to fade in)? The page then gives the nav its bar for that moment, so the logo and the nav's
 * one Sign up pill read cleanly. The list of pills is read once, on mount, and `checkVisibility` skips a pill
 * that is hidden or faded to nothing so a pill that is not drawn never raises a bar.
 */
export const NAV_STRIP = 80;
/** the bar fades in over .3s, so it starts while the pill is still this far below the strip and is solid by the time the pill reaches the logo */
const LEAD = 56;

export function pillsUnderNav(root: HTMLElement): () => boolean {
  const pills = [...root.querySelectorAll<HTMLElement>(".sbtn")].filter((e) => !e.closest("#nav") && !e.closest("#menu"));
  return () =>
    pills.some((e) => {
      const r = e.getBoundingClientRect();
      if (r.bottom <= 0 || r.top >= NAV_STRIP + LEAD) return false;
      return e.checkVisibility ? e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : true;
    });
}
