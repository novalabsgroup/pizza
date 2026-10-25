import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";

/**
 * Adds `is-in` the first time the element scrolls into view. CSS then
 * staggers every `.rv` child by its `--i` slot.
 */
export function Reveal({
  as: Tag = "div",
  className = "",
  children,
}: {
  as?: ElementType;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("is-in");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag ref={ref} className={`reveal ${className}`}>
      {children}
    </Tag>
  );
}

/** Stagger slot for a `.rv` element inside a Reveal. */
export const slot = (i: number) => ({ "--i": i }) as CSSProperties;

/** A masked heading line that rises in. */
export function RevealLine({ i, children }: { i: number; children: ReactNode }) {
  return (
    <span className="line">
      <span className="line__inner rv" style={slot(i)}>
        {children}
      </span>
    </span>
  );
}
