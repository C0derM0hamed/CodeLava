import { useTranslations } from "next-intl";
import { Accordion } from "@/components/ui/Accordion";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { Reveal } from "@/experience/fx/Reveal";
import { Link } from "@/i18n/navigation";
import type { Faq } from "@/server/queries/types";
import {
  CodeEmblemTag,
  VolcanicFissureArt,
  VolcanicHeading,
  VolcanicPillCta,
} from "./HomePrimitives";
import "@/components/sections/work/work-prose.css";
import "./home-sections.css";

/**
 * FAQ teaser: sticky editorial intro + obsidian direct-talk card on start side,
 * elevated volcanic porcelain accordion cards on end side.
 */
export function HomeFaqTeaser({
  eyebrow,
  title,
  description,
  exploreLabel,
  faqs,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  exploreLabel: string;
  faqs: Faq[];
}) {
  const tFaq = useTranslations("faq");
  const tCommon = useTranslations("common");
  const items = faqs.filter((faq) => faq.question.trim() && faq.answerHtml.trim()).slice(0, 4);
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="home-faq-title" className="hs-band hs-band--ivory">
      <div className="container-lava relative z-10">
        <div className="hs-faq-layout">
          {/* Start Top: Editorial Heading + All Questions CTA */}
          <div className="flex flex-col items-start gap-7 lg:col-start-1 lg:row-start-1">
            <VolcanicHeading
              eyebrow={eyebrow}
              title={title}
              description={description}
              titleId="home-faq-title"
            />
            <VolcanicPillCta href="/faq" label={exploreLabel} variant="obsidian" />
          </div>

          {/* End Column (appears second on mobile, right column on desktop): Volcanic Accordion Cards */}
          <Reveal mode="block" className="hs-faq-stack min-w-0 lg:col-start-2 lg:row-start-1 lg:row-span-2">
            <Accordion
              variant="cards"
              numbered
              defaultOpenIds={[items[0].id]}
              items={items.map((faq) => ({
                id: faq.id,
                question: faq.question,
                answer: <div className="work-prose" dangerouslySetInnerHTML={{ __html: faq.answerHtml }} />,
              }))}
            />
          </Reveal>

          {/* Start Bottom (appears after FAQs on mobile, under CTA on desktop): Dark Obsidian Help Card */}
          <div className="hs-faq-help-card w-full max-w-md lg:col-start-1 lg:row-start-2">
            <VolcanicFissureArt className="opacity-25" />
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
                  className="inline-grid size-7 place-items-center rounded-full border border-[#ff8f26]/40 bg-[#ff6a00]/18 text-[#ff9b3d] transition-[border-color,background-color,color,transform] duration-300 group-hover:border-transparent group-hover:bg-[linear-gradient(135deg,#ff8f26_0%,#f55900_100%)] group-hover:text-white"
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
