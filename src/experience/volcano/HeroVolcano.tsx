import Image from "next/image";
import { volcanoImage } from "@/components/site/VolcanoImage";
import { DaylightMotion } from "./DaylightMotion";
import "./daylight.css";

type Props = { locale: "en" | "ar"; className?: string; onProgress?: (progress: number) => void };

export function HeroVolcano({ locale, className, onProgress }: Props) {
  return (
    <DaylightMotion locale={locale} className={className} onProgress={onProgress}>
      <div className="dl-backdrop">
        <div className="dl-media-frame">
          <Image className="dl-poster" src={volcanoImage} width={1672} height={941} sizes="(prefers-reduced-motion: reduce) and (min-width: 901px) 54vw, (prefers-reduced-motion: reduce) 94vw, max(100vw, 175svh)" alt="" fetchPriority="high" />
          <canvas className="dl-sequence" aria-hidden="true" />
        </div>
      </div>
    </DaylightMotion>
  );
}
