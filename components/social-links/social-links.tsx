"use client";

import { ReactNode } from "react";
import { ArrowRight, ArrowUpRight, Calendar, Linkedin, Mail, Menu } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  CALENDLY_URL,
  EMAIL_URL,
  GITHUB_URL,
  LINKEDIN_URL,
  MALT_URL,
  WHATSAPP_URL,
} from "@/lib/links";

const iconClass = "w-5 h-5 text-foreground opacity-70 group-hover:opacity-100 transition-opacity";
const imageIconClass = `${iconClass} brightness-0 invert`;

type Channel = { key: string; href: string; icon: ReactNode };

const CHANNELS: Channel[] = [
  { key: "linkedin", href: LINKEDIN_URL, icon: <Linkedin className={iconClass} aria-hidden="true" /> },
  {
    key: "malt_profile",
    href: MALT_URL,
    icon: <Image src="/icons/malt-logo.png" alt="" width={20} height={20} className={imageIconClass} />,
  },
  {
    key: "github",
    href: GITHUB_URL,
    icon: <Image src="/icons/github-mark-white.svg" alt="" width={20} height={20} className={imageIconClass} />,
  },
  { key: "email", href: EMAIL_URL, icon: <Mail className={iconClass} aria-hidden="true" /> },
  {
    key: "whatsapp",
    href: WHATSAPP_URL,
    icon: <Image src="/icons/whatsapp-logo.svg" alt="" width={20} height={20} className={imageIconClass} />,
  },
  { key: "call", href: CALENDLY_URL, icon: <Calendar className={iconClass} aria-hidden="true" /> },
];

const externalProps = (href: string) =>
  href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noopener noreferrer" };

// The a-mate logo in the signature blue. The PNG is used as a mask over a
// `bg-primary` box, so the color is exactly the token, not a filter guess.
export const AmateLogo = ({ className = "size-6" }: { className?: string }) => (
  <span
    aria-hidden="true"
    className={`block bg-primary ${className}`}
    style={{
      maskImage: "url(/images/logo-2026.png)",
      WebkitMaskImage: "url(/images/logo-2026.png)",
      maskSize: "contain",
      WebkitMaskSize: "contain",
      maskRepeat: "no-repeat",
      WebkitMaskRepeat: "no-repeat",
      maskPosition: "center",
      WebkitMaskPosition: "center",
    }}
  />
);

// Back to top, carried by the a-mate logo (as in the original menu bar).
export const LogoButton = ({ size = "size-9" }: { size?: string }) => {
  const t = useTranslations("contact");
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label={`a-mate.tech — ${t("back_to_top")}`}
          className={`inline-flex ${size} items-center justify-center rounded-full hover:bg-primary/10`}
        >
          <AmateLogo />
        </button>
      </TooltipTrigger>
      <TooltipContent sideOffset={6}>{t("back_to_top")}</TooltipContent>
    </Tooltip>
  );
};

// Channels shown as icons in the desktop menu bar. WhatsApp and the call stay
// in the mobile panel and the closing list; the call and Malt are also the
// page's two buttons.
const HEADER_CHANNELS = ["linkedin", "malt_profile", "github", "email"];

// Header menu bar (desktop): the main channels as icons in a pill, each
// labeled by a tooltip, then the blue a-mate logo (back to top).
export const SocialLinks = () => {
  const t = useTranslations("contact");

  return (
    <div className="flex items-center gap-1 rounded-full border border-border bg-background/80 p-1.5 backdrop-blur-md">
      {CHANNELS.filter((channel) => HEADER_CHANNELS.includes(channel.key)).map((channel) => (
        <Tooltip key={channel.key}>
          <TooltipTrigger asChild>
            <a
              href={channel.href}
              aria-label={t(channel.key)}
              className="group inline-flex size-9 items-center justify-center rounded-full hover:bg-primary/10"
              {...externalProps(channel.href)}
            >
              {channel.icon}
            </a>
          </TooltipTrigger>
          <TooltipContent sideOffset={6}>{t(channel.key)}</TooltipContent>
        </Tooltip>
      ))}
      <LogoButton />
    </div>
  );
};

// Header menu bar (mobile): the blue a-mate logo (back to top) next to a
// hamburger that opens a panel listing every channel with its label.
export const MobileMenu = () => {
  const t = useTranslations("contact");

  return (
    <div className="flex items-center gap-1 rounded-full border border-border bg-background/80 p-1.5 backdrop-blur-md">
      <LogoButton />
      <Sheet>
        <SheetTrigger asChild>
          <button
            type="button"
            aria-label={t("menu")}
            className="inline-flex size-9 items-center justify-center rounded-full text-foreground/80 hover:bg-primary/10 hover:text-foreground"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
        </SheetTrigger>
        <SheetContent side="right" className="w-[82vw] max-w-sm border-border bg-background p-0">
          <SheetTitle className="px-6 pb-2 pt-6 font-mono text-sm font-normal lowercase text-primary">
            a-mate.tech
          </SheetTitle>
          <ul className="px-3 pb-6">
            {CHANNELS.map((channel) => (
              <li key={channel.key}>
                <a
                  href={channel.href}
                  className="group flex items-center gap-4 rounded-md px-3 py-3.5 text-foreground hover:bg-primary/10"
                  {...externalProps(channel.href)}
                >
                  {channel.icon}
                  <span className="text-sm">
                    {t(channel.key === "call" ? "call_short" : channel.key)}
                  </span>
                  <ArrowUpRight className="ml-auto size-4 text-muted-foreground" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </SheetContent>
      </Sheet>
    </div>
  );
};

// Closing section: the same channels as plain mono labels.
export const ChannelList = () => {
  const t = useTranslations("contact");

  return (
    <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-xs lowercase tracking-wide">
      {CHANNELS.filter((channel) => channel.key !== "call").map((channel) => (
        <li key={channel.key}>
          <a
            href={channel.href}
            className="inline-flex min-h-6 items-center text-muted-foreground transition-colors hover:text-primary"
            {...externalProps(channel.href)}
          >
            {t(channel.key)}
          </a>
        </li>
      ))}
    </ul>
  );
};

// Mobile bottom bar: Malt as the primary cell (light blue text, no fill,
// like the primary button), the call beside it.
export const MobileContactBar = () => {
  const t = useTranslations("contact");

  return (
    <div className="flex items-stretch border-t border-border bg-background/95 backdrop-blur-md">
      <a
        href={MALT_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="flex h-14 flex-1 items-center justify-between border-r border-border px-5 text-sm font-medium text-primary-soft"
      >
        {t("malt")} <ArrowRight className="size-4" aria-hidden="true" />
      </a>
      <a
        href={CALENDLY_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="flex h-14 items-center gap-1.5 px-4 text-sm font-medium text-foreground"
      >
        {t("call_tiny")} <ArrowUpRight className="size-3.5" aria-hidden="true" />
      </a>
    </div>
  );
};
