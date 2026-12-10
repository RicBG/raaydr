"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { isLegalOnlyPath } from "@/lib/legalChrome";

/**
 * Shows `children` (the full site header or footer) everywhere except the
 * legal only pages, where it shows `legal` instead. Both arrive as server
 * rendered nodes, so the choice is made from the pathname during the server
 * render too and the full navigation is never in the HTML of those pages.
 * Row 7729.
 */
export default function ChromeGate({
  legal,
  children,
}: {
  legal: ReactNode;
  children: ReactNode;
}) {
  return isLegalOnlyPath(usePathname()) ? legal : children;
}
