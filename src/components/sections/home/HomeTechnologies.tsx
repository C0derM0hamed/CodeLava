import { useTranslations } from "next-intl";
import { Reveal } from "@/experience/fx/Reveal";
import type { Technology } from "@/server/queries/types";
import { VolcanicHeading, VolcanicPillCta } from "./HomePrimitives";
import { HomeTechMatrix } from "./HomeTechMatrix";
import "./home-sections.css";

const MAX_LOGOS = 11;

export interface HomeTechnologiesProps {
  eyebrow?: string;
  title: string;
  description?: string;
  exploreLabel: string;
  /** e.g. "+ {count} more" — already formatted. */
  moreLabel: (count: number) => string;
  technologies: Technology[];
}

/**
 * Technologies showcase: asymmetric volcanic intro with obsidian pill CTA on the start side,
 * interactive category-filterable porcelain tech matrix + dark volcanic "+ more" portal on the end side.
 */
export function HomeTechnologies({
  eyebrow,
  title,
  description,
  exploreLabel,
  moreLabel,
  technologies,
}: HomeTechnologiesProps) {
  const tTech = useTranslations("technologies");
  const tCommon = useTranslations("common");

  if (technologies.length === 0) return null;
  const rest = Math.max(0, technologies.length - MAX_LOGOS);
  const moreText = rest > 0 ? moreLabel(rest) : null;

  const categoryLabels: Record<Technology["category"], string> = {
    frontend: tTech("frontend"),
    backend: tTech("backend"),
    mobile: tTech("mobile"),
    ai: tTech("ai"),
    cloud: tTech("cloud"),
    database: tTech("database"),
    design: tTech("design"),
    other: tTech("other"),
  };

  return (
    <section aria-labelledby="home-tech-title" className="hs-band hs-band--pearl">
      <div className="container-lava relative z-10">
        <div className="hs-tech-layout">
          {/* Editorial Intro Column */}
          <div className="flex flex-col items-start gap-7">
            <VolcanicHeading
              eyebrow={eyebrow}
              title={title}
              description={description}
              titleId="home-tech-title"
            />
            <VolcanicPillCta href="/technologies" label={exploreLabel} variant="obsidian" rings />
          </div>

          {/* Interactive Tech Matrix Column */}
          <Reveal mode="block" className="min-w-0">
            <HomeTechMatrix
              technologies={technologies}
              allLabel={tCommon("all")}
              filterLabel={tTech("filterByCategory")}
              categoryLabels={categoryLabels}
              moreText={moreText}
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
