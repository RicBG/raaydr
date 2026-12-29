"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { isTouchPhone } from "@/lib/webgl";

/**
 * Wraps the routed content so navigations animate through the browser's own
 * View Transitions API.
 *
 * Three things are load bearing here.
 *
 * The `experimental.viewTransition` flag in next.config.ts is necessary but
 * not sufficient. With the flag alone and no component in the tree, a route
 * change triggers nothing at all: measured, document.startViewTransition was
 * called zero times on a navigation.
 *
 * It has to be a client component, because the transition activates from
 * React's navigation Transition, which only exists on the client.
 *
 * And the component is read off the React namespace rather than imported by
 * name. App Router resolves `react` to the copy Next vendors, which does
 * export ViewTransition, but the installed @types/react does not declare it,
 * so a named import fails to typecheck against a symbol that is really there
 * at runtime. Reading it off the namespace with a guard keeps the types honest
 * and means that if the export ever moves, the site renders its children
 * unanimated instead of crashing.
 *
 * The animation itself is CSS on ::view-transition-old/new(root) in
 * globals.css, so there is no animation library and no per navigation work of
 * ours. Browsers without the API navigate exactly as they did before.
 */
type Wrapper = React.ComponentType<{ children: ReactNode; default?: "auto" | "none" }>;

const ViewTransition = (React as unknown as { ViewTransition?: Wrapper })
  .ViewTransition;

/*
 * ROW 9736: A TOUCH PHONE DOES NOT ANIMATE A PAGE CHANGE. Measured in WebKit with the iPhone 13 profile, cycling Tastemakers and Listeners
 * by link press: resident memory climbed about 1 GB on EVERY page change that left Tastemakers or Producers and was never given back, and
 * the tab died at the thirteenth. The same cycle with `document.startViewTransition` removed stayed flat (935 to 1339 MB over twelve
 * changes, then level). The browser snapshots the page being left and the page arriving as full size textures, and a phone has far
 * less memory for them than a desktop. So a touch phone gets a plain page change: `default="none"` tells React there is nothing here to
 * animate, so it never starts a view transition. Desktop and iPad keep the animation, unchanged.
 *
 * The wrapper stays mounted either way and only its prop changes: the server and the hydrating client both read `false`, then the client
 * reads the device, so they agree and no page below is ever remounted.
 */
const subscribeNothing = () => () => undefined;
const serverSnapshot = () => false;

export default function RouteTransition({ children }: { children: ReactNode }) {
  const phone = React.useSyncExternalStore(subscribeNothing, isTouchPhone, serverSnapshot);
  if (!ViewTransition) return <>{children}</>;
  return <ViewTransition default={phone ? "none" : "auto"}>{children}</ViewTransition>;
}
