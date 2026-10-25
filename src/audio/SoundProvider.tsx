import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { SoundEngine } from "./SoundEngine";

const STORAGE_KEY = "fv-sound";

interface SoundState {
  engine: SoundEngine;
  on: boolean;
  toggle: () => void;
}

const SoundContext = createContext<SoundState | null>(null);

function readPref() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "on";
  } catch {
    return false;
  }
}

function writePref(on: boolean) {
  try {
    localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
  } catch {
    // Private mode: the choice just is not remembered.
  }
}

/**
 * Sound is off by default. If the visitor turned it on before, it comes back
 * on with their first click or key press (browsers need a gesture to start audio).
 */
export function SoundProvider({ children }: { children: ReactNode }) {
  const engine = useMemo(() => new SoundEngine(), []);
  const [on, setOn] = useState(false);

  // Development only: lets the browser console inspect what plays.
  if (import.meta.env.DEV) (window as unknown as { __sound: SoundEngine }).__sound = engine;

  const toggle = useCallback(() => {
    setOn((prev) => {
      const next = !prev;
      if (next) engine.enable();
      else engine.disable();
      writePref(next);
      return next;
    });
  }, [engine]);

  useEffect(() => {
    if (!readPref()) return;
    const resume = (e: Event) => {
      // The sound button handles its own click.
      if ((e.target as Element | null)?.closest?.(".sound-toggle")) return;
      engine.enable();
      setOn(true);
      remove();
    };
    const remove = () => {
      window.removeEventListener("pointerdown", resume);
      window.removeEventListener("keydown", resume);
    };
    window.addEventListener("pointerdown", resume);
    window.addEventListener("keydown", resume);
    return remove;
  }, [engine]);

  useEffect(() => {
    const onVis = () => engine.setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [engine]);

  const value = useMemo(() => ({ engine, on, toggle }), [engine, on, toggle]);
  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

export function useSound() {
  const ctx = useContext(SoundContext);
  if (!ctx) throw new Error("useSound must be used inside SoundProvider");
  return ctx;
}
