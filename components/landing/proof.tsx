"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";

const LOGOS = [
  { src: "/images/scaleway-logo.png", alt: "Scaleway", w: 180, h: 134, height: 58 },
  { src: "/images/dgac-logo.png", alt: "DGAC", w: 1200, h: 1194, height: 44 },
  { src: "/images/stockoss-logo.png", alt: "Stockoss", w: 2048, h: 280, height: 24 },
  { src: "/images/moodoow-logo.png", alt: "Moodoow", w: 2444, h: 1963, height: 62 },
];

// Right after the hero: client logos and four key figures on a dark panel
export const Proof = () => {
  const t = useTranslations("home.proof");
  const stats = t.raw("stats") as { value: string; label: string }[];
  return (
    <section className="proof">
      <div className="proof-panel">
        <div className="logos">
          <span className="lbl">{t("label")}</span>
          {LOGOS.map((l) => (
            <Image
              key={l.alt}
              src={l.src}
              alt={l.alt}
              width={l.w}
              height={l.h}
              style={{ height: l.height, width: "auto" }}
            />
          ))}
        </div>
        <div className="stats">
          {stats.map((s) => (
            <div className="stat" key={s.value}>
              <b>{s.value}</b>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
