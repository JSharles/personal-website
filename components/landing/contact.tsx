"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { CALENDLY_URL, EMAIL_URL, GITHUB_URL, LINKEDIN_URL, MALT_URL, WHATSAPP_URL } from "@/lib/links";
import { fitCanvas, gradient, seeded } from "@/lib/pixels";

// The squares' story ends here: ordered, rising from the bottom right
const ClosingArt = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const draw = () => {
      const { ctx, w: W, h: H } = fitCanvas(cv);
      if (!W) return;
      const rnd = seeded(23), mob = W < 700, S = mob ? 12 : 18;
      const cols = Math.ceil(W / S), rows = Math.ceil(H / S);
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          const u = c / cols, v = r / rows;
          const dist = v - (mob ? 1.35 - u * .7 : 1.45 - u * 1.05);
          if (dist < 0 && (dist < -.08 || rnd() > .18)) continue;
          if (dist >= 0 && rnd() < .05 * Math.max(0, .1 - dist) * 10) continue;
          ctx.fillStyle = `rgb(${gradient(.25 + u * .8).join(",")})`;
          ctx.fillRect(c * S + 1, r * S + 1, S - 2, S - 2);
        }
    };
    draw();
    window.addEventListener("resize", draw);
    return () => window.removeEventListener("resize", draw);
  }, []);
  return <canvas ref={ref} aria-hidden="true" />;
};

const external = { target: "_blank", rel: "noopener noreferrer" } as const;

export const Contact = () => {
  const t = useTranslations("home.contact");
  const tc = useTranslations("contact");
  const tcta = useTranslations("cta");
  const tf = useTranslations("home");
  return (
    <>
      <section className="contact" id="contact">
        <div className="cbox">
          <ClosingArt />
          <div className="in">
            <span className="kick"><i aria-hidden="true" />{t("kicker")}</span>
            <h2>{t("title_1")}<br />{t("title_2")}</h2>
            <p>{tcta("subtitle")}</p>
            <div className="acts">
              <a className="btn dark" href={CALENDLY_URL} {...external}>{tc("call")}</a>
              <a className="btn line" href={MALT_URL} {...external}>{t("malt")}</a>
            </div>
            <div className="chan">
              <a href={LINKEDIN_URL} {...external}>{tc("linkedin")} ↗</a>
              <a href={GITHUB_URL} {...external}>{tc("github")} ↗</a>
              <a href={EMAIL_URL}>{tc("email")} ↗</a>
              <a href={WHATSAPP_URL} {...external}>{tc("whatsapp")} ↗</a>
            </div>
          </div>
        </div>
      </section>
      <footer className="foot">
        <Image className="brand2" src="/brand/logo-h1-horizontal.svg" alt="a-mate.tech" width={641} height={150} unoptimized />
        <span>© {new Date().getFullYear()} Jean-Charles Barq · {tf("footer")}</span>
      </footer>
    </>
  );
};
