import { useEffect, useState } from "react";
import { useCart } from "../../cart/CartProvider";
import { CheckIcon } from "../icons";

/** Small confirmation after adding something, with a shortcut to the order. */
export function CartToast() {
  const { addedAt, lastAdded, setOpen, open } = useCart();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!addedAt) return;
    setVisible(true);
    const t = window.setTimeout(() => setVisible(false), 2800);
    return () => clearTimeout(t);
  }, [addedAt]);

  useEffect(() => {
    if (open) setVisible(false);
  }, [open]);

  return (
    <div className="toast" data-shown={visible} role="status" aria-live="polite">
      {lastAdded && (
        <>
          <span className="toast__icon"><CheckIcon width={16} height={16} /></span>
          <span className="toast__text"><strong>{lastAdded}</strong> added</span>
          <button type="button" className="toast__action" onClick={() => setOpen(true)} tabIndex={visible ? 0 : -1}>
            View order
          </button>
        </>
      )}
    </div>
  );
}
