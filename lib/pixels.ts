// Shared helpers for the pixel-square drawings (hero ribbon, method demo,
// featured case and closing art). One seeded generator so every drawing is
// identical from one visit to the next, and one gradient: pink (the fuzzy
// need) -> lavender -> a-mate blue (the clear product).

export type RGB = [number, number, number];

export const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;

export const STOPS: RGB[] = ["#F2A3A0", "#C9A7E8", "#A9B4F4", "#7FC8FF"].map(hex);

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** Colour along the gradient, t in [0, 1] */
export const gradient = (t: number): RGB => {
  t = clamp(t) * (STOPS.length - 1);
  const i = Math.min(STOPS.length - 2, Math.floor(t));
  const u = t - i;
  return STOPS[i].map((v, k) => Math.round(lerp(v, STOPS[i + 1][k], u))) as RGB;
};

export const rgb = (c: RGB, a = 1) => (a === 1 ? `rgb(${c.join(",")})` : `rgba(${c.join(",")},${a})`);
export const toHex = (c: RGB) => "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");

/** Park-Miller generator: same seed, same drawing */
export const seeded = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/** Sizes a canvas to its CSS box at the device pixel ratio; returns its CSS size */
export const fitCanvas = (cv: HTMLCanvasElement, height?: number) => {
  const dpr = window.devicePixelRatio || 1;
  const w = cv.clientWidth;
  const h = height ?? cv.clientHeight;
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  if (height !== undefined) cv.style.height = `${height}px`;
  const ctx = cv.getContext("2d")!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
};

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
