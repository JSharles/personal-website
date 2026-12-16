// External destinations shared by the hero, the closing CTA and the social bars.
export const MALT_URL = "https://www.malt.fr/profile/jeancharlesbarq";
export const CALENDLY_URL = "https://calendly.com/jeancharlesbarq/30min";
export const LINKEDIN_URL = "https://www.linkedin.com/in/jeancharlesbarq/";
export const GITHUB_URL = "https://github.com/JSharles";
export const EMAIL_URL = "mailto:jeancharles@a-mate.tech";
export const WHATSAPP_URL = "https://wa.me/+33767878027";

// One resume PDF per locale, served from /public/cv; the hero and About only show the one matching the page.
const RESUME_EN = "/cv/CV-EN-Jean-Charles-Barq-Full-Stack-Product-Engineer.pdf";
const RESUME_FR = "/cv/CV-FR-Jean-Charles-Barq-Full-Stack-Product-Engineer.pdf";
const RESUME_ES = "/cv/CV-ES-Jean-Charles-Barq-Full-Stack-Product-Engineer.pdf";

export const RESUME_URLS: Record<string, string> = {
  en: RESUME_EN,
  fr: RESUME_FR,
  es: RESUME_ES,
};
