import { permanentRedirect } from "next/navigation";

/*
 * THE PRODUCERS AND SONGWRITERS PAGE SPLIT IN TWO (site v2, prototype v0.21, board rows 8803 and 8820):
 * `/producers` and `/songwriters`, each with its own real song and its own words. The old address
 * stays alive and lands on `/producers`, keeping any query string, because links to it exist in posts,
 * emails and the old footer.
 */
export default async function ProducersSongwritersRedirect({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    for (const v of Array.isArray(value) ? value : value === undefined ? [] : [value]) params.append(key, v);
  }
  const query = params.toString();
  permanentRedirect(query ? `/producers?${query}` : "/producers");
}
