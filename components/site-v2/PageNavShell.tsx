"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { isDarkPath } from "@/lib/darkPages";

/*
 * The wrapper of the inner pages' navigation. `lite` is the nav in ink on a pale ground; the dark pages (About, The Pulse,
 * posts: row 9331) take the nav's own dark state, which is what the home page's nav is. See `lib/darkPages.ts`.
 */
export default function PageNavShell({ children }: { children: ReactNode }) {
  const dark = isDarkPath(usePathname());
  return <div className={dark ? "sv2 sv2p on bar" : "sv2 sv2p on bar lite"}>{children}</div>;
}
