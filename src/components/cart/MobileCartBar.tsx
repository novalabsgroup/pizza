import { useCart } from "../../cart/CartProvider";
import { formatPrice } from "../../data/menu";
import { BagIcon } from "../icons";

/** Phones: a bar pinned to the bottom once there is something in the order. */
export function MobileCartBar() {
  const { count, total, setOpen, open } = useCart();
  return (
    <div className="cart-bar" data-shown={count > 0 && !open}>
      <button type="button" className="cart-bar__btn" onClick={() => setOpen(true)} tabIndex={count > 0 ? 0 : -1}>
        <span className="cart-bar__count"><BagIcon width={18} height={18} />{count}</span>
        <span>View order</span>
        <span className="cart-bar__total">{formatPrice(total)}</span>
      </button>
    </div>
  );
}
