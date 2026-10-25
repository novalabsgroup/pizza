import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect, type ReactNode } from "react";

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let lenis: Lenis | null = null;
let locks = 0;

/** Scroll so the element sits `offset` px below the top of the viewport. */
export function scrollToElement(el: Element, offset = 0) {
  const top = el.getBoundingClientRect().top + window.scrollY - offset;
  if (lenis) lenis.scrollTo(top, { duration: 1.2 });
  else window.scrollTo({ top, behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

/** Freeze page scrolling behind a modal or drawer. Calls nest. */
export function lockScroll(lock: boolean) {
  locks = Math.max(0, locks + (lock ? 1 : -1));
  const locked = locks > 0;
  document.documentElement.classList.toggle("is-locked", locked);
  if (lenis) {
    if (locked) lenis.stop();
    else lenis.start();
  }
}

/**
 * Inertial smooth scrolling for wheel and trackpad, and smooth anchor links.
 * Touch keeps the native scroll (phones already have momentum).
 * Turned off for people who ask for reduced motion.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const instance = new Lenis({
      lerp: 0.085,
      wheelMultiplier: 0.9,
      smoothWheel: true,
      anchors: { duration: 1.8 },
      // Let modals and drawers scroll their own content.
      prevent: (node) => !!node.closest?.("[data-lenis-prevent]"),
    });
    lenis = instance;
    let id = requestAnimationFrame(function raf(time) {
      instance.raf(time);
      id = requestAnimationFrame(raf);
    });
    return () => {
      cancelAnimationFrame(id);
      instance.destroy();
      lenis = null;
    };
  }, []);

  return <>{children}</>;
}
