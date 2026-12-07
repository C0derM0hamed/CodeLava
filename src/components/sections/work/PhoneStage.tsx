import Image from "next/image";
import type { MediaView } from "@/server/queries";
import { DeviceFrame } from "./DeviceFrame";
import { hasStatusBar, screenRatio, screensFor } from "./device";

/**
 * A fan of phones showing a mobile project's screens: the first shot in the centre,
 * the rest stepping back and tilting outward on both sides.
 */
export function PhoneStage({ screens, title, max = 3, sizes = "200px", priority = false }: {
  screens: MediaView[];
  title: string;
  max?: number;
  sizes?: string;
  priority?: boolean;
}) {
  const shots = screensFor(screens, "phone").slice(0, max);
  if (shots.length === 0) return null;
  // Centre-out order: [.., 3, 1, 0, 2, 4, ..]
  const left: number[] = [];
  const right: number[] = [];
  shots.forEach((_, i) => { if (i > 0) (i % 2 ? left : right).push(i); });
  const order = [...left.reverse(), 0, ...right];
  return (
    <div className="wk-phone-stage" data-count={shots.length}>
      {order.map((i) => {
        const depth = Math.ceil(i / 2); // 0 = centre, 1 = first ring, 2 = outer ring
        const side = i === 0 ? 0 : i % 2 ? -1 : 1;
        const shot = shots[i];
        return (
          <DeviceFrame
            key={shot.id}
            kind="phone"
            className={i === 0 ? "dv-phone--main" : "dv-phone--back"}
            style={{ ["--depth" as string]: depth, ["--side" as string]: side }}
            ratio={screenRatio(shot)}
            island={hasStatusBar(shot)}
          >
            <Image
              src={shot.url}
              alt={i === 0 ? shot.alt || title : ""}
              fill
              sizes={sizes}
              priority={priority && i === 0}
              placeholder={shot.blurDataUrl ? "blur" : "empty"}
              blurDataURL={shot.blurDataUrl ?? undefined}
              className="object-cover object-top"
            />
          </DeviceFrame>
        );
      })}
    </div>
  );
}
