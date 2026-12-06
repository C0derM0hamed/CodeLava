import { useTranslations } from "next-intl";
import { Accordion } from "@/components/ui/Accordion";
import { ArrowRightIcon } from "@/components/ui/Icons";
import {
  CodeEmblemTag,
  VolcanicFissureArt,
  VolcanicHeading,
  VolcanicPillCta,
} from "@/components/sections/home/HomePrimitives";
import { Reveal } from "@/experience/fx/Reveal";
import { Link } from "@/i18n/navigation";
import "@/components/sections/work/work-prose.css";
import "@/components/sections/home/home-sections.css";
import "./process.css";

export interface ProcessFaqProps {
  kicker?: string;
  title: string;
  lead?: string;
  allLabel: string;
  items: { id: string; question: string; answerHtml: string }[];
}

/**
 * Process FAQ Band on Warm Pearl blending smoothly into var(--bg) above the shared CtaBanner:
 * VolcanicHeading + obsidian direct-talk card on start column, numbered volcanic porcelain
 * Accordion cards on end column (matching HomeFaqTeaser visual language).
 */
export function ProcessFaq({ kicker, title, lead, allLabel, items }: ProcessFaqProps) {
  const tFaq = useTranslations("faq");
  const tCommon = useTranslations("common");
  if (items.length === 0) return null;

  return (
    <section
      aria-labelledby="process-faq-title"
      className="hs-band hs-band--seam-top proc-faq-band"
    >
      <div className="container-lava relative z-10">
        <div className="hs-faq-layout">
          {/* Start Top: Editorial Heading + All Questions CTA */}
          <div className="flex flex-col items-start gap-7 lg:col-start-1 lg:row-start-1">
            <VolcanicHeading
              eyebrow={kicker}
              title={title}
              description={lead}
              titleId="process-faq-title"
            />
            <VolcanicPillCta href="/faq" label={allLabel} variant="obsidian" />
          </div>

          {/* End Column: Numbered Volcanic Porcelain Accordion Cards */}
          <Reveal
            mode="block"
            className="hs-faq-stack min-w-0 lg:col-start-2 lg:row-start-1 lg:row-span-2"
          >
            <Accordion
              variant="cards"
              numbered
              defaultOpenIds={[items[0].id]}
              items={items.map((item) => ({
                id: item.id,
                question: item.question,
                answer: (
                  <div
                    className="work-prose"
                    dangerouslySetInnerHTML={{ __html: item.answerHtml }}
                  />
                ),
              }))}
            />
          </Reveal>

          {/* Start Bottom: Dark Obsidian Direct-Talk Card */}
          <div className="hs-faq-help-card w-full max-w-md lg:col-start-1 lg:row-start-2">
            <VolcanicFissureArt className="opacity-65" />
            <div className="relative z-10 flex flex-col items-start gap-3">
              <CodeEmblemTag label={tFaq("general")} />
              <h3 className="font-display text-lg font-bold leading-snug text-white">
                {tFaq("stillHaveQuestions")}
              </h3>
              <p className="text-sm leading-relaxed text-[#dfd5ce]/82">{tFaq("stillBody")}</p>
              <Link
                href="/contact"
                data-cursor="pointer"
                className="group mt-1 inline-flex items-center gap-2 text-sm font-semibold text-[#ff9b3d] transition-colors hover:text-[#ffc27a]"
              >
                <span>{tCommon("getInTouch")}</span>
                <span
                  aria-hidden="true"
                  className="inline-grid size-7 place-items-center rounded-full border border-[#ff8f26]/40 bg-[#ff6a00]/18 text-[#ff9b3d] transition-[border-color,background-color,color] duration-300 group-hover:border-transparent group-hover:bg-[linear-gradient(135deg,#ff8f26_0%,#f55900_100%)] group-hover:text-white"
                >
                  <ArrowRightIcon
                    size={13}
                    className="transition-transform duration-300 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                  />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
