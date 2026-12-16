import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { CASES, figureSrc, getCase } from "@/lib/experience";
import { SITE_URL } from "@/lib/constants";
import { SiteHeader } from "@/components/landing/site-header";
import "@/components/landing/landing.css";

type Params = Promise<{ locale: string; slug: string }>;

const OG_LOCALES: Record<string, string> = { en: "en_US", fr: "fr_FR", es: "es_ES" };

// Every locale × case is prerendered; any other slug is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => CASES.map((c) => ({ locale, slug: c.slug })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const technicalCase = getCase(slug);
  if (!technicalCase || !hasLocale(routing.locales, locale)) return {};

  const t = await getTranslations({ locale, namespace: "cases" });
  // A case may carry its own SEO title and description; otherwise the title
  // is the case's title and the description its opening section, word for word
  const title = `${t.has(`${slug}.seo.title`) ? t(`${slug}.seo.title`) : t(`${slug}.title`)} | Jean-Charles Barq`;
  const description = t.has(`${slug}.seo.description`)
    ? t(`${slug}.seo.description`)
    : t(`${slug}.sections.${technicalCase.sections[0]}.body`);
  const path = (l: string) => `${SITE_URL}/${l}/cas/${slug}`;

  return {
    title,
    description,
    alternates: {
      canonical: path(locale),
      languages: {
        ...Object.fromEntries(routing.locales.map((l) => [l, path(l)])),
        "x-default": path(routing.defaultLocale),
      },
    },
    openGraph: {
      title,
      description,
      url: path(locale),
      siteName: "Jean-Charles Barq",
      locale: OG_LOCALES[locale] ?? "en_US",
      type: "article",
      images: [{ url: "/images/avatar.png", width: 500, height: 500, alt: title }],
    },
    twitter: {
      card: "summary",
      title,
      description,
      images: ["/images/avatar.png"],
    },
  };
}

// A technical case as a reading page: one column at a comfortable measure,
// title, subtitle (company · period · role), the sections in order, the stack,
// then the way back to the experience list on the home page.
export default async function CasePage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  const technicalCase = getCase(slug);
  if (!technicalCase || !hasLocale(routing.locales, locale)) notFound();

  setRequestLocale(locale);
  const t = await getTranslations("cases");

  return (
    <div className="lp">
      <div className="relative">
        <SiteHeader />
      </div>
    <main className="min-h-screen page-x pb-24 pt-32 lg:pt-40">
      <article className="mx-auto max-w-[68ch]">
        <header className="border-b border-border pb-10">
          <h1 className="text-balance font-display text-4xl font-semibold leading-[1.05] tracking-[-0.02em] text-foreground md:text-5xl">
            {t(`${slug}.title`)}
          </h1>
          <p className="mt-5 font-mono text-sm text-muted-foreground">{t(`${slug}.subtitle`)}</p>
        </header>

        {technicalCase.sections.map((key) => (
          <section key={key} className="mt-12">
            <h2 className="text-xl font-medium text-foreground md:text-2xl">
              {t(`${slug}.sections.${key}.heading`)}
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-foreground/80 [&_code]:rounded-sm [&_code]:bg-secondary [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.875em] [&_code]:text-foreground">
              {t.rich(`${slug}.sections.${key}.body`, {
                code: (chunks) => <code>{chunks}</code>,
              })}
            </p>
            {technicalCase.figure?.after === key && (
              <a
                href={figureSrc(technicalCase, locale)}
                target="_blank"
                rel="noopener"
                className="mt-8 block cursor-zoom-in overflow-hidden rounded-xl border border-border bg-white"
              >
                <Image
                  src={figureSrc(technicalCase, locale)!}
                  alt={t(`${slug}.figure_alt`)}
                  width={technicalCase.figure.width}
                  height={technicalCase.figure.height}
                  sizes="(max-width: 768px) 100vw, 68ch"
                  className="block h-auto w-full"
                />
              </a>
            )}
          </section>
        ))}

        <p className="mt-12 border-t border-border pt-6 font-mono text-xs leading-relaxed text-muted-foreground">
          {technicalCase.stack.join(" / ")}
        </p>

        <Link
          href={`/${locale}#experience`}
          className="group mt-10 inline-flex items-center gap-1.5 text-sm text-foreground underline underline-offset-4 transition-colors hover:text-primary"
        >
          <ArrowLeft
            className="size-3.5 transition-transform group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
          {t("back")}
        </Link>
      </article>
    </main>
    </div>
  );
}
