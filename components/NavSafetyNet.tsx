"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import {
  NAV_BLANK_CHECK_MS,
  NAV_STALL_MS,
  blankReloadKey,
  isBlankPage,
  watchedNavigation,
} from "@/lib/navSafetyNet";

/*
 * Row 9651 item B. If a page change sticks or lands on a blank page, load the page the plain way, which is what the reload
 * the visitor was having to do by hand does. Renders nothing. Rules and numbers: `lib/navSafetyNet.ts`.
 */
export default function NavSafetyNet() {
  const pathname = usePathname();
  const stall = useRef(0);
  const first = useRef(true);

  /* The address changed, so the page change did not stick: stop the stall timer, and look at what landed. */
  useEffect(() => {
    if (stall.current) {
      window.clearTimeout(stall.current);
      stall.current = 0;
    }
    if (first.current) {
      first.current = false;
      return;
    }
    const check = window.setTimeout(() => {
      const main = document.querySelector("main");
      if (!isBlankPage(main ? main.innerText : null)) return;
      try {
        const key = blankReloadKey(pathname);
        if (window.sessionStorage.getItem(key)) return;
        window.sessionStorage.setItem(key, "1");
      } catch {
        return; // no storage means no way to stop a loop, so do not risk one
      }
      window.location.reload();
    }, NAV_BLANK_CHECK_MS);
    return () => window.clearTimeout(check);
  }, [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const to = watchedNavigation({
        href: a.href,
        currentHref: window.location.href,
        target: a.target,
        download: a.hasAttribute("download"),
        button: e.button,
        modified: e.metaKey || e.ctrlKey || e.shiftKey || e.altKey,
      });
      if (!to) return;
      const startedAt = window.location.pathname;
      window.clearTimeout(stall.current);
      stall.current = window.setTimeout(() => {
        stall.current = 0;
        if (window.location.pathname === startedAt) window.location.assign(to);
      }, NAV_STALL_MS);
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      window.clearTimeout(stall.current);
    };
  }, []);

  return null;
}
