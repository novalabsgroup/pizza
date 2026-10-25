import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from "react";
import { DELIVERY, EXTRAS, productById, type Product } from "../data/menu";

export type Mode = "delivery" | "pickup";

export interface Line {
  /** Product id + chosen extras, so the same pizza with different extras is a separate line. */
  key: string;
  productId: string;
  extras: string[];
  qty: number;
}

interface State {
  lines: Line[];
  mode: Mode;
  note: string;
}

type Action =
  | { type: "add"; productId: string; extras: string[]; qty: number }
  | { type: "qty"; key: string; qty: number }
  | { type: "remove"; key: string }
  | { type: "mode"; mode: Mode }
  | { type: "note"; note: string }
  | { type: "clear" };

const STORAGE_KEY = "fv-cart";
const lineKey = (productId: string, extras: string[]) => [productId, ...[...extras].sort()].join("+");

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "add": {
      const key = lineKey(action.productId, action.extras);
      const existing = state.lines.find((l) => l.key === key);
      const lines = existing
        ? state.lines.map((l) => (l.key === key ? { ...l, qty: Math.min(20, l.qty + action.qty) } : l))
        : [...state.lines, { key, productId: action.productId, extras: [...action.extras].sort(), qty: action.qty }];
      return { ...state, lines };
    }
    case "qty":
      return {
        ...state,
        lines:
          action.qty <= 0
            ? state.lines.filter((l) => l.key !== action.key)
            : state.lines.map((l) => (l.key === action.key ? { ...l, qty: Math.min(20, action.qty) } : l)),
      };
    case "remove":
      return { ...state, lines: state.lines.filter((l) => l.key !== action.key) };
    case "mode":
      return { ...state, mode: action.mode };
    case "note":
      return { ...state, note: action.note };
    case "clear":
      return { ...state, lines: [], note: "" };
  }
}

function load(): State {
  const empty: State = { lines: [], mode: "delivery", note: "" };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as State | null;
    if (!saved || !Array.isArray(saved.lines)) return empty;
    // Drop anything that no longer exists on the menu.
    const lines = saved.lines.filter((l) => productById(l.productId) && l.extras.every((e) => EXTRAS[e]));
    return { lines, mode: saved.mode === "pickup" ? "pickup" : "delivery", note: saved.note ?? "" };
  } catch {
    return empty;
  }
}

export const unitPrice = (product: Product, extras: string[]) =>
  product.price + extras.reduce((sum, id) => sum + (EXTRAS[id]?.price ?? 0), 0);

export interface CartApi extends State {
  count: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
  /** How much more to spend for free delivery (0 once reached or on pickup). */
  toFreeDelivery: number;
  open: boolean;
  setOpen: (open: boolean) => void;
  add: (productId: string, extras?: string[], qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  setMode: (mode: Mode) => void;
  setNote: (note: string) => void;
  clear: () => void;
  /** Bumps on every add, so the cart button can animate. */
  addedAt: number;
  lastAdded: string | null;
}

const CartContext = createContext<CartApi | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  const [open, setOpen] = useState(false);
  const [added, setAdded] = useState<{ at: number; name: string | null }>({ at: 0, name: null });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Private mode: the order just is not remembered.
    }
  }, [state]);

  const add = useCallback((productId: string, extras: string[] = [], qty = 1) => {
    dispatch({ type: "add", productId, extras, qty });
    setAdded({ at: Date.now(), name: productById(productId)?.name ?? null });
  }, []);
  const setQty = useCallback((key: string, qty: number) => dispatch({ type: "qty", key, qty }), []);
  const remove = useCallback((key: string) => dispatch({ type: "remove", key }), []);
  const setMode = useCallback((mode: Mode) => dispatch({ type: "mode", mode }), []);
  const setNote = useCallback((note: string) => dispatch({ type: "note", note }), []);
  const clear = useCallback(() => dispatch({ type: "clear" }), []);

  const value = useMemo<CartApi>(() => {
    let count = 0;
    let subtotal = 0;
    for (const line of state.lines) {
      const product = productById(line.productId);
      if (!product) continue;
      count += line.qty;
      subtotal += unitPrice(product, line.extras) * line.qty;
    }
    const delivery = state.mode === "delivery" && count > 0;
    const free = subtotal >= DELIVERY.freeFrom;
    const deliveryFee = delivery && !free ? DELIVERY.fee : 0;
    return {
      ...state,
      count,
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      toFreeDelivery: delivery && !free ? DELIVERY.freeFrom - subtotal : 0,
      open,
      setOpen,
      add,
      setQty,
      remove,
      setMode,
      setNote,
      clear,
      addedAt: added.at,
      lastAdded: added.name,
    };
  }, [state, open, added, add, setQty, remove, setMode, setNote, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
