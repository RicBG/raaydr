"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import { isTouchPhone } from "@/lib/webgl";

/*
 * ROW 9817 item 8 (row 9812): THE PAGE CHANGE ON A TOUCH PHONE, WITHOUT THE VIEW TRANSITIONS API.
 *
 * `RouteTransition` gives a phone `default="none"`, because the browser's view transition snapshots the page being left and the page
 * arriving as full size textures and that is what killed the tab (rows 9736, 9756, 9764). So a phone changes page with no animation at
 * all. Ric wants a page transition that does not cost speed or SEO, so this adds the lightest thing that reads as one: the arriving
 * page's `<main>` fades in and lifts a few pixels, in CSS (`.page-arrive` in globals.css). Opacity and transform only, about 220ms.
 * There is no snapshot, no clone of the old page, no filter and no blur, and the header and footer are not touched because only
 * `<main>` carries the class.
 *
 * IT NEVER DELAYS CONTENT. The page is in the server's HTML and is painted at once on a first load: this does nothing on the first
 * render at all, so first paint, LCP and CLS of a page load are exactly what they were. It runs only on a client side page change, in a
 * layout effect, which is after the new page's DOM is in and BEFORE it is painted, so the first frame is the start of the fade and not
 * a flash of the finished page. Nothing is hidden from the server render (the fade starts from the rendered page, never `display: none`
 * or `visibility: hidden`), and with `prefers-reduced-motion: reduce` it does not run.
 *
 * Desktop and iPad keep the view transition they have: `isTouchPhone` is the same test `RouteTransition` uses, so the two never
 * both run. Renders nothing. The class is taken off when the animation ends, or after a safety timeout, so it never stays on.
 */
export default function PageArrival() {
  const pathname = usePathname();
  const first = useRef(true);

  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!isTouchPhone()) return;
    if (typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const main = document.querySelector("main");
    if (!main) return;
    const off = () => main.classList.remove("page-arrive");
    main.classList.add("page-arrive");
    main.addEventListener("animationend", off, { once: true });
    const safety = window.setTimeout(off, 600);
    return () => {
      window.clearTimeout(safety);
      main.removeEventListener("animationend", off);
      off();
    };
  }, [pathname]);

  return null;
}
