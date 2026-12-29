"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useAppMarker } from "@/components/AppMarker";
import { LEGAL_FULL_CHROME_ON_WEB, isLegalOnlyPath, showsLegalOnlyChrome } from "@/lib/legalChrome";

/**
 * Shows `children` (the full site header or footer) everywhere except the
 * legal only pages, where it shows `legal` instead. Both arrive as server
 * rendered nodes, so the choice is made from the pathname during the server
 * render too and the full navigation is never in the HTML of those pages.
 * Row 7729.
 *
 * Row 9636: with `LEGAL_FULL_CHROME_ON_WEB` on, the legal only chrome shows only when the address carries `?app=1`. The
 * HTML is rendered as legal only (marker unknown, the safe side) and the browser swaps to the full site chrome when
 * there is no marker. With the switch off nothing below the first two lines runs: it is row 7729 as it was.
 */
export default function ChromeGate({
  legal,
  children,
}: {
  legal: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  if (!isLegalOnlyPath(pathname)) return children;
  if (!LEGAL_FULL_CHROME_ON_WEB) return legal;
  return <MarkerGate pathname={pathname} legal={legal}>{children}</MarkerGate>;
}

function MarkerGate({ pathname, legal, children }: { pathname: string | null; legal: ReactNode; children: ReactNode }) {
  const marked = useAppMarker(true);
  return showsLegalOnlyChrome(pathname, marked, true) ? legal : children;
}
