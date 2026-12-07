import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/components/ui/cn";
import type { DeviceKind } from "./device";
import "./devices.css";

/** Pure-CSS device chrome: a phone with dynamic island, or a monitor with a browser bar. */
export function DeviceFrame({ kind, children, className, style, ratio, island = true }: {
  kind: DeviceKind;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** Screen height / width, so the screenshot fills the glass without cropping. */
  ratio?: number;
  /** Hide for captures without a status bar, where the island would cover the app's header. */
  island?: boolean;
}) {
  if (kind === "phone") {
    return (
      <div className={cn("dv-phone", className)} style={ratio ? { ...style, ["--r" as string]: ratio.toFixed(4) } : style}>
        <div className="dv-phone__screen">
          {children}
          <span aria-hidden="true" className="dv-phone__island" data-hidden={island ? undefined : ""} />
        </div>
      </div>
    );
  }
  return (
    <div className={cn("dv-desktop", className)}>
      <div className="dv-desktop__bezel">
        <div aria-hidden="true" className="dv-desktop__bar">
          <i /><i /><i />
          <span />
        </div>
        <div className="dv-desktop__screen">{children}</div>
      </div>
      <div aria-hidden="true" className="dv-desktop__neck" />
      <div aria-hidden="true" className="dv-desktop__foot" />
    </div>
  );
}
