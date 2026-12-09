"use client";

import Image from "next/image";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { AmateLogo } from "../social-links/social-links";
import { ProcessDiagram } from "../process-diagram/process-diagram";
import { buttonPrimary, buttonSecondary } from "@/lib/button-styles";
import { CALENDLY_URL, MALT_URL, RESUME_URLS } from "@/lib/links";

// Hero, after the "product engineer" / LangGraph landing compositions, with
// the working method drawn below it as an animated diagram (after the
// browser-use.com hero schema). It replaces the former services section.
// - Row 1 (12 columns from `lg`): the text column (signature line, role in
//   the signature blue, offer, two buttons) and, bottom-aligned on the right,
//   the identity block: a small duotone portrait next to the name, the stack
//   and the links.
// - Row 2: the process diagram, full width.
// Below `lg` everything stacks in reading order.
export const HeroSection = () => {
  const t = useTranslations("hero");
  const tContact = useTranslations("contact");
  const locale = useLocale();
  const resumeUrl = RESUME_URLS[locale] ?? RESUME_URLS.en;

  return (
    <section className="relative w-full bg-background page-x pb-16 pt-28 lg:pb-20 lg:pt-[136px]">
      <div className="grid gap-y-10 lg:grid-cols-12 lg:items-end lg:gap-x-6">
        <div className="lg:col-span-8">
          <h1>
            {/* Signature line: the blue a-mate logo + a-mate.tech. The name is
                shown in the identity block; here it stays for search engines
                and screen readers. */}
            <span className="mb-5 flex items-center gap-3 font-mono text-base lowercase text-muted-foreground">
              <AmateLogo className="size-9 lg:size-10" />
              a-mate.tech
            </span>
            <span className="sr-only">Jean-Charles Barq, </span>
            <span className="block text-[clamp(3.5rem,15vw,5.5rem)] font-medium leading-[0.9] tracking-[-0.03em] text-primary lg:whitespace-nowrap lg:text-[clamp(4rem,6.4vw,6.25rem)]">
              {t("headline")}
            </span>
          </h1>

          <p className="mt-8 max-w-[40ch] text-xl leading-snug text-foreground/85 lg:mt-10 lg:text-2xl">
            {t.rich("accroche", {
              strong: (chunks) => <strong className="font-normal text-foreground">{chunks}</strong>,
            })}
          </p>

          <div id="hero-actions" className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a href={MALT_URL} target="_blank" rel="noopener noreferrer" className={buttonPrimary}>
              {tContact("malt")} <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
            <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer" className={buttonSecondary}>
              {tContact("call")} <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Identity: the portrait as a small blue duotone (the wrapper color
            becomes the highlights, the multiplied grayscale photo draws the
            shadows, a `lighten` layer lifts them to the page ground), then the
            name, the stack and the links. */}
        <div className="flex items-start gap-4 lg:col-span-4 lg:justify-self-end">
          <div
            className="relative isolate size-[72px] flex-shrink-0 overflow-hidden rounded-md border border-border"
            style={{ backgroundColor: "color-mix(in srgb, var(--primary) 48%, var(--background))" }}
          >
            <Image
              src="/images/avatar.png"
              alt="Jean-Charles Barq"
              fill
              priority
              sizes="72px"
              className="object-cover object-top grayscale contrast-125 mix-blend-multiply"
            />
            <div className="absolute inset-0 bg-background mix-blend-lighten" aria-hidden="true" />
          </div>
          <div className="min-w-0 max-w-[30ch]">
            <p className="font-medium text-foreground">Jean-Charles Barq</p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{t("subphrase")}</p>
            <div className="mt-2 flex gap-5 text-sm text-muted-foreground">
              <a
                href="#projects"
                className="inline-flex items-center gap-1 underline underline-offset-4 transition-colors hover:text-primary"
              >
                {tContact("projects")} <ArrowDown className="size-3" aria-hidden="true" />
              </a>
              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 underline underline-offset-4 transition-colors hover:text-primary"
              >
                {tContact("resume")} <ArrowUpRight className="size-3" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-14 lg:mt-16">
        <ProcessDiagram />
      </div>
    </section>
  );
};
