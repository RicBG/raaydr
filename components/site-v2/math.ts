/* The prototype's easing helpers, same names and same maths (`site-prototype/main.js`, line 3). */
export const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
/** progress of t between a and b, clamped to 0..1 */
export const P = (t: number, a: number, b: number) => c01((t - a) / (b - a));
export const mix = (a: number, b: number, x: number) => a + (b - a) * x;
/** ease in out, cubic */
export const io = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
