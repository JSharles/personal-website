"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";

type Step = {
  question: string;
  note: string;
  highlights: string[];
  tags: string[];
};

// Timing of the loop, in ms
const CHECK_EVERY = 420; // one line of the active card gets checked
const HOLD_CARD = 700; // pause once a card is fully checked
const FLOW = 700; // the dashed connector fills toward the next card
const HOLD_END = 3200; // everything done, then the loop starts over

type Phase = { active: number; checked: number; flowing: number | null };

// The working method as a diagram, after the browser-use.com hero schema:
// three cards ([01] understand the business → [02] design the product →
// [03] ship it solid) joined by dashed connectors. The active card lights up
// and its lines get checked one by one, then the connector fills toward the
// next card. Slow and quiet; static and fully checked for visitors who ask
// for reduced motion, and paused while off screen.
export const ProcessDiagram = () => {
  const tHero = useTranslations("hero");
  const t = useTranslations("services");
  const labels = tHero.raw("steps") as string[];
  const steps = t.raw("items") as Step[];
  const lines = steps.map((s) => [...s.highlights, ...s.tags]);

  const [phase, setPhase] = useState<Phase>({ active: 0, checked: 0, flowing: null });
  const [still, setStill] = useState(false);
  const [visible, setVisible] = useState(true);
  const ref = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setStill(query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (still || !visible) return;
    const { active, checked, flowing } = phase;
    const total = lines[active]?.length ?? 0;
    let next: Phase;
    let delay: number;

    if (flowing !== null) {
      next = { active: flowing + 1, checked: 0, flowing: null };
      delay = FLOW;
    } else if (checked < total) {
      next = { active, checked: checked + 1, flowing: null };
      delay = checked === 0 ? HOLD_CARD : CHECK_EVERY;
    } else if (active < steps.length - 1) {
      next = { active, checked, flowing: active };
      delay = HOLD_CARD;
    } else {
      next = { active: 0, checked: 0, flowing: null };
      delay = HOLD_END;
    }
    const timer = window.setTimeout(() => setPhase(next), delay);
    return () => window.clearTimeout(timer);
  }, [phase, still, visible, lines, steps.length]);

  // How many lines of card `i` are checked, and whether a connector is filled
  const checkedIn = (i: number) =>
    still || i < phase.active ? lines[i].length : i === phase.active ? phase.checked : 0;
  const connectorFilled = (i: number) =>
    still || i < phase.active || phase.flowing === i;
  const isActive = (i: number) => !still && i === phase.active && phase.flowing === null;

  return (
    <ol
      ref={ref}
      className="grid items-stretch gap-0 lg:grid-cols-[minmax(0,1fr)_3.5rem_minmax(0,1fr)_3.5rem_minmax(0,1fr)]"
    >
      {steps.map((step, i) => (
        <li key={i} className="contents">
          <div
            className={`rounded-md border bg-card p-5 transition-colors duration-500 ${
              isActive(i) ? "border-primary/50" : "border-border"
            }`}
          >
            <p className="flex items-baseline gap-3 font-mono text-sm">
              <span className="text-primary">[0{i + 1}]</span>
              <span className="text-foreground">{labels[i]}</span>
            </p>
            <h2 className="mt-4 text-lg font-medium leading-snug text-foreground">{step.question}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{step.note}</p>
            <ul className="mt-4 flex flex-col gap-1.5 border-t border-border pt-4">
              {lines[i].map((line, j) => {
                const done = j < checkedIn(i);
                return (
                  <li key={line} className="flex items-center gap-2.5 text-sm">
                    <span
                      aria-hidden="true"
                      className={`inline-flex size-4 flex-shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ${
                        done ? "border-primary bg-primary text-primary-foreground" : "border-foreground/25"
                      }`}
                    >
                      <Check
                        className={`size-3 transition-opacity duration-300 ${done ? "opacity-100" : "opacity-0"}`}
                        strokeWidth={3}
                      />
                    </span>
                    <span
                      className={`transition-colors duration-300 ${
                        done ? "text-foreground" : "text-muted-foreground"
                      }`}
                    >
                      {line}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          {i < steps.length - 1 && (
            <div aria-hidden="true" className="flex items-center justify-center py-2 lg:py-0">
              {/* Vertical below `lg`, horizontal from `lg` */}
              <div className="relative flex h-10 flex-col items-center lg:hidden">
                <span className="h-full border-l-2 border-dashed border-foreground/20" />
                <span
                  className={`absolute inset-x-0 top-0 mx-auto h-full w-0.5 origin-top bg-primary transition-transform ease-out ${
                    connectorFilled(i) ? "scale-y-100" : "scale-y-0"
                  }`}
                  style={{ transitionDuration: `${FLOW}ms` }}
                />
                <ChevronDown
                  className={`absolute -bottom-2 size-4 transition-colors ${connectorFilled(i) ? "text-primary" : "text-foreground/30"}`}
                />
              </div>
              <div className="relative hidden w-full items-center lg:flex">
                <span className="w-full border-t-2 border-dashed border-foreground/20" />
                <span
                  className={`absolute inset-y-0 left-0 my-auto h-0.5 w-full origin-left bg-primary transition-transform ease-out ${
                    connectorFilled(i) ? "scale-x-100" : "scale-x-0"
                  }`}
                  style={{ transitionDuration: `${FLOW}ms` }}
                />
                <ChevronRight
                  className={`absolute -right-1.5 size-4 transition-colors ${connectorFilled(i) ? "text-primary" : "text-foreground/30"}`}
                />
              </div>
            </div>
          )}
        </li>
      ))}
    </ol>
  );
};
