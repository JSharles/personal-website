"use client";

import { useLocale, useTranslations } from "next-intl";
import { RESUME_URLS } from "@/lib/links";

// Text-led: the title stays in view while the bio is read
export const About = () => {
  const t = useTranslations("about");
  const th = useTranslations("home.about");
  const locale = useLocale();
  const facts = th.raw("facts") as { label: string; value: string }[];
  const languages = (t.raw("facts") as { label: string; value: string }[])[3];

  return (
    <section className="about" id="a-propos">
      <div>
        <span className="kick">{th("kicker")}</span>
        <h2>{th("title_1")}<br />{th("title_2")}</h2>
      </div>
      <div className="txt">
        <p className="lead">{t("paragraph_1")}</p>
        <p>{t("paragraph_2")}</p>
        <p>{t("paragraph_3")}</p>
        <dl className="facts">
          {[...facts, languages].map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
          <div>
            <dt>{th("resume_label")}</dt>
            <dd>
              <a href={RESUME_URLS[locale] ?? RESUME_URLS.en} target="_blank" rel="noopener noreferrer">
                {th("resume_link")} ↗
              </a>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
};
