"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { SectionTitle } from "../section-title/section-title";
import { EXPERIENCES, Experience, casePath } from "@/lib/experience";

// Logo on a small tile, as in the former projects index. Without a logo the
// company's initial is drawn in the same tile.
const LogoTile = ({ experience, label }: { experience: Experience; label: string }) => (
  <div
    className={`relative flex flex-shrink-0 items-center justify-center ${
      experience.wideLogo ? "h-10 w-24 px-2 py-1.5" : "h-10 w-10 p-1.5"
    } ${experience.darkLogo ? "bg-secondary" : "bg-foreground"}`}
  >
    {experience.logo ? (
      <div className="relative h-full w-full">
        <Image
          src={experience.logo}
          alt={`${label} logo`}
          fill
          sizes={experience.wideLogo ? "96px" : "40px"}
          className="object-contain"
        />
      </div>
    ) : (
      <span aria-hidden="true" className="font-mono text-lg font-medium text-background">
        {experience.initial}
      </span>
    )}
  </div>
);

// The career as a chronological list of rows between hairlines, all in the
// same format: logo, company, role and dates on the left; description, stack
// and, when a technical case exists, the link to its page on the right.
// Keeps the `projects` anchor so the hero's "see my projects" link still lands here.
export const ExperienceSection = () => {
  const t = useTranslations("experience");
  const locale = useLocale();

  return (
    <section id="projects" className="scroll-mt-8 px-6 py-24 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <SectionTitle>{t("title")}</SectionTitle>

        <ol className="border-b border-border">
          {EXPERIENCES.map((experience) => {
            const company = t(`items.${experience.id}.company`);
            return (
              <li
                key={experience.id}
                className="grid gap-4 border-t border-border py-8 md:grid-cols-[6rem_minmax(0,4fr)_minmax(0,6fr)] md:gap-8"
              >
                <LogoTile experience={experience} label={company} />

                <div>
                  <h3 className="text-xl font-semibold leading-snug text-foreground">{company}</h3>
                  <p className="mt-1 leading-snug text-foreground/80">
                    {t(`items.${experience.id}.role`)}
                  </p>
                  <p className="mt-2 font-mono text-sm text-primary">
                    {t(`items.${experience.id}.period`)}
                  </p>
                </div>

                <div>
                  <p className="leading-relaxed text-foreground/80">
                    {t(`items.${experience.id}.description`)}
                  </p>
                  {experience.stack.length > 0 && (
                    <p className="mt-3 font-mono text-xs leading-relaxed text-muted-foreground">
                      {experience.stack.join(" / ")}
                    </p>
                  )}
                  {experience.caseSlug && (
                    <Link
                      href={casePath(locale, experience.caseSlug)}
                      className="group mt-4 inline-flex items-center gap-1.5 font-mono text-sm text-foreground underline underline-offset-4 transition-colors hover:text-primary"
                    >
                      {t("case_link")}
                      <ArrowRight
                        className="size-3.5 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
};
