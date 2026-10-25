import { useEffect, useState } from "react";
import { unitPrice, useCart } from "../../cart/CartProvider";
import { EXTRAS, formatPrice, type Product } from "../../data/menu";
import { CloseIcon, MinusIcon, PlusIcon } from "../icons";
import { useDialog, usePresence } from "../overlay";
import { Tags } from "./Tags";

/** Product details: big photo, extras, quantity, add to order. */
export function ProductSheet({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const open = product !== null;
  const { mounted, shown } = usePresence(open);
  // Wait until the panel is in the DOM so focus can move into it.
  const ref = useDialog(open && mounted, onClose);
  const { add } = useCart();
  // Keep showing the last product while the sheet animates out.
  const [current, setCurrent] = useState<Product | null>(product);
  const [extras, setExtras] = useState<string[]>([]);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (product) {
      setCurrent(product);
      setExtras([]);
      setQty(1);
    }
  }, [product]);

  if (!mounted || !current) return null;
  const price = unitPrice(current, extras) * qty;
  const toggle = (id: string) => setExtras((xs) => (xs.includes(id) ? xs.filter((x) => x !== id) : [...xs, id]));

  return (
    <div className="sheet" data-shown={shown}>
      <div className="sheet__backdrop" onClick={onClose} />
      <div ref={ref} className="sheet__panel" role="dialog" aria-modal="true" aria-labelledby="sheet-title" data-lenis-prevent>
        <button type="button" className="icon-btn sheet__close" onClick={onClose} aria-label="Close">
          <CloseIcon />
        </button>
        <div className={`sheet__media ${current.round ? "is-round" : ""}`}>
          <span className="sheet__disc" />
          <img src={current.image} alt={current.name} width={640} height={640} />
        </div>
        <div className="sheet__body">
          <Tags tags={current.tags} />
          <h2 id="sheet-title" className="sheet__title">{current.name}</h2>
          <p className="sheet__desc">{current.description}</p>
          <p className="sheet__base">{formatPrice(current.price)}</p>

          {current.extras && current.extras.length > 0 && (
            <fieldset className="extras">
              <legend>Make it yours</legend>
              {current.extras.map((id) => {
                const extra = EXTRAS[id];
                const checked = extras.includes(id);
                return (
                  <label key={id} className="extra" data-checked={checked}>
                    <input type="checkbox" checked={checked} onChange={() => toggle(id)} />
                    <span className="extra__box" aria-hidden="true" />
                    <span className="extra__name">{extra.name}</span>
                    <span className="extra__price">+{formatPrice(extra.price)}</span>
                  </label>
                );
              })}
            </fieldset>
          )}

          <div className="sheet__actions">
            <div className="stepper" role="group" aria-label="Quantity">
              <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="One less" disabled={qty <= 1}>
                <MinusIcon width={16} height={16} />
              </button>
              <output aria-live="polite">{qty}</output>
              <button type="button" onClick={() => setQty((q) => Math.min(20, q + 1))} aria-label="One more">
                <PlusIcon width={16} height={16} />
              </button>
            </div>
            <button
              type="button"
              className="btn btn--accent sheet__add"
              data-autofocus
              onClick={() => {
                add(current.id, extras, qty);
                onClose();
              }}
            >
              <span>Add<span className="hide-xs"> to order</span></span>
              <span className="sheet__add-price">{formatPrice(price)}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
