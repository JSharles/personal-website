"use client";

import { useTranslations } from "next-intl";
import { SectionTitle } from "../section-title/section-title";

type ServiceStep = {
  question: string;
  note: string;
  highlights: string[];
  tags: string[];
};

// One row per step of the hero's [01] [02] [03] list:
// step label on the left, what it covers on the right.
export const ServicesSection = () => {
  const t = useTranslations("services");
  const tHero = useTranslations("hero");

  const labels = tHero.raw("steps") as string[];
  const items = t.raw("items") as ServiceStep[];

  return (
    <section className="page-x py-20">
      <div>
        <SectionTitle>{t("title")}</SectionTitle>

        <div className="flex flex-col gap-4">
          {items.map((item, index) => (
            <div
              key={index}
              className="grid md:grid-cols-[220px_minmax(0,1fr)] gap-3 md:gap-4"
            >
              <div className="flex md:flex-col md:justify-center md:items-center gap-3 md:gap-2 rounded-md md:border md:border-border md:bg-card md:p-6 font-mono">
                <span className="text-sm text-primary">[0{index + 1}]</span>
                <span className="text-sm text-foreground md:text-center">
                  {labels[index]}
                </span>
              </div>

              <div className="rounded-md border border-border bg-card p-6">
                <h3 className="mb-1 text-xl font-medium">{item.question}</h3>
                <p className="mb-5 text-sm text-muted-foreground">{item.note}</p>
                <div className="flex flex-wrap gap-2">
                  {item.highlights.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-sm border border-foreground/20 px-2.5 py-1 text-sm text-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-sm border border-border px-2.5 py-1 text-sm text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
