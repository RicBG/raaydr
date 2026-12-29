import { installClientBeacon, notePageChange } from "@/lib/clientBeacon";

/* Row 9736: runs in the browser before the page hydrates. See `lib/clientBeacon.ts`. */
try {
  installClientBeacon();
} catch {
  /* the beacon must never stop the site starting */
}

export function onRouterTransitionStart(): void {
  try {
    notePageChange();
  } catch {
    /* ignore */
  }
}
