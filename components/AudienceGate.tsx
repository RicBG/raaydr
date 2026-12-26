"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { isAudiencePath } from "@/lib/audiencePaths";
import { isHomePath } from "@/lib/trackingPaths";

/**
 * Shows nothing on the home page (and its short tracking paths, which are the home page) and the five audience pages (`lib/audiencePaths.ts`) and `children`
 * everywhere else. All six end with their own footer, so the site's older one stands down, exactly as the
 * older header does inside `Nav.tsx`. It wraps the footer's `ChromeGate` rather than changing it,
 * so the legal only pages keep the choice that row 7729 gave them. Rows 8828 and 8838 (the home page
 * got its own footer in step 4).
 */
export default function AudienceGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return isHomePath(pathname) || isAudiencePath(pathname) ? null : children;
}
