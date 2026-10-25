import { useEffect, useState } from "react";
import { useCart } from "../../cart/CartProvider";
import { formatPrice, type Product } from "../../data/menu";
import { CheckIcon, PlusIcon } from "../icons";
import { Tags } from "./Tags";

export function ProductCard({ product, onOpen }: { product: Product; onOpen: (p: Product) => void }) {
  const { add } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!justAdded) return;
    const t = window.setTimeout(() => setJustAdded(false), 1400);
    return () => clearTimeout(t);
  }, [justAdded]);

  return (
    <article className={`card ${product.round ? "card--round" : ""}`}>
      <button type="button" className="card__open" onClick={() => onOpen(product)} aria-label={`${product.name}, ${formatPrice(product.price)}. View details`}>
        <span className="card__media" aria-hidden="true">
          <span className="card__disc" />
          <img src={product.image} alt="" loading="lazy" decoding="async" width={640} height={640} />
        </span>
        <span className="card__body">
          <Tags tags={product.tags} />
          <span className="card__name">{product.name}</span>
          <span className="card__desc">{product.description}</span>
          <span className="card__price">{formatPrice(product.price)}</span>
        </span>
      </button>
      <button
        type="button"
        className="card__add"
        data-done={justAdded}
        aria-label={`Add ${product.name} to order`}
        onClick={() => {
          add(product.id);
          setJustAdded(true);
        }}
      >
        <PlusIcon className="card__add-plus" />
        <CheckIcon className="card__add-check" />
      </button>
    </article>
  );
}
