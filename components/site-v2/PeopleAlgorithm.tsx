import Link from "next/link";
import PeopleMosaic from "./PeopleMosaic";
import "./people-algorithm.css";

/*
 * PEOPLE ARE THE ALGORITHM (row 9817 item 6, then row 10016).
 *
 * WHERE IT GOES (Ric, 30 December 2026, 11:49): on the home page it comes after Who it's for, once Tastemakers has been, and the
 * calculator follows it, so "See the maths" is the next thing on the page. It is also on /for-listeners, before the sign up block, and
 * on /tastemakers, straight after "No one can buy their way onto your list". Its CSS is its own file so every page draws the same one.
 *
 * THE WORDS ARE THE LIVE SITE'S OWN and have not moved: the heading, the paragraph and the "See the maths" link are copied from
 * `components/sections/Algorithm.tsx` on main, word for word.
 *
 * WHAT CHANGED (row 10016, Ric's sign off of 29 December 2026 at 23:18): the plain two column section became the four bar RAAYDR
 * mark filled with 24 short looping clips of people listening. The spec is `docs/design/people-algorithm/locked.md` and it is LOCKED:
 * bar sizes, tile order and the grain are in `PeopleMosaic.tsx` and `home-lower.css`, built from it and not reinterpreted.
 *
 * ORDER OF THE MARKUP IS HEADING, MOSAIC, COPY. On a phone that is the reading order drawn in the reference (mosaic under the heading,
 * copy below it). From 980px up the grid puts the heading and the copy in the left column and the mosaic in the right, so the copy is
 * never under it. No WebGL or canvas here (row 9911): the clips are plain video elements.
 */
export default function PeopleAlgorithm() {
  return (
    <section id="people" className="solid" data-k="People are the algorithm" aria-labelledby="people-h">
      <div className="g">
        <h2 id="people-h">People are the algorithm.</h2>
        <PeopleMosaic />
        <div className="pc">
          <p>
            No black box deciding who gets heard. Real people, real taste, real money following both. The listeners who
            find it first. The tastemakers who back it early. The community that rates it. They are the engine.
          </p>
          <div className="bts">
            <Link className="lk" href="/#money" data-to="money">
              See the maths <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
