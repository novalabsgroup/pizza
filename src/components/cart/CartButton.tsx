import { useCart } from "../../cart/CartProvider";
import { BagIcon } from "../icons";

/** Nav bag with a count badge that pops whenever something is added. */
export function CartButton() {
  const { count, setOpen, addedAt } = useCart();
  return (
    <button
      type="button"
      className="cart-btn"
      onClick={() => setOpen(true)}
      aria-label={count ? `Open your order, ${count} item${count === 1 ? "" : "s"}` : "Open your order"}
    >
      <BagIcon />
      {count > 0 && (
        <span key={addedAt} className="cart-btn__badge" aria-hidden="true">
          {count}
        </span>
      )}
    </button>
  );
}
