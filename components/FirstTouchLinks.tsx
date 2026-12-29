"use client";

import { useEffect } from "react";
import { CONSENT_CHANGE_EVENT } from "@/lib/consent";
import { carriedDoorHref, isAppDoor, syncFirstTouchCookie } from "@/lib/firstTouch";

/**
 * Carries where a visitor came from into the app's sign up doors (rows 9880 and 9905; the argument is in `lib/firstTouch.ts`).
 *
 * TWO JOBS, ONE COMPONENT, MOUNTED ONCE IN THE ROOT LAYOUT:
 *
 *   1. At the moment a link into `/signup`, `/join` or `/login` is used (click, middle click, keyboard, and the long press or right click
 *      that copies the address), its `href` takes the touch: the utm keys, `ft_ref` and `ft_path`, never replacing a key the link already
 *      has. It is done at that moment rather than by rewriting every link on every render, for two reasons: React owns the `href` of a link
 *      like `ApplyLink`, and a rewrite made outside it would be undone by its next render; and a link nobody uses costs nothing. Nothing is
 *      stored: the touch is read from the navigation entry and `document.referrer` each time.
 *   2. The cookie `raaydr_ft`, which is set only while `effectiveConsent()` is "granted", is kept in step with the choice: set when they
 *      agree (and again on any later page of a visit that began with a campaign), removed when they withdraw.
 */
export default function FirstTouchLinks() {
  useEffect(() => {
    function carry(event: Event) {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      const href = anchor.href;
      if (!isAppDoor(href)) return;
      const carried = carriedDoorHref(href);
      if (carried !== href) anchor.href = carried;
    }
    const events = ["click", "auxclick", "contextmenu"] as const;
    for (const name of events) document.addEventListener(name, carry, true);

    syncFirstTouchCookie();
    window.addEventListener(CONSENT_CHANGE_EVENT, syncFirstTouchCookie);

    return () => {
      for (const name of events) document.removeEventListener(name, carry, true);
      window.removeEventListener(CONSENT_CHANGE_EVENT, syncFirstTouchCookie);
    };
  }, []);

  return null;
}
