"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useSyncExternalStore } from "react";
import { hasAppMarker, withAppMarker } from "@/lib/legalChrome";

/*
 * Reads whether the address carries the app marker (`?app=1`, row 9636) without `useSearchParams`, which would push the
 * whole page behind a Suspense boundary and out of the static HTML. `useSyncExternalStore` renders the server snapshot
 * first, on the server and during hydration, then the real value, so there is no mismatch and the pages stay static.
 *
 * `serverValue` is what the HTML says before the browser knows. The legal only gate passes `true` (link free is the safe
 * default, so the HTML a reviewer could see never holds the full navigation); links pass `false` (a plain address).
 *
 * The address changes by `pushState` on a client navigation, which fires no event, so a reader that must follow it reads
 * again when its parent renders (the gate does, on the pathname). `popstate` covers back and forward.
 */
function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
}

export function useAppMarker(serverValue: boolean): boolean {
  return useSyncExternalStore(
    subscribe,
    () => hasAppMarker(window.location.search),
    () => serverValue,
  );
}

/** A link between legal pages that keeps `?app=1` when the visitor arrived with it. */
export function MarkedLink({ href, ...rest }: ComponentProps<typeof Link> & { href: string }) {
  const marked = useAppMarker(false);
  return <Link href={withAppMarker(href, marked)} {...rest} />;
}
