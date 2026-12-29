"use client";

import Link from "next/link";
import { useSyncExternalStore, type ReactNode } from "react";
import { appStoreUrl, googlePlayUrl, storeForDevice, type AppPlacement } from "@/lib/appLinks";

const noSubscription = () => () => {};

/*
 * A single "Get the app" button with no badge (row 9789 item 3).
 *
 * On an iPhone or iPad it opens the App Store, on Android it opens Google Play, each in a new tab. On a
 * desktop it does what it always did and scrolls to RAAYDR in your pocket (`#appb`), where both badges sit:
 * no guessing which store a laptop wants. The server and the first paint are the desktop version, so the
 * markup is the same for everyone until the phone is known and nothing mismatches on hydration.
 */
export default function GetAppLink({
  placement,
  className,
  children,
  onClick,
}: {
  placement: AppPlacement;
  className?: string;
  children: ReactNode;
  onClick?: () => void;
}) {
  /* the device never changes, so there is nothing to subscribe to; the server snapshot is "desktop" and the phone is read after hydration */
  const store = useSyncExternalStore(
    noSubscription,
    () => storeForDevice(navigator.userAgent, navigator.maxTouchPoints ?? 0),
    () => null,
  );

  if (store) {
    return (
      <a
        className={className}
        href={store === "apple" ? appStoreUrl(placement) : googlePlayUrl(placement)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}
      >
        {children}
      </a>
    );
  }
  return (
    <Link className={className} href="/#appb" data-to="appb" onClick={onClick}>
      {children}
    </Link>
  );
}
