import { Eye, FileEdit, ShieldCheck, Trash2 } from "lucide-react";
import { VolcanicHeading } from "@/components/sections/home/HomePrimitives";
import { ServiceWaveEdge } from "@/components/sections/services/ServicesPrimitives";
import { Reveal } from "@/experience/fx/Reveal";

export type PrivacyRightKey = "access" | "correction" | "deletion" | "confidentiality";

export interface PrivacyRightItem {
  key: PrivacyRightKey;
  number: string;
  title: string;
  body: string;
  tag: string;
}

export interface PrivacyCommitmentsProps {
  eyebrow: string;
  title: string;
  description: string;
  items: PrivacyRightItem[];
  topOuterBg?: string;
  bottomOuterBg?: string;
}

const RIGHT_ICONS: Record<PrivacyRightKey, typeof Eye> = {
  access: Eye,
  correction: FileEdit,
  deletion: Trash2,
  confidentiality: ShieldCheck,
};

/**
 * Dark Volcanic Obsidian Wave Band:
 * Summarizes user privacy rights & CodeLava data handling commitments in 4 scannable cards,
 * providing the signature alternating dark/light rhythm between the policy sheet and contact band.
 */
export function PrivacyCommitments({
  eyebrow,
  title,
  description,
  items,
  topOuterBg = "#fbf9f7",
  bottomOuterBg = "#fbf9f7",
}: PrivacyCommitmentsProps) {
  return (
    <section aria-labelledby="privacy-rights-title" className="hs-volcanic-band">
      <ServiceWaveEdge position="top" outerBg={topOuterBg} innerBg="#fbf1ea" />

      <div className="hs-volcanic-band__body">
        <div aria-hidden="true" className="hs-about-bg" />

        <div className="container-lava relative z-10 space-y-10 sm:space-y-12">
          <VolcanicHeading
            eyebrow={eyebrow}
            title={title}
            description={description}
            titleId="privacy-rights-title"
            surface="light"
            size="lg"
          />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item, idx) => {
              const Icon = RIGHT_ICONS[item.key];
              return (
                <Reveal key={item.key} mode="block" delay={idx * 60} className="min-w-0">
                  <div className="prv-right-card">
                    <div className="flex items-center justify-between gap-3">
                      <span aria-hidden="true" className="prv-right-card__icon">
                        <Icon size={20} strokeWidth={1.9} />
                      </span>
                      <span
                        dir="ltr"
                        className="font-mono text-xs font-semibold tracking-wider text-daylight-muted tabular-nums"
                      >
                        {item.number}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <h3 className="font-display text-lg font-bold leading-snug text-[#241b18]">
                        {item.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-[#6b5a52] rtl:leading-[1.88]">
                        {item.body}
                      </p>
                    </div>

                    <div className="mt-auto pt-2">
                      <span className="inline-flex items-center rounded-full border border-[#ff8a1f]/32 bg-[#ff7a14]/14 px-3 py-1 text-[11px] font-semibold text-daylight-accent-strong">
                        {item.tag}
                      </span>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>

      <ServiceWaveEdge position="bottom" emblem outerBg={bottomOuterBg} innerBg="#fbf1ea" />
    </section>
  );
}
