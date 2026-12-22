"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { isAudiencePath } from "@/lib/audiencePaths";

/**
 * Shows nothing on the five audience pages (`lib/audiencePaths.ts`) and `children` everywhere else.
 * The audience pages end with their own footer, so the site's older one stands down, exactly as the
 * older header does inside `Nav.tsx`. It wraps the footer's `ChromeGate` rather than changing it,
 * so the legal only pages keep the choice that row 7729 gave them. Row 8828.
 */
export default function AudienceGate({ children }: { children: ReactNode }) {
  return isAudiencePath(usePathname()) ? null : children;
}
