"use client";

import { useEffect } from "react";
import { carriedDoorHref, isAppDoor } from "@/lib/firstTouch";

/**
 * Carries where a visitor came from into the app's sign up doors (rows 9880, 9905 and 9974; the argument is in `lib/firstTouch.ts`).
 *
 * MOUNTED ONCE IN THE ROOT LAYOUT. At the moment a link into `/signup`, `/join` or `/login` is used (click, middle click, keyboard, and the
 * long press or right click that copies the address), its `href` takes the touch: the visitor's own utm set in place of the link's, if they
 * arrived with one, plus `ft_ref` and `ft_path`. It is done at that moment rather than by rewriting every link on every render, for two
 * reasons: React owns the `href` of a link like `ApplyLink`, and a rewrite made outside it would be undone by its next render; and a link
 * nobody uses costs nothing. Nothing is stored and no cookie is set: the touch is read from the navigation entry and `document.referrer`
 * each time.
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
    return () => {
      for (const name of events) document.removeEventListener(name, carry, true);
    };
  }, []);

  return null;
}
