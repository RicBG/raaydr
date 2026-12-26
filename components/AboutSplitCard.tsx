import { SPLIT } from "@/lib/raaydrRates";
import styles from "@/app/about/about.module.css";

/*
 * THE RIGHT SIDE OF THE ABOUT HEAD (row 9320 fix 2, Riz check at 1440: "text left, only a tape strip on the right"). One designed
 * object in the site's own language, not a filler: the split as a slip tucked into a tape case. A cream card, the tape ink,
 * mono small caps, and the hand-torn tape piece the page head already carries (`.ph2t`) holding it down. The three lines are
 * the page's own paragraph two, drawn: the artists' share, the tastemakers' ring fenced share, and ours, as bars in proportion.
 *
 * NO NUMBER IS TYPED HERE. Every figure is read from `SPLIT` in `lib/raaydrRates`, the same source the paragraph below it reads, so the card and
 * the sentence cannot disagree. Nothing on the card moves; it is a still. Hidden from 1024 down (the head is one column there and the
 * paragraph says the same thing in words), and `aria-hidden` is not used: it is real content, so it stays readable to a screen reader.
 */
const ROWS = [
  { name: "Artists", figure: `${SPLIT.artists}%`, width: SPLIT.artists, tone: "a" },
  { name: "Tastemakers", figure: `up to ${SPLIT.tastemakers}%`, width: SPLIT.tastemakers, tone: "t" },
  { name: "RAAYDR", figure: `${SPLIT.raaydr}%`, width: SPLIT.raaydr, tone: "r" },
] as const;

export default function AboutSplitCard() {
  return (
    <figure className={styles.slip}>
      <span className={styles.slipTape} aria-hidden="true" />
      <figcaption className={styles.slipKicker}>
        <em aria-hidden="true">//</em> The split, in public
      </figcaption>
      <p className={styles.slipHead}>Where a subscription goes.</p>
      <ul className={styles.slipRows}>
        {ROWS.map((row) => (
          <li key={row.name} className={styles.slipRow}>
            <span className={styles.slipName}>{row.name}</span>
            <span className={styles.slipFigure}>{row.figure}</span>
            <span className={styles.slipBar} data-tone={row.tone} style={{ width: `${row.width}%` }} aria-hidden="true" />
          </li>
        ))}
      </ul>
      <p className={styles.slipNote}>Each a share of what is left after tax, publishing royalties and card fees.</p>
      <p className={styles.slipSide} aria-hidden="true">
        Side A
      </p>
    </figure>
  );
}
