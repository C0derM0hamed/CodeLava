import {
  Activity,
  GitBranch,
  Kanban,
  MessageSquare,
  PenTool,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import {
  CodeEmblemTag,
  SilkContourArt,
  VolcanicFissureArt,
  VolcanicHeading,
} from "@/components/sections/home/HomePrimitives";
import { Reveal } from "@/experience/fx/Reveal";
import "@/components/sections/home/home-sections.css";
import "./process.css";

export interface CadenceRhythm {
  key: string;
  number: string;
  frequency: string;
  channel: string;
  title: string;
  body: string;
  icon: LucideIcon;
}

export interface ToolingGroup {
  key: "tracking" | "design" | "engineering" | "comms" | "qa";
  label: string;
  tools: string[];
}

export interface ProcessCadenceProps {
  eyebrow: string;
  title: string;
  description: string;
  rhythms: CadenceRhythm[];
  tooling: {
    tag: string;
    title: string;
    subtitle: string;
    groups: ToolingGroup[];
    footnote: string;
  };
}

const TOOL_GROUP_ICONS: Record<ToolingGroup["key"], LucideIcon> = {
  tracking: Kanban,
  design: PenTool,
  engineering: GitBranch,
  comms: MessageSquare,
  qa: Activity,
};

/**
 * Warm Ivory (#fbf9f7) Collaboration & Tooling Band:
 * - Left: 2x2 porcelain cadence cards detailing daily/weekly/milestone touchpoints
 * - Right: High-contrast dark obsidian Studio Operating Stack panel with grouped tool chips
 */
export function ProcessCadence({
  eyebrow,
  title,
  description,
  rhythms,
  tooling,
}: ProcessCadenceProps) {
  return (
    <section aria-labelledby="process-cadence-title" className="hs-band hs-band--ivory">
      <div className="container-lava space-y-[var(--space-heading)]">
        <VolcanicHeading
          eyebrow={eyebrow}
          title={title}
          description={description}
          titleId="process-cadence-title"
          size="lg"
        />

        <div className="grid items-stretch gap-6 xl:grid-cols-12">
          {/* Communication Cadence 2x2 Grid */}
          <ol className="grid gap-5 sm:grid-cols-2 xl:col-span-7">
            {rhythms.map((rhythm, idx) => {
              const Icon = rhythm.icon;
              return (
                <Reveal as="li" mode="block" delay={idx * 65} key={rhythm.key} className="min-w-0">
                  <article className="proc-cadence-card">
                    <SilkContourArt />

                    <div className="relative z-10 flex items-center justify-between gap-3">
                      <span aria-hidden="true" className="proc-cadence-card__icon">
                        <Icon size={20} strokeWidth={1.9} />
                      </span>
                      <span className="inline-flex items-center rounded-full border border-[#f26c16]/28 bg-[#fff5ed] px-3 py-1 text-xs font-bold text-[#b83d00]">
                        {rhythm.frequency}
                      </span>
                    </div>

                    <div className="relative z-10 space-y-2">
                      <h3 className="font-display text-lg font-bold leading-snug text-[#151c2c]">
                        {rhythm.title}
                      </h3>
                      <p className="text-[0.88rem] leading-relaxed text-[#4b5264]">
                        {rhythm.body}
                      </p>
                    </div>

                    <div className="relative z-10 mt-auto flex items-center justify-between gap-3 border-t border-[#151c2c]/[0.07] pt-3.5">
                      <span dir="ltr" className="hs-card-index">
                        {rhythm.number}
                      </span>
                      <span className="rounded-full border border-[#151c2c]/10 bg-[#f7f3f1] px-2.5 py-0.5 text-xs font-semibold text-[#3f4658]">
                        {rhythm.channel}
                      </span>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </ol>

          {/* Dark Obsidian Studio Operating Stack Panel */}
          <Reveal mode="block" delay={140} className="min-w-0 xl:col-span-5">
            <aside className="proc-tooling-panel" aria-label={tooling.title}>
              <VolcanicFissureArt className="opacity-55" />

              <div className="relative z-10 space-y-2.5 border-b border-[#ad7254]/12 pb-4">
                <CodeEmblemTag label={tooling.tag} />
                <h3 className="font-display text-xl font-bold leading-snug text-[#241b18] sm:text-2xl">
                  {tooling.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#6b5a52]">
                  {tooling.subtitle}
                </p>
              </div>

              <div className="relative z-10 space-y-4">
                {tooling.groups.map((group) => {
                  const GroupIcon = TOOL_GROUP_ICONS[group.key];
                  return (
                    <div key={group.key} className="space-y-2">
                      <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-[#ac4715] uppercase rtl:tracking-normal rtl:normal-case">
                        <GroupIcon size={14} strokeWidth={2} aria-hidden="true" />
                        <span>{group.label}</span>
                      </div>
                      <ul className="flex flex-wrap gap-2">
                        {group.tools.map((tool) => (
                          <li key={tool}>
                            <span dir="ltr" className="proc-tool-chip">
                              {tool}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>

              <div className="relative z-10 mt-auto flex items-start gap-2.5 rounded-2xl border border-[#ff8a1f]/28 bg-white/[0.04] p-3.5 text-xs leading-relaxed text-[#6b5a52]">
                <Sparkles
                  size={15}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-[#ac4715]"
                />
                <p>{tooling.footnote}</p>
              </div>
            </aside>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
