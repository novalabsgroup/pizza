import { CartButton } from "./cart/CartButton";
import { SoundToggle } from "./SoundToggle";

export function Nav() {
  return (
    <header className="nav">
      <a className="logo" href="#top" aria-label="Forno Verde home">
        Forno<span>Verde</span>
      </a>
      <nav className="nav__links" aria-label="Main">
        <a href="#menu">Menu</a>
        <a href="#story">Story</a>
        <a href="#visit">Visit</a>
      </nav>
      <SoundToggle />
      <CartButton />
      <a className="btn btn--small nav__cta" href="#visit" aria-label="Book a table">
        <span className="nav__cta-long">Book a table</span>
        <span className="nav__cta-short">Book</span>
      </a>
    </header>
  );
}
