"use client";

import { useTranslations } from "next-intl";
import { CALENDLY_URL } from "@/lib/links";

type Offer = { name: string; when: string; body: string; get: string[]; format: string };

// One colour per offer, along the hero gradient (pink = fuzzy need,
// blue = product), and a small square glyph going from scattered to ordered
const COLORS = ["#F2A3A0", "#C9A7E8", "#A9B4F4", "#7FC8FF"];
const GLYPHS = [
  [0, 9, 3, 14, 18, 7, 22],
  [0, 1, 8, 9, 4, 11, 19, 22],
  [0, 1, 2, 8, 9, 10, 16, 17, 20, 21],
  [0, 1, 2, 3, 8, 9, 10, 11, 16, 17, 18, 19],
];

const Glyph = ({ i }: { i: number }) => (
  <span className="glyph" aria-hidden="true">
    {Array.from({ length: 24 }, (_, k) => (
      <i key={k} style={GLYPHS[i].includes(k) ? { background: COLORS[i] } : undefined} />
    ))}
  </span>
);

// What can be bought, right after the proof band: four ways to work
// together, each with what you get and a typical format
export const Services = () => {
  const t = useTranslations("home.services");
  const offers = t.raw("items") as Offer[];
  return (
    <section className="services" id="services">
      <div className="head">
        <div>
          <span className="kick">{t("kicker")}</span>
          <h2>{t("title_1")}<br />{t("title_2")}</h2>
        </div>
        <p>{t("text")}</p>
      </div>
      <div className="offers">
        {offers.map((o, i) => (
          <article className="offer" key={o.name} style={{ ["--c" as string]: COLORS[i] }}>
            <div className="top">
              <span className="n">{String(i + 1).padStart(2, "0")}</span>
              <Glyph i={i} />
            </div>
            <h3>{o.name}</h3>
            <p className="when">{o.when}</p>
            <p className="body">{o.body}</p>
            <ul>
              {o.get.map((g) => <li key={g}>{g}</li>)}
            </ul>
            <span className="format">{o.format}</span>
          </article>
        ))}
      </div>
      <p className="unsure">
        {t("unsure")}{" "}
        <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer">{t("unsure_link")} →</a>
      </p>
    </section>
  );
};
