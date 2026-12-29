import Link from "next/link";

/*
 * PEOPLE ARE THE ALGORITHM, ON THE HOME PAGE (row 9817 item 6, Ric's ruling of 17 December: it belongs on the home page because
 * it explains RAAYDR).
 *
 * THE WORDS ARE THE LIVE SITE'S OWN. `components/sections/Algorithm.tsx` on main is the section Ric means: the heading, the
 * paragraph and the "See the maths" link are copied from it word for word, and v2 had dropped the section when the home page was
 * rebuilt. Nothing is reworded and nothing is designed new: it uses the Who we are card's own two column layout and type, on the
 * same dark as the sections either side of it, and the link goes to the calculator ("the maths") the way it does on main.
 *
 * Plain markup, no motion and no WebGL: the home page already runs one light field, and a second context is what crashed phones.
 */
export default function PeopleAlgorithm() {
  return (
    <section id="people" className="solid" data-k="People are the algorithm" aria-labelledby="people-h">
      <div className="g">
        <h2 id="people-h">People are the algorithm.</h2>
        <div>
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
