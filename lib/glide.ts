/**
 * How far along a timed glide is, from 0 to 1, and never outside that.
 *
 * A requestAnimationFrame callback is handed the time its FRAME started, and on a slow frame that can be a
 * moment BEFORE the performance.now() the glide was started from. Without a floor the sum goes below zero,
 * and a count-up that multiplies by it shows a negative figure for one frame ("£-174" on /artists).
 * Every count or glide that runs from a start time reads its progress through here.
 */
export function glideProgress(now: number, start: number, duration: number): number {
  if (!(duration > 0)) return 1;
  const k = (now - start) / duration;
  if (!Number.isFinite(k)) return 1;
  return Math.max(0, Math.min(1, k));
}
