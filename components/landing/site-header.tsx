"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { routing } from "@/i18n/routing";
import { CALENDLY_URL } from "@/lib/links";

const LANGUAGE_NAMES: Record<string, string> = { en: "English", fr: "Français", es: "Español" };

// Same page in another locale: only the first path segment changes
const useLocaleHref = () => {
  const pathname = usePathname() ?? "/";
  return (l: string) => {
    const segments = pathname.split("/");
    segments[1] = l;
    return segments.join("/") || "/";
  };
};

// Menu bar (a pill over the hero, the H1 logo lockup, one black call button), the
// vertical language switch on the left edge of the screen from `lg`, and the
// mobile panel, which carries the languages below `lg`.
export const SiteHeader = () => {
  const t = useTranslations("home.nav");
  const tc = useTranslations("contact");
  const locale = useLocale();
  const localeHref = useLocaleHref();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const links = [
    { id: "services", label: t("services") },
    { id: "methode", label: t("method") },
    { id: "experience", label: t("experience") },
    { id: "a-propos", label: t("about") },
    { id: "contact", label: t("contact") },
  ];

  const languages = (className: string) =>
    routing.locales.map((l) => (
      <Link
        key={l}
        href={localeHref(l)}
        lang={l}
        aria-label={LANGUAGE_NAMES[l]}
        aria-current={l === locale ? "true" : undefined}
        className={l === locale ? `${className} on`.trim() : className}
      >
        {l.toUpperCase()}
      </Link>
    ));

  return (
    <>
      <div className="bar">
        <div className="wrap">
          <nav aria-label="Menu">
            <a className="brand" href={`/${locale}`}>
              <Image className="logo" src="/brand/logo-h1-horizontal.svg" alt="a-mate.tech" width={641} height={150} unoptimized priority />
            </a>
            <div className="links">
              {links.map((l) => (
                <a key={l.id} href={`/${locale}#${l.id}`}>
                  {l.label}
                </a>
              ))}
            </div>
            <div>
              <a className="cta" href={CALENDLY_URL} target="_blank" rel="noopener noreferrer">
                {tc("call_short")}
              </a>
              <button
                type="button"
                className="burger"
                aria-label={tc("menu")}
                aria-expanded={open}
                onClick={() => setOpen(true)}
              >
                <i />
              </button>
            </div>
          </nav>
        </div>
      </div>

      <nav className="lang" aria-label={t("language")}>
        {languages("")}
      </nav>

      <div className={open ? "sheet open" : "sheet"} aria-hidden={!open}>
        <div className="veil" onClick={() => setOpen(false)} />
        <div className="panel" role="dialog" aria-modal="true" aria-label={tc("menu")}>
          <button type="button" className="close" aria-label={t("close")} onClick={() => setOpen(false)}>
            ×
          </button>
          <div className="menu">
            {links.map((l) => (
              <a key={l.id} href={`/${locale}#${l.id}`} onClick={() => setOpen(false)}>
                {l.label}
              </a>
            ))}
          </div>
          <a className="cta" href={CALENDLY_URL} target="_blank" rel="noopener noreferrer">
            {tc("call_short")}
          </a>
          <div className="langs">{languages("")}</div>
        </div>
      </div>
    </>
  );
};
