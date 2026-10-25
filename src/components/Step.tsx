import type { CSSProperties, ReactNode } from "react";

export type Phase = "before" | "active" | "after";

/**
 * One text block of the film. Its lines rise in when it becomes active and
 * leave upward once the film moves past it (and the reverse when scrolling back).
 */
export function Step({ phase, className = "", children }: { phase: Phase; className?: string; children: ReactNode }) {
  return (
    <div className={`step ${className}`} data-phase={phase} aria-hidden={phase !== "active"}>
      {children}
    </div>
  );
}

/** A masked line; `i` sets its place in the stagger. */
export function Line({ i, children, className = "" }: { i: number; children: ReactNode; className?: string }) {
  return (
    <span className={`line ${className}`}>
      <span className="line__inner" style={{ "--i": i } as CSSProperties}>
        {children}
      </span>
    </span>
  );
}

/** A block that fades and rises in after the lines (paragraphs, buttons). */
export function Fade({ i, children, className = "" }: { i: number; children: ReactNode; className?: string }) {
  return (
    <div className={`fade ${className}`} style={{ "--i": i } as CSSProperties}>
      {children}
    </div>
  );
}
