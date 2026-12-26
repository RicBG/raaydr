"use client";

import { useEffect, useState } from "react";
import type { TocItem } from "./toc";
import styles from "./PostRail.module.css";

/*
 * "On this page" in the rail of a Pulse post. Plain anchors that work with no script; script only marks the section being read.
 * The mark follows the last heading to have passed the line a fifth of the way down the screen. Reduced motion changes nothing
 * here, because nothing moves: the mark is a colour and a rule, not an animation.
 */
export default function RailToc({ items }: { items: TocItem[] }) {
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    const els = items
      .map((i) => document.getElementById(i.id))
      .filter((el): el is HTMLElement => el !== null);
    if (!els.length) return;
    const update = () => {
      const line = window.innerHeight * 0.2;
      let found: string | null = null;
      for (const el of els) {
        if (el.getBoundingClientRect().top <= line) found = el.id;
      }
      setCurrent(found);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [items]);

  return (
    <ol className={styles.tocList}>
      {items.map((item) => (
        <li key={item.id}>
          <a
            href={`#${item.id}`}
            className={styles.tocLink}
            aria-current={current === item.id ? "location" : undefined}
          >
            {item.text}
          </a>
        </li>
      ))}
    </ol>
  );
}
