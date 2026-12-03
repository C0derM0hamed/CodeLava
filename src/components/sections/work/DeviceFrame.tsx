import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/components/ui/cn";
import type { DeviceKind } from "./device";
import "./devices.css";

/** Pure-CSS device chrome: a phone with dynamic island, or a monitor with a browser bar. */
export function DeviceFrame({ kind, children, className, style }: { kind: DeviceKind; children: ReactNode; className?: string; style?: CSSProperties }) {
  if (kind === "phone") {
    return (
      <div className={cn("dv-phone", className)} style={style}>
        <div className="dv-phone__screen">
          {children}
          <span aria-hidden="true" className="dv-phone__island" />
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
