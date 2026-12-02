import Image from "next/image";

export const volcanoImage = "/media/hero/volcano.webp";

export const lightCardVolcanoImage = "/media/cards/volcano-light.webp";

export function VolcanoImage({
  className,
  sizes = "100vw",
  src = volcanoImage,
}: {
  className: string;
  sizes?: string;
  src?: string;
}) {
  return (
    <div aria-hidden="true" className={className}>
      <Image
        src={src}
        alt=""
        fill
        sizes={sizes}
        style={{ objectFit: "cover", objectPosition: "var(--volcano-position, 50% 45%)" }}
      />
    </div>
  );
}
