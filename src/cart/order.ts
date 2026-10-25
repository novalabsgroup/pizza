import { CONTACT, EXTRAS, formatPrice, productById } from "../data/menu";
import { unitPrice, type Line, type Mode } from "./CartProvider";

export interface Customer {
  name: string;
  phone: string;
  address: string;
  when: string;
}

/** The order as a readable WhatsApp message for the restaurant. */
export function orderMessage(args: {
  lines: Line[];
  mode: Mode;
  note: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  customer: Customer;
}) {
  const { lines, mode, note, subtotal, deliveryFee, total, customer } = args;
  const rows = lines.flatMap((line) => {
    const p = productById(line.productId);
    if (!p) return [];
    const extras = line.extras.map((id) => EXTRAS[id]?.name).filter(Boolean);
    return [
      `• ${line.qty} × ${p.name} — ${formatPrice(unitPrice(p, line.extras) * line.qty)}`,
      ...(extras.length ? [`   + ${extras.join(", ")}`] : []),
    ];
  });
  return [
    `New order — ${mode === "delivery" ? "Delivery" : "Pickup"}`,
    "",
    ...rows,
    "",
    `Subtotal: ${formatPrice(subtotal)}`,
    ...(mode === "delivery" ? [`Delivery: ${deliveryFee ? formatPrice(deliveryFee) : "Free"}`] : []),
    `Total: ${formatPrice(total)}`,
    "",
    `Name: ${customer.name}`,
    `Phone: ${customer.phone}`,
    ...(mode === "delivery" ? [`Address: ${customer.address}`] : []),
    `When: ${customer.when}`,
    ...(note.trim() ? ["", `Notes: ${note.trim()}`] : []),
  ].join("\n");
}

export const whatsappUrl = (text: string) => `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;
