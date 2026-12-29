/*
 * GIVE A VIDEO'S DECODER BACK (row 9736).
 *
 * Taking a `<video>` out of the page does not stop it holding its hardware decoder: iOS Safari keeps the decoder and the buffered frames
 * for as long as the element is alive, and an element nothing has collected yet is alive. Cycling through pages that each carry films
 * piled them up. The release iOS honours is: pause, remove the source, and call `load()` so the element resets to empty.
 * Safe to call twice, and on a video that never started.
 */
export function releaseVideo(video: HTMLVideoElement | null | undefined): void {
  if (!video) return;
  try {
    video.pause();
    video.removeAttribute("src");
    for (const source of Array.from(video.querySelectorAll("source"))) source.remove();
    video.load();
  } catch {
    /* an element already gone is the goal */
  }
}
