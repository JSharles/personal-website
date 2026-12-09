"use client";

import Image from "next/image";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { AmateLogo } from "../social-links/social-links";
import { ProcessDiagram } from "../process-diagram/process-diagram";
import { buttonPrimary, buttonSecondary } from "@/lib/button-styles";
import { CALENDLY_URL, MALT_URL, RESUME_URLS } from "@/lib/links";

// Hero, after the "product engineer" / LangGraph landing compositions, with
// the working method drawn as an animated diagram (after the browser-use.com
// hero schema). It replaces the former services section.
// From `lg`, two columns:
// - 2/3: the brand (signature line), the role in the signature blue, the
//   offer, the two buttons, then the process diagram.
// - 1/3: the duotone portrait, stretched to the height of the left column so
//   its top meets the signature line and its caption (name, stack, links)
//   ends on the diagram's bottom edge.
// Below `lg` everything stacks: text, buttons, portrait and caption, diagram.
export const HeroSection = () => {
  const t = useTranslations("hero");
  const tContact = useTranslations("contact");
  const locale = useLocale();
  const resumeUrl = RESUME_URLS[locale] ?? RESUME_URLS.en;

  return (
    <section className="relative w-full bg-background page-x pb-16 pt-28 lg:pb-20 lg:pt-[136px]">
      <div className="flex flex-col gap-y-12 lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-x-12">
        {/* `contents` below `lg`, so the portrait can slot between the buttons
            and the diagram on phones */}
        <div className="contents lg:block">
          <div className="order-1 lg:order-none">
            <h1>
              {/* Signature line: the blue a-mate logo + a-mate.tech. The name
                  is shown under the portrait; here it stays for search engines
                  and screen readers. */}
              <span className="mb-5 flex items-center gap-3 font-mono text-base lowercase text-muted-foreground lg:mb-8">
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

            <div id="hero-actions" className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center lg:mt-10">
              <a href={MALT_URL} target="_blank" rel="noopener noreferrer" className={buttonPrimary}>
                {tContact("malt")} <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
              <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer" className={buttonSecondary}>
                {tContact("call")} <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="order-3 lg:order-none lg:mt-14">
            <ProcessDiagram />
          </div>
        </div>

        {/* Identity: the portrait as a blue duotone (the wrapper color becomes
            the highlights, the multiplied grayscale photo draws the shadows, a
            `lighten` layer lifts them to the page ground), then the name, the
            stack and the links. */}
        <figure className="order-2 flex w-full max-w-sm flex-col lg:order-none lg:max-w-none">
          <div
            className="relative isolate aspect-[4/5] w-full overflow-hidden rounded-md border border-border lg:aspect-auto lg:min-h-[320px] lg:flex-1"
            style={{ backgroundColor: "color-mix(in srgb, var(--primary) 48%, var(--background))" }}
          >
            <Image
              src="/images/avatar.png"
              alt="Jean-Charles Barq"
              fill
              priority
              sizes="(min-width: 1024px) 420px, 384px"
              className="object-cover object-[center_20%] grayscale contrast-125 mix-blend-multiply"
            />
            <div className="absolute inset-0 bg-background mix-blend-lighten" aria-hidden="true" />
          </div>
          <figcaption className="mt-4">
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
          </figcaption>
        </figure>
      </div>
    </section>
  );
};
