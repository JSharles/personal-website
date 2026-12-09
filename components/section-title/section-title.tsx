import { ReactNode } from "react";

// Section head: a hairline across the page, then the title in lowercase at
// weight 500. The blue period is kept for the hero's "product engineer." only.
export const SectionTitle = ({ children }: { children: ReactNode }) => (
  <div className="mb-12 border-t border-border pt-10">
    <h2 className="text-balance text-4xl font-medium leading-[0.95] tracking-[-0.02em] lowercase text-foreground md:text-6xl">
      {children}
    </h2>
  </div>
);
