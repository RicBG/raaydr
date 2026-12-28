"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { INSIDE_FEATURES, INSIDE_FILTERS, insideMatches, type InsideSlug } from "@/lib/inside";
import InsideFeature, { LaunchTag, featureStyle } from "./InsideFeature";
import InsideVisual from "./InsideVisual";

/*
 * THE INSIDE RAAYDR MOSAIC (row 9652 items 3 and 4). It is the hub's body on `/inside` and the doorway on the home page, one component.
 *
 * Not a grid of cards that all go somewhere else: a tile OPENS ITS FEATURE IN PLACE, in the stage beside the mosaic (above it on a
 * phone and a tablet), with the feature's own visual, its plain lines and a link to its page. Picking a different tile swaps the stage.
 * Above the tiles, five filters follow the site's audience colours: choosing one lights the tiles that audience gets and dims the rest,
 * and if the open feature is not one of them the stage moves to the first one that is. Nothing is hidden by a filter, so every tile is
 * still one press away.
 *
 * The mosaic is the live homepage's own shape: a bento of photo like cards, one large, a few wide, a few tall, each in its own colour with the
 * site's grain over it (the "radar filter" of rows 9558 and 9573).
 *
 * States on every control: rest, hover, focus visible, pressed, selected, and dimmed by a filter. Motion is a short fade and lift, and none
 * of it runs under `prefers-reduced-motion`.
 *
 * `variant="page"` also keeps the address in step (`/inside#splits`) so an open feature can be linked to and a reload lands on it. The
 * home page never touches the address, because the home page's own scroll handling reads it.
 */

type Filter = (typeof INSIDE_FILTERS)[number]["key"];

const hashSlug = (): InsideSlug | null => {
  if (typeof window === "undefined") return null;
  const h = window.location.hash.replace(/^#/, "");
  return INSIDE_FEATURES.find((f) => f.slug === h)?.slug ?? null;
};

export default function InsideHub({ variant = "page" }: { variant?: "page" | "home" }) {
  const [open, setOpen] = useState<InsideSlug>(INSIDE_FEATURES[0].slug);
  const [filter, setFilter] = useState<Filter>("all");
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (variant !== "page") return;
    const s = hashSlug();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address is only readable in the browser, so a reload on /inside#splits opens Splits after mount
    if (s) setOpen(s);
    const onHash = () => {
      const n = hashSlug();
      if (n) setOpen(n);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [variant]);

  const choose = useCallback(
    (slug: InsideSlug) => {
      setOpen(slug);
      if (variant === "page") {
        try {
          window.history.replaceState(null, "", `#${slug}`);
        } catch {
          /* an address that cannot be rewritten still opens the feature */
        }
      }
      if (window.matchMedia("(max-width: 1000px)").matches) {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        stageRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      }
    },
    [variant],
  );

  const pick = (key: Filter) => {
    setFilter(key);
    const current = INSIDE_FEATURES.find((f) => f.slug === open);
    if (current && !insideMatches(current, key)) {
      const next = INSIDE_FEATURES.find((f) => insideMatches(f, key));
      if (next) setOpen(next.slug);
    }
  };

  const level = variant === "home" ? 3 : 2;
  const colour = INSIDE_FILTERS.find((f) => f.key === filter)?.colour ?? "#f5f2ec";

  return (
    <div className={`ins-hub ins-hub-${variant}`} style={{ ["--fc" as string]: colour } as CSSProperties}>
      <div className="ins-fil" role="group" aria-label="Show what each audience gets">
        {INSIDE_FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            className="ins-chip"
            aria-pressed={filter === f.key}
            style={{ ["--c" as string]: f.colour } as CSSProperties}
            onClick={() => pick(f.key)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="ins-stage" ref={stageRef} aria-live="polite">
        <InsideFeature key={open} slug={open} variant="stage" headingLevel={level} id={`ins-open-${variant}`} />
      </div>

      <ul className="ins-mos" aria-label="Features">
        {INSIDE_FEATURES.map((f) => {
          const on = insideMatches(f, filter);
          return (
            <li key={f.slug} className={`ins-tl t-${f.slug}`}>
              <button
                type="button"
                className={`ins-tile${open === f.slug ? " is-open" : ""}${on ? "" : " is-dim"}`}
                style={featureStyle(f)}
                aria-pressed={open === f.slug}
                aria-controls={`ins-open-${variant}`}
                onClick={() => choose(f.slug)}
              >
                <span className="tv">
                  <InsideVisual slug={f.slug} still />
                </span>
                <span className="tn">{f.name}</span>
                <span className="tk">{f.kicker}</span>
                {!f.live && <LaunchTag className="on-tile" />}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
