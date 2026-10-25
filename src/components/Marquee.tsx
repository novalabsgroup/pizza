const WORDS = ["San Marzano", "Fior di latte", "Fresh basil", "Oak fire", "48-hour dough", "Ninety seconds"];

/** Endless band of ingredients between the film and the menu. */
export function Marquee() {
  const row = (hidden: boolean) => (
    <span className="marquee__row" aria-hidden={hidden}>
      {WORDS.map((w) => (
        <span key={w} className="marquee__item">
          {w}
          <span className="marquee__dot" aria-hidden="true">✦</span>
        </span>
      ))}
    </span>
  );
  return (
    <div className="marquee" role="presentation">
      <div className="marquee__track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
