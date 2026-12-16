"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { CASES, EXPERIENCES, casePath, casesOf, figureSrc, type CaseSlug, type Experience as Job } from "@/lib/experience";
import { fitCanvas, seeded } from "@/lib/pixels";

const Tile = ({ job, label }: { job: Job; label: string }) => (
  <span className={`tile${job.darkLogo ? " dark" : ""}${job.wideLogo ? " wide" : ""}`}>
    {job.logo ? (
      <Image src={job.logo} alt={label} width={job.wideLogo ? 88 : 36} height={36} style={{ width: "auto", height: "auto" }} />
    ) : (
      <span className="ini" aria-hidden="true">{job.initial}</span>
    )}
  </span>
);

// The featured case's art: the squares in their ordered, blue state
const FeaturedArt = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const draw = () => {
      const { ctx, w: W, h: H } = fitCanvas(cv);
      if (!W) return;
      const rnd = seeded(11), S = 18, cols = Math.ceil(W / S), rows = Math.ceil(H / S);
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          const u = c / cols, v = r / rows;
          const edge = .25 + .5 * (1 - u) + Math.sin(c * .5) * .04;
          if (v < edge && (rnd() > .08 || v < edge - .12)) continue;
          if (rnd() < .06) continue;
          const t = Math.min(1, .55 + u * .45);
          ctx.fillStyle = `rgb(${[169 + (127 - 169) * t, 180 + (200 - 180) * t, 244 + (255 - 244) * t].map(Math.round).join(",")})`;
          ctx.fillRect(c * S + 1, r * S + 1, S - 2, S - 2);
        }
    };
    draw();
    window.addEventListener("resize", draw);
    return () => window.removeEventListener("resize", draw);
  }, []);
  return <canvas ref={ref} aria-hidden="true" />;
};

// A technical case in a side drawer, instead of a separate page
const CaseDrawer = ({ slug, onClose }: { slug: CaseSlug | null; onClose: () => void }) => {
  const t = useTranslations("cases");
  const tx = useTranslations("home.xp");
  const tn = useTranslations("home.nav");
  const locale = useLocale();
  const close = useRef<HTMLButtonElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState<CaseSlug | null>(slug);
  if (slug && slug !== shown) setShown(slug); // keep the content while the drawer slides out

  useEffect(() => {
    if (!slug) return;
    document.body.style.overflow = "hidden";
    scroll.current?.scrollTo(0, 0);
    close.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [slug, onClose]);

  const c = CASES.find((x) => x.slug === shown);
  return (
    <div className={slug ? "drawer open" : "drawer"} aria-hidden={!slug}>
      <div className="veil" onClick={onClose} />
      <aside className="pane" role="dialog" aria-modal="true" aria-label={c ? t(`${c.slug}.title`) : tx("drawer_label")}>
        <header>
          <span>{tx("drawer_label")}</span>
          <button ref={close} type="button" className="x" aria-label={tn("close")} onClick={onClose}>×</button>
        </header>
        <div className="scroll" ref={scroll}>
          {c && (
            <>
              <p className="sub">{t(`${c.slug}.subtitle`)}</p>
              <h3>{t(`${c.slug}.title`)}</h3>
              <div className="tags">{c.stack.map((s) => <span key={s}>{s}</span>)}</div>
              {c.sections.map((key, i) => (
                <section key={key}>
                  <h4><em>0{i + 1}</em>{t(`${c.slug}.sections.${key}.heading`)}</h4>
                  <p>{t.rich(`${c.slug}.sections.${key}.body`, { code: (chunks) => <code>{chunks}</code> })}</p>
                  {c.figure?.after === key && (
                    <a className="fig" href={figureSrc(c, locale)} target="_blank" rel="noopener">
                      <Image
                        src={figureSrc(c, locale)!}
                        alt={t(`${c.slug}.figure_alt`)}
                        width={c.figure.width}
                        height={c.figure.height}
                        sizes="(max-width: 700px) 100vw, 560px"
                      />
                    </a>
                  )}
                </section>
              ))}
            </>
          )}
        </div>
      </aside>
    </div>
  );
};

// One featured case, then the other missions as an index of rows. A row with
// one technical case opens it in the drawer; a row with several lists one
// link per case, each opening its own drawer
export const Experience = () => {
  const t = useTranslations("experience");
  const tx = useTranslations("home.xp");
  const tc = useTranslations("cases");
  const locale = useLocale();
  const [open, setOpen] = useState<CaseSlug | null>(null);
  const onClose = useCallback(() => setOpen(null), []);
  // Links keep the case pages reachable (new tab, no JS, search engines);
  // a plain click opens the drawer instead
  const opener = (slug: CaseSlug) => ({
    href: casePath(locale, slug),
    onClick: (e: React.MouseEvent) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      setOpen(slug);
    },
  });
  const [featured, ...others] = EXPERIENCES;
  const item = (id: string, key: string) => t(`items.${id}.${key}`);
  const featuredCase = casesOf(featured.id)[0];

  return (
    <section className="xp" id="experience">
      <div className="head">
        <div>
          <span className="kick">{tx("kicker")}</span>
          <h2>{tx("title_1")}<br />{tx("title_2")}</h2>
        </div>
        <p>{tx("text")}</p>
      </div>

      <article className="feat">
        <div className="body">
          <div className="top">
            <Tile job={featured} label={item(featured.id, "company")} />
            <span className="badge">{tx("badge")}</span>
          </div>
          <h3>{item(featured.id, "company")}</h3>
          <p className="meta">{item(featured.id, "role")}<span className="when">{item(featured.id, "period")}</span></p>
          <p className="desc">{item(featured.id, "description")}</p>
          <div className="tags">{featured.stack.map((s) => <span key={s}>{s}</span>)}</div>
          {featuredCase && (
            <a className="more" {...opener(featuredCase.slug)}>
              {tx("case_button")} <span aria-hidden="true">→</span>
            </a>
          )}
        </div>
        <div className="art"><FeaturedArt /></div>
      </article>

      <ol className="rows">
        {others.map((job) => {
          const company = item(job.id, "company");
          const cases = casesOf(job.id);
          const content = (
            <>
              <Tile job={job} label={company} />
              <div>
                <h4>{company.split(" · ")[0]}</h4>
                <p className="role">{item(job.id, "role")}</p>
                <p className="when">{item(job.id, "period")}</p>
              </div>
              <div>
                <p className="desc">{item(job.id, "description")}</p>
                <p className="stack">{job.stack.length ? job.stack.join(" · ") : tx("ams_tags")}</p>
                {cases.length === 1 && <span className="case">{tx("case_link")} →</span>}
                {cases.length > 1 && (
                  <ul className="cases">
                    {cases.map((c) => (
                      <li key={c.slug}>
                        <a className="case" {...opener(c.slug)}>
                          {tx("case_link")} · {tc(`${c.slug}.short`)} <span aria-hidden="true">→</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          );
          return (
            <li key={job.id}>
              {cases.length === 1 ? (
                <a {...opener(cases[0].slug)}>{content}</a>
              ) : (
                <div className="plain">{content}</div>
              )}
            </li>
          );
        })}
      </ol>

      <CaseDrawer slug={open} onClose={onClose} />
    </section>
  );
};
