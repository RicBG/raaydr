"use client";

import { useEffect, useState, type ReactNode } from "react";
import { visitorApplyUrl } from "@/lib/visitorApplyUrl";

/**
 * The visitor's apply link: `base` on the server and on first paint (so the markup is identical and nothing
 * mismatches), then the same address carrying the UTMs the visitor arrived with, if they arrived with any
 * (row 9190, `lib/visitorApplyUrl`). A click before the effect has run still goes to `base`, which is the
 * site's own tagged address: late attribution is better than a dead button.
 */
export function useVisitorApplyHref(base: string): string;
export function useVisitorApplyHref(base: string | null): string | null;
export function useVisitorApplyHref(base: string | null): string | null {
  const [href, setHref] = useState(base);
  useEffect(() => {
    /* AttributionCapture (a sibling effect in the root layout) may not have stored the landing UTMs yet, and
       the address alone covers that case, so this reads both once on mount and again on the next frame. */
    const apply = () => setHref(base === null ? null : visitorApplyUrl(base));
    apply();
    const raf = requestAnimationFrame(apply);
    return () => cancelAnimationFrame(raf);
  }, [base]);
  return href;
}

export default function ApplyLink({
  base,
  className,
  children,
  onClick,
}: {
  base: string;
  className?: string;
  children: ReactNode;
  onClick?: () => void;
}) {
  const href = useVisitorApplyHref(base);
  return (
    <a className={className} href={href} onClick={onClick}>
      {children}
    </a>
  );
}
