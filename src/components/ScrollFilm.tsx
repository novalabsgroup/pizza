import { useEffect, useRef, useState } from "react";
import type { Cue } from "../audio/SoundEngine";
import { useSound } from "../audio/SoundProvider";
import { COLORS, FILM_LENGTH_VH, FOCUS, TIMELINE } from "../film/config";
import { Renderer, type Layer } from "../film/draw";
import { FrameStore, clipBounds, framePair } from "../film/frames";
import { clamp, damp, mixColor, range, rgb, smoothstep } from "../film/math";
import { prefersReducedMotion } from "../smooth/SmoothScroll";
import { Fade, Line, Step, type Phase } from "./Step";

const STEPS = ["hero", "tomato", "sauce", "cheese", "fire", "final"] as const;
const CHAPTERS = [
  { index: 1, label: "Tomato" },
  { index: 2, label: "Sauce" },
  { index: 3, label: "Cheese" },
  { index: 4, label: "Fire" },
];

/** Start and end of each text step on the timeline, following the kitchen clip lengths. */
function stepRanges(bounds: number[]): [number, number][] {
  const [k0, k1] = TIMELINE.kitchen;
  const kp = (t: number) => k0 + t * (k1 - k0);
  return [
    [-1, 0.04],
    [0.075, 0.185],
    [kp(0) + 0.004, kp(bounds[1])],
    [kp(bounds[1]) + 0.004, kp(bounds[2])],
    [kp(bounds[2]) + 0.008, TIMELINE.fade2[0] + 0.004],
    [0.905, 2],
  ];
}

/**
 * Where each sound fires on the timeline. Kitchen cues are placed inside their
 * clip (share of the clip) so they land on the on-screen action.
 */
function cuePoints(bounds: number[]): [Cue, number][] {
  const [v0, v1] = TIMELINE.vine;
  const [k0, k1] = TIMELINE.kitchen;
  const inClip = (clip: number, share: number) =>
    k0 + (bounds[clip] + (bounds[clip + 1] - bounds[clip]) * share) * (k1 - k0);
  return [
    ["rustle", v0 + 0.004],
    ["snap", v0 + (v1 - v0) * 0.5],
    ["splash", inClip(0, 0.1)],
    ["cheese", inClip(1, 0.04)],
    ["tiles", inClip(2, 0.06)],
    ["fire", inClip(3, 0.02)],
  ];
}

/** Fire ambience: a whisper on the vine, rising as the oven appears. */
function ambienceAt(p: number, bounds: number[]) {
  const [k0, k1] = TIMELINE.kitchen;
  const ovenStart = k0 + bounds[2] * (k1 - k0);
  if (p < TIMELINE.fade1[1]) return 0.1;
  if (p < ovenStart) return 0.16;
  if (p < TIMELINE.fade2[0]) return 0.16 + 0.4 * smoothstep(range(p, [ovenStart, ovenStart + 0.06]));
  return 0.3;
}

/** Which step the film is at: the last one started, and whether we are still inside it. */
function cursorAt(p: number, ranges: [number, number][]) {
  let index = 0;
  ranges.forEach(([start], i) => {
    if (p >= start) index = i;
  });
  return { index, inside: p < ranges[index][1] };
}

export function ScrollFilm() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const loaderRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const [cursor, setCursor] = useState({ index: 0, inside: true });
  const [intro, setIntro] = useState(false);
  const { engine: sound } = useSound();

  useEffect(() => {
    const section = sectionRef.current!;
    const stage = stageRef.current!;
    const renderer = new Renderer(canvasRef.current!);
    const reduced = prefersReducedMotion();
    const root = document.documentElement;
    const themeMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');

    let dirty = true;
    const store = new FrameStore(
      () => (dirty = true),
      (share) => {
        loaderRef.current?.style.setProperty("--p", share.toFixed(3));
        if (share >= 1) loaderRef.current?.classList.add("is-done");
      },
    );
    store.load();

    const finalImg = new Image();
    finalImg.src = "/images/pizza-hero.webp";
    finalImg.decode().then(() => (dirty = true), () => {});

    const resize = () => {
      renderer.resize(stage.clientWidth, stage.clientHeight);
      dirty = true;
    };
    resize();
    window.addEventListener("resize", resize);

    let progress = -1;
    let lastAmbience = -1;
    let scrollSpeed = 0; // film progress per second, smoothed
    let jumpingUntil = 0;
    // In-page links scroll smoothly for about 1.8 s; keep the effects quiet meanwhile.
    const onLinkClick = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest?.('a[href^="#"]')) jumpingUntil = performance.now() + 2400;
    };
    document.addEventListener("click", onLinkClick, true);
    let last = performance.now();
    let lastKey = "";
    let lastCursor = "";
    let lastBg = "";
    let raf = 0;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;

      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight;
      const target = clamp(-rect.top / (rect.height - vh));
      // A light extra smoothing on top of the inertial scroll gives the film weight.
      const prev = progress;
      progress = progress < 0 || reduced ? target : damp(progress, target, 9, dt);
      if (Math.abs(progress - target) < 0.00002) progress = target;
      const p = progress;

      // Text steps.
      const kitchen = store.sequences.get("2-kitchen");
      const bounds = clipBounds(kitchen);
      const ranges = stepRanges(bounds);

      // Sound: cues fire when scrolling forward past them. A menu-link jump or an
      // extreme fling skips them instead of firing a burst.
      const speed = prev >= 0 && dt > 0 ? (p - prev) / dt : 0;
      scrollSpeed = damp(scrollSpeed, speed, 12, dt);
      if (sound.enabled && prev >= 0) {
        if (p > prev && now > jumpingUntil && scrollSpeed < 1.2) {
          for (const [cue, at] of cuePoints(bounds)) if (prev < at && p >= at) sound.play(cue);
        }
        const amb = rect.bottom < 0 ? 0.14 : ambienceAt(p, bounds);
        if (Math.abs(amb - lastAmbience) > 0.005) {
          lastAmbience = amb;
          sound.setAmbience(amb);
        }
      }
      const c = cursorAt(p, ranges);
      const cKey = `${c.index}-${c.inside}`;
      if (cKey !== lastCursor) {
        lastCursor = cKey;
        setCursor(c);
      }

      // Nav colour: dark on peach/cream, light on green, solid bar after the film.
      const past = rect.bottom < 80;
      root.dataset.navTone = !past && p > TIMELINE.fade2[0] + 0.03 ? "light" : "dark";
      root.dataset.navSolid = String(past);
      root.dataset.filmStarted = String(p > 0.012);

      // Chapter rail fill.
      railRef.current?.style.setProperty("--fill", range(p, [0.075, TIMELINE.fade2[0]]).toFixed(4));
      // Shown from the kitchen on: in the first scene the vine fills the right side.
      railRef.current?.classList.toggle("is-on", p > TIMELINE.fade1[1] - 0.01 && p < TIMELINE.fade2[0] + 0.01);

      // Skip drawing while the film is off screen.
      if (rect.bottom < 0 || rect.top > vh) return;

      // Background colour.
      const [f1a, f1b] = TIMELINE.fade1;
      const [f2a, f2b] = TIMELINE.fade2;
      const greenEnd = f2a + (f2b - f2a) * 0.6;
      let bg = COLORS.peach;
      if (p >= f1a) bg = mixColor(COLORS.peach, COLORS.cream, smoothstep(range(p, TIMELINE.fade1)));
      if (p >= f2a) bg = mixColor(COLORS.cream, COLORS.green, smoothstep(range(p, [f2a, greenEnd])));

      // Layers: vine, kitchen, then the finished pizza.
      const vineT = range(p, TIMELINE.vine);
      const kitchenT = range(p, TIMELINE.kitchen);
      const vineA = 1 - smoothstep(range(p, [f1a, f1a + 0.03]));
      const kitchenA = smoothstep(range(p, [f1b - 0.03, f1b])) * (1 - smoothstep(range(p, [f2a, f2a + (f2b - f2a) * 0.5])));
      const finalA = smoothstep(range(p, [greenEnd, f2b + 0.01]));

      const layers: Layer[] = [];
      const vine = vineA > 0 ? framePair(store.sequences.get("1-vine"), vineT) : null;
      if (vine) layers.push({ ...vine, alpha: vineA, focus: FOCUS["1-vine"], zoom: 1 + 0.045 * smoothstep(range(p, [0, 0.2])) });
      const kit = kitchenA > 0 ? framePair(kitchen, kitchenT) : null;
      if (kit) layers.push({ ...kit, alpha: kitchenA, focus: FOCUS["2-kitchen"], zoom: 1.035 - 0.035 * kitchenT });
      if (finalA > 0 && finalImg.complete && finalImg.naturalWidth) {
        layers.push({ a: finalImg, alpha: finalA, focus: FOCUS.final, inset: true, zoom: 0.94 + 0.06 * smoothstep(range(p, [greenEnd, 1])) });
      }

      const key = layers
        .map((l) => `${l.a.src}|${l.b?.src ?? ""}|${(l.frac ?? 0).toFixed(3)}|${l.alpha.toFixed(3)}|${(l.zoom ?? 1).toFixed(4)}`)
        .join("#") + rgb(bg);
      if (dirty || key !== lastKey) {
        dirty = false;
        lastKey = key;
        renderer.render(bg, layers);
      }

      const bgCss = rgb(bg);
      if (bgCss !== lastBg) {
        lastBg = bgCss;
        stage.style.backgroundColor = bgCss;
        document.body.style.backgroundColor = bgCss;
        themeMeta?.setAttribute("content", bgCss);
      }
    };
    raf = requestAnimationFrame(frame);

    // Let the hero lines rise in once the fonts are ready.
    let introTimer = 0;
    document.fonts.ready.then(() => {
      introTimer = window.setTimeout(() => setIntro(true), 120);
    });

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(introTimer);
      window.removeEventListener("resize", resize);
      document.removeEventListener("click", onLinkClick, true);
      store.dispose();
    };
  }, [sound]);

  const phase = (id: (typeof STEPS)[number]): Phase => {
    const i = STEPS.indexOf(id);
    if (!intro) return "before";
    if (i < cursor.index) return "after";
    if (i > cursor.index) return "before";
    return cursor.inside ? "active" : "after";
  };
  const chapter = cursor.inside ? cursor.index : -1;

  return (
    <section ref={sectionRef} className="film" style={{ height: `${FILM_LENGTH_VH}vh` }} aria-label="How our pizza is made">
      <div ref={stageRef} className="film__stage">
        <canvas ref={canvasRef} className="film__canvas" aria-hidden="true" />

        <Step phase={phase("hero")} className="step--hero">
          <Fade i={0}><p className="eyebrow">Pizzeria Napoletana</p></Fade>
          <h1 className="display">
            <Line i={1}>From the vine</Line>
            <Line i={2}><em>to the fire.</em></Line>
          </h1>
          <Fade i={4}>
            <p className="lede">Wood-fired Neapolitan pizza made from four honest ingredients, and ninety seconds of fire.</p>
          </Fade>
          <Fade i={5} className="actions">
            <a className="btn" href="#menu">See the menu</a>
            <a className="btn btn--ghost" href="#visit">Find us</a>
          </Fade>
        </Step>

        <Step phase={phase("tomato")} className="step--side">
          <Fade i={0}><p className="step-num">01</p></Fade>
          <h2 className="title"><Line i={1}>The tomato</Line></h2>
          <Fade i={3}><p className="lede">San Marzano, ripened on the vine and picked at its peak. Nothing else tastes like summer.</p></Fade>
        </Step>

        <Step phase={phase("sauce")} className="step--column">
          <Fade i={0}><p className="step-num">02</p></Fade>
          <h2 className="title"><Line i={1}>The sauce</Line></h2>
          <Fade i={3}><p className="lede">Crushed by hand with a pinch of sea salt. That is the whole recipe.</p></Fade>
        </Step>

        <Step phase={phase("cheese")} className="step--column">
          <Fade i={0}><p className="step-num">03</p></Fade>
          <h2 className="title"><Line i={1}>Fior di latte</Line><Line i={2}><em>&amp; basil</em></Line></h2>
          <Fade i={3}><p className="lede">Torn, never sliced. Laid on by hand, one piece at a time.</p></Fade>
        </Step>

        <Step phase={phase("fire")} className="step--above">
          <Fade i={0}><p className="step-num">04</p></Fade>
          <h2 className="title"><Line i={1}>The fire</Line></h2>
          <Fade i={3}><p className="lede">Ninety seconds at 485&nbsp;°C in our green-tiled oven, fed with oak.</p></Fade>
        </Step>

        <Step phase={phase("final")} className="step--final">
          <Fade i={0}><p className="eyebrow">Our signature</p></Fade>
          <h2 className="display"><Line i={1}>Margherita.</Line></h2>
          <Fade i={3}><p className="lede">The pizza we are known for. Nothing more, nothing less.</p></Fade>
          <Fade i={4} className="actions">
            <a className="btn btn--light" href="#menu">Order now · €11</a>
          </Fade>
        </Step>

        <div ref={railRef} className="rail" aria-hidden="true">
          <div className="rail__track"><div className="rail__fill" /></div>
          <ol>
            {CHAPTERS.map((c) => (
              <li key={c.index} className={chapter === c.index ? "is-current" : ""}>
                <span className="rail__num">0{c.index}</span>
                <span className="rail__label">{c.label}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="scroll-hint" aria-hidden="true"><span />Scroll</div>
        <div ref={loaderRef} className="loader" aria-hidden="true"><span className="loader__bar" /></div>
      </div>
    </section>
  );
}
