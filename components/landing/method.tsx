"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { fitCanvas, hex, prefersReducedMotion, seeded, toHex, type RGB } from "@/lib/pixels";

type Step = { question: string; note: string; highlights: string[]; tags: string[] };

// One colour per step, along the hero gradient
const C: RGB[] = [hex("#F2A3A0"), hex("#C9A7E8"), hex("#7FC8FF")];
const mix = (a: RGB, b: RGB, t: number) => a.map((v, k) => Math.round(v + (b[k] - v) * t));
const ease = (t: number) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const COLS = 64, ROWS = 22, MOVE = 1300;
const HOLD = 900, CHECK = 420, END = 1000, LOOP = 3200;

type Square = { p: [number, number][]; a: number[]; show: boolean[]; d: number };

// Final layout of a product screen, in grid cells; step 01 scatters the
// squares, step 02 gathers each block roughly where it belongs
const buildSquares = (): Square[] => {
  const rnd = seeded(7);
  const cells: { fx: number; fy: number; zone: number }[] = [];
  const rect = (x0: number, y0: number, w: number, h: number, zone: number) => {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) cells.push({ fx: x, fy: y, zone });
  };
  rect(2, 2, 60, 1, 0); // top bar
  for (let i = 0; i < 7; i++) rect(2, 5 + i * 2, 5 + (i % 3 === 0 ? 2 : 0), 1, 1); // side menu
  rect(13, 5, 14, 6, 2); rect(30, 5, 14, 6, 3); rect(47, 5, 15, 6, 4); // cards
  [26, 49, 38, 45].forEach((w, i) => rect(13, 13 + i * 2, w, 1, 5)); // table lines
  const off = [0, 1, 2, 3, 4, 5].map(() => [Math.round((rnd() - .5) * 4), Math.round((rnd() - .5) * 2)]);
  const nudge = (p: number) => (rnd() < p ? (rnd() < .5 ? -1 : 1) : 0);
  return cells.map((c) => ({
    p: [
      [Math.floor(rnd() * COLS), Math.floor(rnd() * ROWS)],
      [c.fx + off[c.zone][0] + nudge(.3), c.fy + off[c.zone][1] + nudge(.2)],
      [c.fx, c.fy],
    ],
    a: [.35 + rnd() * .55, .55 + rnd() * .4, 1],
    show: [rnd() < .45, rnd() < .85, true],
    d: rnd() * 380,
  }));
};

const Check = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

// The method, demonstrated: the hero's squares go from scattered (01) to
// grouped (02) to a product screen (03), while the step's sub-steps get
// checked one by one in the three cards below. Runs only while on screen;
// fully checked and still for visitors who ask for reduced motion.
export const Method = () => {
  const t = useTranslations("home.method");
  const tHero = useTranslations("hero");
  const tServices = useTranslations("services");
  const labels = tHero.raw("steps") as string[];
  const steps = (tServices.raw("items") as Step[]).map((s) => ({ ...s, items: [...s.highlights, ...s.tags] }));

  const [phase, setPhase] = useState(0);
  const [checked, setChecked] = useState(0);
  const [still, setStill] = useState(false);
  // bumped on every go(): restarting at step 01 when the stage comes into
  // view changes no other state, and the timer below must still start
  const [run, setRun] = useState(0);
  const visible = useRef(false);
  const anim = useRef({ phase: 0, from: 2, t0: 0 });
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const [linkLeft, setLinkLeft] = useState<number[]>([]);

  const total = steps[phase].items.length;

  const go = useCallback((i: number) => {
    anim.current = { phase: i, from: anim.current.phase, t0: performance.now() };
    setPhase(i);
    setChecked(0);
    setRun((n) => n + 1);
  }, []);

  useEffect(() => setStill(prefersReducedMotion()), []);

  // checks, one by one, then the next step
  useEffect(() => {
    if (still || !visible.current) return;
    const id = window.setTimeout(
      () => (checked < total ? setChecked(checked + 1) : go((phase + 1) % 3)),
      checked < total ? (checked === 0 ? HOLD : CHECK) : phase === 2 ? LOOP : END,
    );
    return () => window.clearTimeout(id);
  }, [phase, checked, still, total, go, run]);

  // start from step 01 each time the stage comes into view
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      const was = visible.current;
      visible.current = e.isIntersecting;
      if (e.isIntersecting && !was) { anim.current.phase = 2; go(0); }
    }, { threshold: .15 });
    io.observe(el);
    return () => io.disconnect();
  }, [go]);

  // connectors sit on the separators between the cards
  useEffect(() => {
    const place = () => setLinkLeft([1, 2].map((k) => cards.current[k]?.offsetLeft ?? 0));
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, []);

  // the squares
  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const squares = buildSquares();
    let ctx: CanvasRenderingContext2D, W = 0, H = 0, S = 0, OX = 0, raf = 0;
    const size = () => {
      W = cv.clientWidth; S = Math.max(W / COLS, 9); OX = (W - COLS * S) / 2; H = Math.round(S * ROWS);
      ({ ctx } = fitCanvas(cv, H));
    };
    size();
    window.addEventListener("resize", size);
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible.current && !still) return;
      const { phase: to, from, t0 } = still ? { phase: 2, from: 2, t0: 0 } : anim.current;
      const el = now - t0;
      ctx.clearRect(0, 0, W, H);
      for (const c of squares) {
        const k = ease(Math.min(1, Math.max(0, (el - c.d) / MOVE)));
        const [ax, ay] = c.p[from], [bx, by] = c.p[to];
        let x = ax + (bx - ax) * k, y = ay + (by - ay) * k;
        if (to === 0) { x += Math.sin(now / 900 + c.d) * .25; y += Math.cos(now / 1100 + c.d) * .25; }
        const sa = c.show[from] ? c.a[from] : 0, sb = c.show[to] ? c.a[to] : 0;
        const a = sa + (sb - sa) * k;
        if (a < .02) continue;
        ctx.fillStyle = `rgba(${mix(C[from], C[to], k).join(",")},${a})`;
        ctx.fillRect(OX + x * S + 1, y * S + 1, S - 2, S - 2);
      }
      if (still) cancelAnimationFrame(raf);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", size); };
  }, [still]);

  return (
    <section className="method" id="methode">
      <div className="head">
        <div>
          <span className="kick">{t("kicker")}</span>
          <h2>
            {t("title_1")}
            <br />
            {t("title_2")}
          </h2>
        </div>
        <p>{t("text")}</p>
      </div>
      <div className="stage" ref={stage}>
        <canvas ref={canvas} aria-hidden="true" />
        <div className="steps">
          {steps.map((s, k) => {
            const n = still || k < phase ? Infinity : k === phase ? checked : 0;
            const on = !still && k === phase;
            return (
              <div
                key={k}
                role="button"
                tabIndex={0}
                aria-pressed={on}
                ref={(el) => { cards.current[k] = el; }}
                className={`step${on ? " on" : ""}${still || k < phase ? " past" : ""}`}
                style={{ "--c": toHex(C[k]) } as React.CSSProperties}
                onClick={() => go(k)}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(k); } }}
              >
                <i style={{ width: on ? `${(checked / s.items.length) * 100}%` : 0 }} />
                <span className="n">
                  <em>[0{k + 1}]</em> {labels[k]}
                </span>
                <h3>{s.question}</h3>
                <span className="note">{s.note}</span>
                <ul>
                  {s.items.map((item, j) => (
                    <li key={item} className={j < n ? "done" : undefined}>
                      <span className="ck">
                        <Check />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
          {[1, 2].map((k) => (
            <span
              key={k}
              aria-hidden="true"
              className={`link${still || k <= phase ? " on" : ""}`}
              style={{ left: linkLeft[k - 1] ?? 0, "--c": toHex(C[k - 1]) } as React.CSSProperties}
            >
              →
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};
