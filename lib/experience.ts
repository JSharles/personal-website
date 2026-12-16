// Experience section and technical cases: the single source of structure.
// Every visible string lives in `messages/{locale}.json` under
// `experience.items.<id>.*` and `cases.<slug>.*`; this file only holds what
// is not translated (order, logos, stacks, which case belongs to which job,
// and the order of each case's sections). A job can have several cases: they
// are the entries of CASES with its `experienceId`, in the order of CASES.

export type CaseSlug =
  | "scaleway-refactorisation"
  | "stockoss-formulaires-serveur"
  | "stockoss-import-excel"
  | "moodoow-lambda-opta"
  | "moodoow-sports-architecture";

export type ExperienceId = "scaleway" | "stockoss" | "dgac" | "moodoow" | "ams";

export type Experience = {
  id: ExperienceId;
  // Logo in `public/images`; without one, `initial` is drawn in the same tile
  logo?: string;
  initial?: string;
  // White logo: needs a dark tile
  darkLogo?: boolean;
  // Wide wordmark: needs a wide tile to stay legible
  wideLogo?: boolean;
  stack: string[];
};

export type TechnicalCase = {
  slug: CaseSlug;
  experienceId: ExperienceId;
  // Keys of `cases.<slug>.sections.<key>` ({ heading, body }), in reading order
  sections: string[];
  stack: string[];
  // A picture placed right after one section; `src` per locale, falling back
  // to `default`. Its alt text is `cases.<slug>.figure_alt`.
  figure?: {
    after: string;
    src: { default: string } & Partial<Record<string, string>>;
    width: number;
    height: number;
  };
};

// Rendered top to bottom, in this order: the first one is the featured case,
// the others follow most recent first
export const EXPERIENCES: Experience[] = [
  {
    id: "scaleway",
    logo: "/images/scaleway-violet-logo.png",
    stack: [
      "React",
      "TypeScript",
      "React Router v7",
      "TanStack Query",
      "Zod",
      "Material UI",
      "Vite",
      "Vitest",
      "Figma",
    ],
  },
  {
    id: "ams",
    initial: "A",
    stack: [],
  },
  {
    id: "stockoss",
    logo: "/images/stockoss-logo.png",
    darkLogo: true,
    wideLogo: true,
    stack: [
      "TypeScript",
      "Next.js",
      "NestJS",
      "React Native",
      "PostgreSQL",
      "TypeORM",
      "TanStack Query",
      "Jest",
    ],
  },
  {
    id: "dgac",
    logo: "/images/dgac-logo.png",
    stack: [
      "React",
      "TypeScript",
      "Redux Toolkit",
      "MobX",
      "Web Components",
      "D3.js",
      "WebSocket",
      "Go",
    ],
  },
  {
    id: "moodoow",
    logo: "/images/moodoow-logo.png",
    stack: [
      "React Native",
      "React",
      "Redux Toolkit",
      "Node.js",
      "AWS Lambda",
      "Serverless Framework",
      "MongoDB",
    ],
  },
];

// When a job has several cases, they are listed in this order
export const CASES: TechnicalCase[] = [
  {
    slug: "stockoss-formulaires-serveur",
    experienceId: "stockoss",
    sections: ["problem", "built", "result", "next"],
    stack: ["NestJS", "TypeScript", "React Native", "React Query", "Yup", "Jest"],
  },
  {
    slug: "stockoss-import-excel",
    experienceId: "stockoss",
    sections: ["problem", "solution", "processing", "shows"],
    stack: ["NestJS", "TypeScript", "xlsx", "libphonenumber-js", "Google Places API", "Swagger"],
  },
  {
    slug: "moodoow-lambda-opta",
    experienceId: "moodoow",
    sections: ["context", "need", "done", "shows"],
    stack: [
      "TypeScript",
      "Node.js",
      "AWS Lambda",
      "Serverless Framework",
      "MongoDB",
      "Mongoose",
    ],
  },
  {
    slug: "moodoow-sports-architecture",
    experienceId: "moodoow",
    sections: ["context", "problem", "architecture", "tooling", "result"],
    stack: [
      "React Native",
      "TypeScript",
      "Redux Toolkit",
      "RTK Query",
      "React Navigation",
      "GitHub Packages",
    ],
    figure: {
      after: "architecture",
      src: {
        default: "/images/cases/moodoow-sports-architecture-en.png",
        fr: "/images/cases/moodoow-sports-architecture-fr.png",
      },
      width: 3840,
      height: 2160,
    },
  },
  {
    slug: "scaleway-refactorisation",
    experienceId: "scaleway",
    sections: ["context", "done", "result"],
    stack: [
      "React",
      "TypeScript",
      "React Router v7",
      "TanStack Query",
      "Zod",
      "React Hook Form",
      "Material UI",
      "Vitest",
      "React Testing Library",
      "MSW",
    ],
  },
];

export const getCase = (slug: string) => CASES.find((c) => c.slug === slug);

// The cases of a job, in the order of CASES
export const casesOf = (id: ExperienceId) => CASES.filter((c) => c.experienceId === id);

export const figureSrc = (c: TechnicalCase, locale: string) =>
  c.figure ? c.figure.src[locale] ?? c.figure.src.default : undefined;

// Locale-prefixed path of a case page (same slug in every locale)
export const casePath = (locale: string, slug: CaseSlug) => `/${locale}/cas/${slug}`;
