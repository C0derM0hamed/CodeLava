import Image from "next/image";

export const volcanoImage = "/media/hero/volcano.webp?v=ignix-2";

export function VolcanoImage({ className, sizes = "100vw" }: { className: string; sizes?: string }) {
  return (
    <div aria-hidden="true" className={className}>
      <Image
        src={volcanoImage}
        alt=""
        fill
        sizes={sizes}
        style={{ objectFit: "cover", objectPosition: "var(--volcano-position, 50% 45%)" }}
      />
    </div>
  );
}
