import { useEffect, useState, type FormEvent } from "react";
import { unitPrice, useCart } from "../../cart/CartProvider";
import { orderMessage, whatsappUrl, type Customer } from "../../cart/order";
import { DELIVERY, EXTRAS, PRODUCTS, formatPrice, productById } from "../../data/menu";
import { scrollToElement } from "../../smooth/SmoothScroll";
import { BackIcon, BikeIcon, ChatIcon, CheckIcon, CloseIcon, MinusIcon, PlusIcon, StoreIcon } from "../icons";
import { useDialog, usePresence } from "../overlay";

type Step = "order" | "details" | "sent";
const EMPTY: Customer = { name: "", phone: "", address: "", when: "As soon as possible" };

export function CartDrawer() {
  const cart = useCart();
  const { open, setOpen } = cart;
  const close = () => setOpen(false);
  const { mounted, shown } = usePresence(open, 480);
  const ref = useDialog(open && mounted, close);
  const [step, setStep] = useState<Step>("order");
  const [customer, setCustomer] = useState<Customer>(EMPTY);
  const [later, setLater] = useState(false);

  // Each time the drawer opens on a fresh order, start from the order list.
  useEffect(() => {
    if (open && step === "sent" && cart.count > 0) setStep("order");
    if (!open && step === "details") setStep("order");
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!mounted) return null;
  const empty = cart.count === 0 && step !== "sent";
  const progress = Math.min(1, cart.subtotal / DELIVERY.freeFrom);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const text = orderMessage({ ...cart, customer });
    window.open(whatsappUrl(text), "_blank", "noopener");
    setStep("sent");
  };

  return (
    <div className="drawer" data-shown={shown}>
      <div className="drawer__backdrop" onClick={close} />
      <div ref={ref} className="drawer__panel" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
        <header className="drawer__head">
          {step === "details" ? (
            <button type="button" className="icon-btn" onClick={() => setStep("order")} aria-label="Back to your order">
              <BackIcon />
            </button>
          ) : null}
          <h2 id="drawer-title">
            {step === "details" ? "Your details" : step === "sent" ? "Order sent" : "Your order"}
            {step === "order" && cart.count > 0 && <span className="drawer__count">{cart.count}</span>}
          </h2>
          <button type="button" className="icon-btn" onClick={close} aria-label="Close">
            <CloseIcon />
          </button>
        </header>

        {empty && (
          <div className="drawer__empty">
            <img src={PRODUCTS[0].image} alt="" width={180} height={180} />
            <h3>Your order is empty</h3>
            <p>Pick a pizza or two. Everything leaves the oven in ninety seconds.</p>
            <button
              type="button"
              className="btn"
              onClick={() => {
                close();
                const menu = document.getElementById("menu");
                if (menu) window.setTimeout(() => scrollToElement(menu, 0), 350);
              }}
            >
              Browse the menu
            </button>
          </div>
        )}

        {!empty && step === "order" && (
          <>
            <div className="drawer__scroll" data-lenis-prevent>
              <div className="segmented" role="radiogroup" aria-label="Delivery or pickup">
                <span className="segmented__pill" data-pos={cart.mode} aria-hidden="true" />
                <button type="button" role="radio" aria-checked={cart.mode === "delivery"} onClick={() => cart.setMode("delivery")}>
                  <BikeIcon width={18} height={18} /> Delivery <small>{DELIVERY.minutes}</small>
                </button>
                <button type="button" role="radio" aria-checked={cart.mode === "pickup"} onClick={() => cart.setMode("pickup")}>
                  <StoreIcon width={18} height={18} /> Pickup <small>{DELIVERY.pickupMinutes}</small>
                </button>
              </div>

              {cart.mode === "delivery" && (
                <div className="free">
                  <p>
                    {cart.toFreeDelivery > 0 ? (
                      <>Add <strong>{formatPrice(cart.toFreeDelivery)}</strong> more for free delivery</>
                    ) : (
                      <><CheckIcon width={16} height={16} /> Free delivery unlocked</>
                    )}
                  </p>
                  <span className="free__track"><span className="free__fill" style={{ transform: `scaleX(${progress})` }} /></span>
                </div>
              )}

              <ul className="lines">
                {cart.lines.map((line) => {
                  const p = productById(line.productId);
                  if (!p) return null;
                  return (
                    <li key={line.key} className="line-item">
                      <img src={p.image} alt="" width={72} height={72} />
                      <div className="line-item__info">
                        <p className="line-item__name">{p.name}</p>
                        {line.extras.length > 0 && (
                          <p className="line-item__extras">+ {line.extras.map((id) => EXTRAS[id]?.name).join(", ")}</p>
                        )}
                        <div className="stepper stepper--small" role="group" aria-label={`${p.name} quantity`}>
                          <button type="button" onClick={() => cart.setQty(line.key, line.qty - 1)} aria-label={line.qty === 1 ? `Remove ${p.name}` : "One less"}>
                            <MinusIcon width={14} height={14} />
                          </button>
                          <output>{line.qty}</output>
                          <button type="button" onClick={() => cart.setQty(line.key, line.qty + 1)} aria-label="One more">
                            <PlusIcon width={14} height={14} />
                          </button>
                        </div>
                      </div>
                      <p className="line-item__price">{formatPrice(unitPrice(p, line.extras) * line.qty)}</p>
                    </li>
                  );
                })}
              </ul>

              <label className="field">
                <span>Notes for the kitchen</span>
                <textarea rows={2} value={cart.note} placeholder="Allergies, extra crispy, ring the bell twice…" onChange={(e) => cart.setNote(e.target.value)} />
              </label>
            </div>

            <footer className="drawer__foot">
              <dl className="totals">
                <div><dt>Subtotal</dt><dd>{formatPrice(cart.subtotal)}</dd></div>
                {cart.mode === "delivery" && (
                  <div><dt>Delivery</dt><dd>{cart.deliveryFee ? formatPrice(cart.deliveryFee) : "Free"}</dd></div>
                )}
                <div className="totals__total"><dt>Total</dt><dd>{formatPrice(cart.total)}</dd></div>
              </dl>
              <button type="button" className="btn btn--accent btn--block" onClick={() => setStep("details")}>
                <span>Checkout</span>
                <span>{formatPrice(cart.total)}</span>
              </button>
            </footer>
          </>
        )}

        {!empty && step === "details" && (
          <form className="drawer__form" onSubmit={submit}>
            <div className="drawer__scroll" data-lenis-prevent>
              <label className="field">
                <span>Name</span>
                <input required autoComplete="name" value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} data-autofocus />
              </label>
              <label className="field">
                <span>Phone</span>
                <input required type="tel" autoComplete="tel" inputMode="tel" pattern="[0-9+ ()-]{6,}" value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} />
              </label>
              {cart.mode === "delivery" && (
                <label className="field">
                  <span>Delivery address</span>
                  <textarea required rows={2} autoComplete="street-address" value={customer.address} onChange={(e) => setCustomer({ ...customer, address: e.target.value })} />
                </label>
              )}
              <fieldset className="field">
                <legend>When</legend>
                <div className="choice">
                  <button type="button" aria-pressed={!later} onClick={() => { setLater(false); setCustomer({ ...customer, when: "As soon as possible" }); }}>
                    As soon as possible
                  </button>
                  <button type="button" aria-pressed={later} onClick={() => { setLater(true); setCustomer({ ...customer, when: "" }); }}>
                    Later today
                  </button>
                </div>
                {later && (
                  <input type="time" required aria-label="Time" value={customer.when} onChange={(e) => setCustomer({ ...customer, when: e.target.value })} />
                )}
              </fieldset>
              <p className="drawer__hint">
                Your order opens in WhatsApp, ready to send. We confirm every order there within a few minutes. Payment is by card or cash on {cart.mode === "delivery" ? "delivery" : "pickup"}.
              </p>
            </div>
            <footer className="drawer__foot">
              <dl className="totals">
                <div className="totals__total"><dt>Total</dt><dd>{formatPrice(cart.total)}</dd></div>
              </dl>
              <button type="submit" className="btn btn--accent btn--block">
                <span className="btn__icon"><ChatIcon width={18} height={18} /> Send order via WhatsApp</span>
              </button>
            </footer>
          </form>
        )}

        {step === "sent" && (
          <div className="drawer__sent">
            <span className="drawer__sent-icon"><CheckIcon width={28} height={28} /></span>
            <h3>Almost there</h3>
            <p>Press send in WhatsApp and we will confirm your order and the time in a few minutes.</p>
            <button
              type="button"
              className="btn"
              onClick={() => {
                cart.clear();
                setCustomer(EMPTY);
                setStep("order");
                close();
              }}
            >
              Done, clear my order
            </button>
            <button type="button" className="link-btn" onClick={() => setStep("details")}>
              WhatsApp did not open? Try again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
