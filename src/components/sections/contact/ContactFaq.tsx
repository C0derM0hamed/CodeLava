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

export interface ContactFaqItem {
  id: string;
  question: string;
  answerHtml: string;
}

export interface ContactFaqProps {
  eyebrow: string;
  title: string;
  description?: string;
  allLabel: string;
  helpCard: {
    tag: string;
    title: string;
    body: string;
    ctaLabel: string;
    ctaHref: string;
  };
  items: ContactFaqItem[];
}

/**
 * Contact FAQ Band on Warm Ivory blending smoothly into var(--bg) above SiteFooter:
 * VolcanicHeading + obsidian Quote Wizard card on start column, numbered volcanic porcelain
 * Accordion cards on end column (harmonized with HomeFaqTeaser & ProcessFaq).
 */
export function ContactFaq({
  eyebrow,
  title,
  description,
  allLabel,
  helpCard,
  items,
}: ContactFaqProps) {
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="contact-faq-title" className="hs-band cnt-faq-band">
      <div className="container-lava relative z-10">
        <div className="hs-faq-layout">
          {/* Start Top: Editorial Heading + View All FAQs CTA */}
          <div className="flex flex-col items-start gap-7 lg:col-start-1 lg:row-start-1">
            <VolcanicHeading
              eyebrow={eyebrow}
              title={title}
              description={description}
              titleId="contact-faq-title"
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

          {/* Start Bottom: Dark Obsidian Scoped-Quote Helper Card */}
          <div className="hs-faq-help-card w-full max-w-md lg:col-start-1 lg:row-start-2">
            <VolcanicFissureArt className="opacity-65" />
            <div className="relative z-10 flex flex-col items-start gap-3">
              <CodeEmblemTag label={helpCard.tag} />
              <h3 className="font-display text-lg font-bold leading-snug text-white">
                {helpCard.title}
              </h3>
              <p className="text-sm leading-relaxed text-[#dfd5ce]/82">{helpCard.body}</p>
              <Link
                href={helpCard.ctaHref}
                data-cursor="pointer"
                className="group mt-1 inline-flex items-center gap-2 text-sm font-semibold text-[#ff9b3d] transition-colors hover:text-[#ffc27a]"
              >
                <span>{helpCard.ctaLabel}</span>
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
