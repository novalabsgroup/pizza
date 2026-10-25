import { CONTACT } from "../data/menu";
import { hoursSummary } from "../data/hours";
import { scrollToElement } from "../smooth/SmoothScroll";
import { ArrowUpIcon } from "./icons";

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer__cols">
          <div>
            <h3>Find us</h3>
            <p>{CONTACT.address.map((l) => <span key={l} className="block">{l}</span>)}</p>
          </div>
          <div>
            <h3>Hours</h3>
            <p>
              {hoursSummary().map((line) => (
                <span key={line} className="block">{line}</span>
              ))}
            </p>
          </div>
          <div>
            <h3>Contact</h3>
            <p>
              <a className="block" href={CONTACT.phoneHref}>{CONTACT.phone}</a>
              <a className="block" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
            </p>
          </div>
          <div>
            <h3>Follow</h3>
            <p><a className="block" href={CONTACT.instagram} target="_blank" rel="noopener noreferrer">Instagram</a></p>
          </div>
        </div>
        <p className="footer__mark" aria-hidden="true">Forno<em>Verde</em></p>
        <div className="footer__bottom">
          <span>© 2026 Forno Verde. Made with fire.</span>
          <span>Prices include VAT.</span>
          <button type="button" className="footer__top" onClick={() => scrollToElement(document.body, 0)}>
            Back to top <ArrowUpIcon width={16} height={16} />
          </button>
        </div>
      </div>
    </footer>
  );
}
