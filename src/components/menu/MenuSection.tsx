import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CATEGORIES, DELIVERY, PRODUCTS, formatPrice, type CategoryId, type Product } from "../../data/menu";
import { scrollToElement } from "../../smooth/SmoothScroll";
import { BikeIcon, ClockIcon, StoreIcon } from "../icons";
import { Reveal, RevealLine, slot } from "../Reveal";
import { ProductCard } from "./ProductCard";
import { ProductSheet } from "./ProductSheet";

const TABS_OFFSET = 140; // fixed nav + sticky tabs

export function MenuSection() {
  const [active, setActive] = useState<CategoryId>(CATEGORIES[0].id);
  const [selected, setSelected] = useState<Product | null>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);

  // Scroll spy: the category whose heading last passed under the tabs is active.
  useEffect(() => {
    const groups = CATEGORIES.map((c) => document.getElementById(`cat-${c.id}`)).filter(Boolean) as HTMLElement[];
    let raf = 0;
    const update = () => {
      raf = 0;
      let current = CATEGORIES[0].id;
      for (const g of groups) if (g.getBoundingClientRect().top <= TABS_OFFSET + 40) current = g.dataset.cat as CategoryId;
      setActive(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Slide the pill under the active tab, and keep that tab in view on narrow screens.
  useLayoutEffect(() => {
    const tabs = tabsRef.current;
    const tab = tabs?.querySelector<HTMLElement>(`[data-cat="${active}"]`);
    const pill = indicatorRef.current;
    if (!tabs || !tab || !pill) return;
    pill.style.width = `${tab.offsetWidth}px`;
    pill.style.transform = `translateX(${tab.offsetLeft}px)`;
    const target = tab.offsetLeft - (tabs.clientWidth - tab.offsetWidth) / 2;
    tabs.scrollTo({ left: target, behavior: "smooth" });
  }, [active]);

  useEffect(() => {
    const onResize = () => {
      const tab = tabsRef.current?.querySelector<HTMLElement>(`[data-cat="${active}"]`);
      if (tab && indicatorRef.current) {
        indicatorRef.current.style.width = `${tab.offsetWidth}px`;
        indicatorRef.current.style.transform = `translateX(${tab.offsetLeft}px)`;
      }
    };
    window.addEventListener("resize", onResize);
    document.fonts.ready.then(onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [active]);

  return (
    <section className="menu" id="menu" aria-labelledby="menu-title">
      <div className="wrap">
        <Reveal as="header" className="menu__head">
          <div>
            <p className="eyebrow rv" style={slot(0)}>La carta</p>
            <h2 className="title-lg" id="menu-title">
              <RevealLine i={1}>Order from</RevealLine>
              <RevealLine i={2}><em>the fire.</em></RevealLine>
            </h2>
          </div>
          <ul className="menu__facts">
            <li className="rv" style={slot(2)}><BikeIcon /><span><strong>Delivery</strong> {DELIVERY.minutes}</span></li>
            <li className="rv" style={slot(3)}><StoreIcon /><span><strong>Pickup</strong> {DELIVERY.pickupMinutes}</span></li>
            <li className="rv" style={slot(4)}><ClockIcon /><span><strong>Free delivery</strong> over {formatPrice(DELIVERY.freeFrom)}</span></li>
          </ul>
        </Reveal>
      </div>

      <div className="menu__tabs-bar">
        <div className="wrap">
          <div className="menu__tabs" ref={tabsRef} role="tablist" aria-label="Menu categories">
            <span className="menu__tabs-pill" ref={indicatorRef} aria-hidden="true" />
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={active === c.id}
                data-cat={c.id}
                onClick={() => {
                  const el = document.getElementById(`cat-${c.id}`);
                  if (el) scrollToElement(el, TABS_OFFSET);
                }}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="wrap">
        {CATEGORIES.map((c) => {
          const items = PRODUCTS.filter((p) => p.category === c.id);
          return (
            <section key={c.id} id={`cat-${c.id}`} data-cat={c.id} className="menu__group" aria-labelledby={`cat-${c.id}-title`}>
              <header className="menu__group-head">
                <h3 id={`cat-${c.id}-title`}>{c.name}</h3>
                <p>{c.note}</p>
                <span className="menu__count">{items.length}</span>
              </header>
              <Reveal className="menu__grid">
                {items.map((p, i) => (
                  <div key={p.id} className="rv" style={slot(i)}>
                    <ProductCard product={p} onOpen={setSelected} />
                  </div>
                ))}
              </Reveal>
            </section>
          );
        })}
      </div>

      <ProductSheet product={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
