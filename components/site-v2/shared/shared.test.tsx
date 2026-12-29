import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import AudienceV2 from "../audience/AudienceV2";
import { AUDIENCES, type AudienceKey } from "../audience/audienceData";

/*
 * ROWS 9250 AND 9267 POINT 3: the boxes and list rows that read as AI design are drawn by three shared components, so the
 * five audience pages cannot drift. Static markup is the finished, no script state.
 */
const render = (key: AudienceKey) => renderToStaticMarkup(<AudienceV2 audience={AUDIENCES[key]} />);
const ALL = ["listeners", "artists", "producers", "songwriters", "tastemakers"] as const;

describe("TapeRows: the details list on every audience page except /artists (row 9303 item 7)", () => {
  it("/artists keeps its plain details list, as approved before row 9282, with every item in a description list (row 9591 item 7 added the scroll lit numbers to it)", () => {
    const html = render("artists");
    const sec = html.slice(html.indexOf('id="fx"'), html.indexOf("</section>", html.indexOf('id="fx"')));
    expect(sec).toContain('class="solid"');
    expect(sec).not.toContain("solid tr");
    expect(sec).toContain('class="sl"');
    expect((sec.match(/<dt>/g) ?? []).length).toBe(AUDIENCES.artists.fx.items.length);
    expect((sec.match(/<dd>/g) ?? []).length).toBe(AUDIENCES.artists.fx.items.length);
  });

  for (const key of ALL.filter((k) => k !== "artists")) {
    it(`${key} draws every item as a tape strip with its explanation, in a description list`, () => {
      const html = render(key);
      const sec = html.slice(html.indexOf('id="fx"'), html.indexOf("</section>", html.indexOf('id="fx"')));
      expect(sec).toContain('class="solid tr"');
      expect((sec.match(/<dt>/g) ?? []).length).toBe(AUDIENCES[key].fx.items.length);
      expect((sec.match(/<dd>/g) ?? []).length).toBe(AUDIENCES[key].fx.items.length);
      for (const [term, detail] of AUDIENCES[key].fx.items) {
        expect(sec).toContain(term.replace(/’/g, "’"));
        expect(sec.replace(/&#x27;/g, "'")).toContain(detail.replace(/’/g, "’").replace(/&/g, "&amp;"));
      }
    });
  }
});

describe("WrittenPage: the promises and the tastemaker points", () => {
  it("/artists puts its four pledges on a tape inlay, Side A, not a signed page (row 9285 note C)", () => {
    const html = render("artists");
    const sec = html.slice(html.indexOf('id="pledges"'), html.indexOf('id="proof"'));
    expect(sec).toContain("solid ti");
    expect(sec).toContain('class="jc"');
    expect((sec.match(/<li /g) ?? []).length).toBe(4);
    for (const n of ["A1", "A2", "A3", "A4"]) expect(sec).toContain(n);
    expect(sec).toContain("Side A");
    expect(sec).not.toContain("signed,");
    expect(sec).not.toContain("wp");
  });

  it("/tastemakers draws its three points as the same scroll lit tape rows as the other pages, unsigned, and keeps the id (row 9651 item D)", () => {
    const html = render("tastemakers");
    const sec = html.slice(html.indexOf('id="tp"'), html.indexOf('id="nobuy"'));
    expect(sec).toContain("solid tr");
    expect(sec).toContain('class="sl"');
    expect((sec.match(/<dd>/g) ?? []).length).toBe(3);
    for (const n of ["// 01", "// 02", "// 03"]) expect(sec).toContain(n);
    expect(sec).not.toContain("wp");
    expect(sec).not.toContain("signed,");
    expect(sec).not.toContain("tpc");
    expect(sec).toContain("What the tastemaker fund is for");
  });
});

describe("PlusBlock: RAAYDR+ is black with the dots wherever it shows, and has no Coming soon box", () => {
  for (const key of ["artists", "producers", "songwriters"] as const) {
    it(`${key}: one RAAYDR+ block with the dots canvas and a quiet line, not a box`, () => {
      const html = render(key);
      const sec = html.slice(html.indexOf('id="plus"'), html.indexOf('id="mq3"'));
      expect(sec).toContain('id="dp2"');
      /* /artists has nothing in the quiet line since the studio drop-ins note came off (row 9715); the producers and
         songwriters pages keep "Coming soon: claim your credit" */
      if (key === "artists") expect(sec).not.toContain('class="soon"');
      else expect(sec).toContain('<p class="soon">Coming soon:');
      expect(sec).not.toContain('<p class="soon"><i');
    });
  }

  for (const key of ["listeners", "tastemakers"] as const) {
    it(`${key}: no RAAYDR+ block`, () => {
      expect(render(key)).not.toContain('id="plus"');
    });
  }
});
