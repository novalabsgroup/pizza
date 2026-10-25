import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../smooth/SmoothScroll";
import { Reveal, RevealLine, slot } from "./Reveal";

const PILLARS = [
  {
    n: "01",
    title: "The dough",
    text: "Flour, water, salt and a pinch of yeast, left to rest for 48 hours. Slow fermentation is what makes the crust light and easy to digest.",
    image: "/images/story/dough.webp",
    alt: "A ripe tomato falling toward a round of raw pizza dough",
    focus: "50% 78%",
  },
  {
    n: "02",
    title: "The tomato",
    text: "San Marzano tomatoes from a single farm, ripened on the vine and crushed by hand. A pinch of salt, nothing else.",
    image: "/images/story/tomatoes.webp",
    alt: "A ripe tomato hanging on the vine",
  },
  {
    n: "03",
    title: "The fire",
    text: "An oven built tile by green tile, fed with oak. At 485 °C a pizza bakes in ninety seconds and the crust blisters into leopard spots.",
    image: "/images/story/fire.webp",
    alt: "Our green-tiled oven with a baked margherita on the peel",
  },
];

const STATS = [
  { value: 48, suffix: "h", label: "Dough fermentation" },
  { value: 485, suffix: "°C", label: "Oven temperature" },
  { value: 90, suffix: "s", label: "Baking time" },
  { value: 4, suffix: "", label: "Ingredients in a Margherita" },
];

/** Counts up from zero the first time it scrolls into view. */
function CountUp({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(prefersReducedMotion() ? value : 0);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (t: number) => {
        const k = Math.min(1, (t - start) / 1600);
        setShown(Math.round(value * (1 - Math.pow(1 - k, 4))));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, [value]);
  return (
    <dt ref={ref}>
      {shown}
      <span>{suffix}</span>
    </dt>
  );
}

export function About() {
  return (
    <section className="about" id="story" aria-labelledby="story-title">
      <div className="wrap">
        <Reveal as="header" className="about__head">
          <div>
            <p className="eyebrow rv" style={slot(0)}>Our story</p>
            <h2 className="title-xl" id="story-title">
              <RevealLine i={1}>Four ingredients.</RevealLine>
              <RevealLine i={2}><em>No shortcuts.</em></RevealLine>
            </h2>
          </div>
          <p className="body about__intro rv" style={slot(3)}>
            We opened Forno Verde with one rule: if an ingredient does not make the pizza better, it does not go on the
            pizza. Everything else is patience, good produce and a very hot oven.
          </p>
        </Reveal>

        <div className="pillars">
          {PILLARS.map((p, i) => (
            <Reveal key={p.n} as="article" className="pillar">
              <figure className="pillar__media">
                <img src={p.image} alt={p.alt} loading="lazy" width={960} height={1200} style={{ objectPosition: p.focus ?? "50% 50%" }} />
              </figure>
              <p className="pillar__n rv" style={slot(i + 1)}>{p.n}</p>
              <h3 className="pillar__title rv" style={slot(i + 2)}>{p.title}</h3>
              <p className="pillar__text rv" style={slot(i + 3)}>{p.text}</p>
            </Reveal>
          ))}
        </div>

        <Reveal as="dl" className="stats">
          {STATS.map((s, i) => (
            <div key={s.label} className="rv" style={slot(i)}>
              <CountUp value={s.value} suffix={s.suffix} />
              <dd>{s.label}</dd>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
