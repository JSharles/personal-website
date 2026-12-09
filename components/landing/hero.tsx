"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { Linkedin, Mail } from "lucide-react";
import { useTranslations } from "next-intl";
import { EMAIL_URL, GITHUB_URL, LINKEDIN_URL, MALT_URL, WHATSAPP_URL } from "@/lib/links";
import { clamp, gradient, lerp, prefersReducedMotion, rgb, seeded } from "@/lib/pixels";
import { SiteHeader } from "./site-header";

// Silhouette of the ribbon: top and bottom edges as fractions of the hero
// height, sampled along its width. Flat and low on the left, rising in steps
// to the top-right corner.
const TOP: [number, number][] = [[0, .53], [.15, .54], [.3, .49], [.38, .41], [.45, .33], [.52, .26], [.6, .19], [.68, .12], [.75, .06], [.82, .01], [1, -.01]];
const BOT: [number, number][] = [[0, 1.01], [.2, 1.01], [.33, .95], [.42, .87], [.5, .79], [.6, .69], [.7, .58], [.78, .49], [.86, .44], [1, .42]];
// On a phone the same story is told in the free band between the value
// proposition and the identity block (fractions of that band): one whole
// ribbon, rising from bottom left to top right, nothing under the menu bar
const TOP_M: [number, number][] = [[0, .62], [.25, .55], [.5, .38], [.75, .14], [1, 0]];
const BOT_M: [number, number][] = [[0, 1], [.3, 1], [.55, .9], [.8, .72], [1, .62]];
const curve = (pts: [number, number][], u: number) => {
  for (let i = 1; i < pts.length; i++)
    if (u <= pts[i][0]) {
      const [a, b] = [pts[i - 1], pts[i]];
      return lerp(a[1], b[1], (u - a[0]) / (b[0] - a[0]));
    }
  return pts[pts.length - 1][1];
};

type Cell = {
  c: number; r: number; x: number; y: number; sx: number; sy: number;
  delay: number; color: string; ph: number; chaos: number;
  hop: { fx: number; fy: number; t: number } | null;
};
type Zone = { x0: number; x1: number; y0: number; y1: number };

const GAP = 2;
const DIRS = [[0, -1], [0, 1], [-1, 0], [1, 0]];

// The hero wallpaper: squares fly in from everywhere and settle into a ribbon,
// scattered and pink on the left (the fuzzy need), solid and blue on the right
// (the product). Once settled, edge squares keep hopping and pulsing. The
// value proposition and the identity block are cut out of it, with soft edges.
const usePixelRibbon = (
  canvas: React.RefObject<HTMLCanvasElement | null>,
  cutouts: React.RefObject<HTMLElement | null>[],
) => {
  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const ctx = cv.getContext("2d")!;
    const still = prefersReducedMotion();
    let cells: Cell[] = [];
    let grid = new Map<number, Cell>();
    let zones: Zone[] = [];
    let W = 0, H = 0, S = 18, cols = 0, rows = 0, t0 = 0, lastHop = 0, raf = 0;
    const key = (c: number, r: number) => r * cols + c;
    const blocked = (c: number, r: number) =>
      zones.some((z) => (c + 1) * S > z.x0 && c * S < z.x1 && (r + 1) * S > z.y0 && r * S < z.y1);
    const free = (c: number, r: number) =>
      c >= 0 && c < cols && r >= 0 && r < rows && !grid.has(key(c, r)) && !blocked(c, r);
    const isEdge = (p: Cell) => DIRS.some(([dc, dr]) => free(p.c + dc, p.r + dr));

    const build = () => {
      const dpr = window.devicePixelRatio || 1;
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      S = W < 700 ? 12 : 18;
      const rnd = seeded(9);
      cells = []; grid = new Map();
      cols = Math.ceil(W / S); rows = Math.floor(H / S);
      const cb = cv.getBoundingClientRect(), m = 26;
      zones = cutouts.flatMap((ref) => {
        if (!ref.current) return [];
        const b = ref.current.getBoundingClientRect();
        return [{ x0: b.left - cb.left - m, x1: b.right - cb.left + m, y0: b.top - cb.top - m, y1: b.bottom - cb.top + m }];
      });
      const mobile = W < 700;
      // phone: the ribbon lives between the two cut-outs only
      const band = mobile && zones.length === 2
        ? { r0: Math.ceil(zones[0].y1 / S), r1: Math.floor(zones[1].y0 / S) - 1 }
        : null;
      const fall = band ? 24 : 90;
      // soft edge around each cut-out: squares thin out over ~90px
      const softOut = (c: number, r: number) => {
        const cx = c * S + S / 2, cy = r * S + S / 2;
        const d = Math.min(...zones.map((z) => Math.hypot(Math.max(z.x0 - cx, 0, cx - z.x1), Math.max(z.y0 - cy, 0, cy - z.y1))));
        return d < fall && rnd() > d / fall;
      };
      let tStep = 0, bStep = 0, run = 0;
      for (let c = 0; c < cols; c++) {
        if (run-- <= 0) {
          tStep = Math.round((rnd() - .5) * 2.4); bStep = Math.round((rnd() - .5) * 2.4);
          run = 1 + Math.floor(rnd() * 4);
        }
        const u = c / (cols - 1);
        const order = clamp((u - .04) / .62);
        const [top, bot] = band
          ? [TOP_M, BOT_M].map((k, i) => band.r0 + Math.round(curve(k, u) * (band.r1 - band.r0)) + (i ? bStep : tStep) / 2)
          : [Math.round(curve(TOP, u) * rows) + tStep, Math.round(curve(BOT, u) * rows) + bStep];
        for (let r = 0; r < rows; r++) {
          let on = r >= top && r <= bot;
          const dEdge = Math.min(Math.abs(r - top), Math.abs(r - bot));
          if (on && rnd() > lerp(.42, 1, Math.pow(order, .75))) on = false;
          if (on && dEdge <= 1 && rnd() < .07) on = false;
          if (!on && (r < top || r > bot)) {
            const out = r < top ? top - r : r - bot;
            const below = r > bot ? (u > .62 ? 2.4 : 1) : 1;
            const spread = band ? lerp(3, 2, order) : lerp(7, 4 * below, order), pLoose = lerp(.3, .13 * below, order);
            if (out <= spread && rnd() < pLoose / Math.sqrt(out)) on = true;
          }
          if (!on || blocked(c, r) || softOut(c, r)) continue;
          if (band && (r < band.r0 - 2 || r > band.r1 + 1)) continue;
          const cell: Cell = {
            c, r, x: c * S, y: r * S, sx: rnd() * W, sy: rnd() * H,
            delay: u * 1000 + rnd() * 500, color: rgb(gradient(u + (rnd() - .5) * .05)),
            ph: rnd() * 6.283, hop: null, chaos: 1 - order,
          };
          cells.push(cell); grid.set(key(c, r), cell);
        }
      }
      t0 = performance.now();
    };

    const hop = (now: number) => {
      for (let n = 0; n < 5; n++) {
        const p = cells[Math.floor(Math.random() * cells.length)];
        if (!p || p.hop || !isEdge(p) || Math.random() > .25 + .75 * p.chaos) continue;
        const dirs = DIRS.filter(([dc, dr]) => free(p.c + dc, p.r + dr));
        if (!dirs.length) continue;
        const [dc, dr] = dirs[Math.floor(Math.random() * dirs.length)];
        const nc = p.c + dc, nr = p.r + dr;
        const neigh = DIRS.filter(([a, b]) => grid.has(key(nc + a, nr + b)) && !(nc + a === p.c && nr + b === p.r)).length;
        if (!neigh && Math.random() < .8) continue;
        grid.delete(key(p.c, p.r));
        p.hop = { fx: p.x, fy: p.y, t: now };
        p.c = nc; p.r = nr; p.x = nc * S; p.y = nr * S;
        grid.set(key(nc, nr), p);
      }
    };

    const draw = (now: number) => {
      ctx.clearRect(0, 0, W, H);
      const t = still ? 1e9 : now - t0, settled = t > 2600;
      if (settled && !still && now - lastHop > 90) { hop(now); lastHop = now; }
      for (const p of cells) {
        let k = clamp((t - p.delay) / 1100);
        k = 1 - Math.pow(1 - k, 4);
        if (k <= 0) continue;
        let x = lerp(p.sx, p.x, k), y = lerp(p.sy, p.y, k), a = k;
        if (p.hop) {
          const h = clamp((now - p.hop.t) / 520), e = h < .5 ? 2 * h * h : 1 - Math.pow(-2 * h + 2, 2) / 2;
          x = lerp(p.hop.fx, p.x, e); y = lerp(p.hop.fy, p.y, e);
          if (h >= 1) p.hop = null;
        }
        if (settled && !still && (isEdge(p) || p.chaos > .5)) {
          const depth = .3 + .5 * p.chaos;
          a = 1 - depth + depth * (.5 + .5 * Math.sin(now / 800 + p.ph));
        }
        ctx.globalAlpha = a;
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(x), Math.round(y), S - GAP, S - GAP);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };

    build();
    raf = requestAnimationFrame(draw);
    // rebuild once the fonts are in (the cut-outs change size) and on resize
    let lastW = window.innerWidth;
    const onResize = () => { if (window.innerWidth !== lastW) { lastW = window.innerWidth; build(); } };
    document.fonts?.ready.then(build);
    window.addEventListener("resize", onResize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", onResize); };
  }, [canvas, cutouts]);
};

const ChannelButton = ({ href, label, children }: { href: string; label: string; children: React.ReactNode }) => (
  <a
    href={href}
    data-label={label}
    aria-label={label}
    {...(href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
  >
    {children}
  </a>
);

const Mask = ({ src }: { src: string }) => (
  <span className="mask" style={{ "--m": `url(${src})` } as React.CSSProperties} aria-hidden="true" />
);

export const Hero = () => {
  const t = useTranslations("home.hero");
  const tc = useTranslations("contact");
  const canvas = useRef<HTMLCanvasElement>(null);
  const pitch = useRef<HTMLDivElement>(null);
  const me = useRef<HTMLDivElement>(null);
  const cutouts = useRef([pitch, me]).current;
  usePixelRibbon(canvas, cutouts);

  return (
    <div className="hero">
      <canvas ref={canvas} aria-hidden="true" />
      <div className="pitch">
        <div className="wrap">
          <div ref={pitch}>
            <span className="eyebrow">
              <i aria-hidden="true" />
              {t("eyebrow")}
            </span>
            <h1>
              <span className="sr-only">Jean-Charles Barq · </span>
              {t("title_1")}
              <br />
              {t("title_2")}
            </h1>
            <p>{t("text")}</p>
          </div>
        </div>
      </div>
      <div className="me">
        <div className="wrap">
          <div className="me-card" ref={me}>
            <div className="id">
              <div className="name">Jean-Charles Barq</div>
              <div className="stack">
                React · TypeScript · Next.js
                <br />
                React Native · Node.js · NestJS
              </div>
              <div className="channels">
                <ChannelButton href={LINKEDIN_URL} label={tc("linkedin")}>
                  <Linkedin aria-hidden="true" />
                </ChannelButton>
                <ChannelButton href={MALT_URL} label={tc("malt_profile")}>
                  <Mask src="/icons/malt-logo.png" />
                </ChannelButton>
                <ChannelButton href={GITHUB_URL} label={tc("github")}>
                  <Mask src="/icons/github-mark-white.svg" />
                </ChannelButton>
                <ChannelButton href={EMAIL_URL} label={tc("email")}>
                  <Mail aria-hidden="true" />
                </ChannelButton>
                <ChannelButton href={WHATSAPP_URL} label={tc("whatsapp")}>
                  <Mask src="/icons/whatsapp-logo.svg" />
                </ChannelButton>
              </div>
            </div>
            <Image src="/images/avatar.png" alt="Jean-Charles Barq" width={500} height={500} priority />
          </div>
        </div>
      </div>
      <SiteHeader />
    </div>
  );
};
