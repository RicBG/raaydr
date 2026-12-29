import Link from "next/link";
import type { CSSProperties } from "react";
import { WHO_PANELS } from "@/components/site-v2/whoPanels";
import styles from "@/app/about/about.module.css";

/*
 * THE RIGHT SIDE OF THE ABOUT HEAD (row 9558 item 6). It was the split drawn as a slip, which is the maths Ric took out of this page.
 * Now it is who RAAYDR is for: the four groups from the home page's Who it's for, each a colour tile with its keylined silhouette and a
 * link to its own page. Colours and people are read from `whoPanels.ts`, so the About page cannot show a different four than the home
 * page does. Nothing is typed here that carries a figure.
 */
const NAMES: Record<string, string> = {
  listeners: "Listeners",
  artists: "Artists",
  producers: "Producers and songwriters",
  tastemakers: "Tastemakers",
};

export default function AboutPeople() {
  return (
    <ul className={styles.people} aria-label="Who RAAYDR is for">
      {WHO_PANELS.map((p) => (
        <li key={p.id} style={{ "--c": p.c } as CSSProperties}>
          <Link href={p.href} aria-label={p.label}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/site-v2/img/${p.sil}.webp`} alt="" loading="lazy" decoding="async" />
            <b>{NAMES[p.id] ?? p.top}</b>
          </Link>
        </li>
      ))}
    </ul>
  );
}
