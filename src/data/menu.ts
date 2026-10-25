export type CategoryId = "rosse" | "bianche" | "antipasti" | "dolci" | "bevande";
export type Tag = "signature" | "new" | "vegetarian" | "vegan" | "spicy";

export interface Category {
  id: CategoryId;
  name: string;
  note: string;
}

export interface Extra {
  id: string;
  name: string;
  price: number;
}

export interface Product {
  id: string;
  category: CategoryId;
  name: string;
  description: string;
  price: number;
  image: string;
  tags: Tag[];
  /** Pizzas are shot top-down and turn on hover; the rest are plated. */
  round?: boolean;
  extras?: string[];
}

export const CURRENCY = "EUR";
export const LOCALE = "en-IE";

export const CATEGORIES: Category[] = [
  { id: "rosse", name: "Pizze Rosse", note: "With San Marzano tomato" },
  { id: "bianche", name: "Pizze Bianche", note: "No tomato, all fior di latte" },
  { id: "antipasti", name: "Antipasti", note: "To start or to share" },
  { id: "dolci", name: "Dolci", note: "Something sweet" },
  { id: "bevande", name: "Bevande", note: "To drink" },
];

export const EXTRAS: Record<string, Extra> = {
  burrata: { id: "burrata", name: "Burrata", price: 3.5 },
  nduja: { id: "nduja", name: "Spicy 'nduja", price: 2.5 },
  prosciutto: { id: "prosciutto", name: "Prosciutto crudo", price: 3.5 },
  cheese: { id: "cheese", name: "Extra fior di latte", price: 1.5 },
  oil: { id: "oil", name: "Chilli oil", price: 0.5 },
  gelato: { id: "gelato", name: "Extra scoop of gelato", price: 2 },
};

const PIZZA_EXTRAS = ["burrata", "nduja", "prosciutto", "cheese", "oil"];

export const PRODUCTS: Product[] = [
  {
    id: "margherita",
    category: "rosse",
    name: "Margherita",
    description: "San Marzano tomato, fior di latte, fresh basil, extra virgin olive oil.",
    price: 11,
    image: "/images/menu/margherita.webp",
    tags: ["signature", "vegetarian"],
    round: true,
    extras: PIZZA_EXTRAS,
  },
  {
    id: "marinara",
    category: "rosse",
    name: "Marinara",
    description: "Tomato, garlic, oregano, olive oil. The original Neapolitan pizza, no cheese.",
    price: 9,
    image: "/images/menu/marinara.webp",
    tags: ["vegan"],
    round: true,
    extras: PIZZA_EXTRAS,
  },
  {
    id: "diavola",
    category: "rosse",
    name: "Diavola",
    description: "Tomato, fior di latte, spicy salami, a drizzle of chilli honey.",
    price: 13,
    image: "/images/menu/diavola.webp",
    tags: ["spicy"],
    round: true,
    extras: PIZZA_EXTRAS,
  },
  {
    id: "bufala",
    category: "rosse",
    name: "Bufala",
    description: "Tomato, buffalo mozzarella added after baking, cherry tomatoes, basil.",
    price: 14,
    image: "/images/menu/bufala.webp",
    tags: ["vegetarian"],
    round: true,
    extras: PIZZA_EXTRAS,
  },
  {
    id: "capricciosa",
    category: "rosse",
    name: "Capricciosa",
    description: "Tomato, fior di latte, cooked ham, mushrooms, artichokes, black olives.",
    price: 15,
    image: "/images/menu/capricciosa.webp",
    tags: [],
    round: true,
    extras: PIZZA_EXTRAS,
  },
  {
    id: "verde",
    category: "bianche",
    name: "Verde",
    description: "Basil pesto, fior di latte, courgette ribbons, lemon zest, toasted pine nuts.",
    price: 13,
    image: "/images/menu/verde.webp",
    tags: ["vegetarian"],
    round: true,
    extras: PIZZA_EXTRAS,
  },
  {
    id: "funghi-salsiccia",
    category: "bianche",
    name: "Funghi e Salsiccia",
    description: "Fior di latte, roasted mushrooms, fennel sausage, shaved parmesan, thyme.",
    price: 14,
    image: "/images/menu/funghi-salsiccia.webp",
    tags: [],
    round: true,
    extras: PIZZA_EXTRAS,
  },
  {
    id: "mortadella",
    category: "bianche",
    name: "Mortadella e Pistacchio",
    description: "Fior di latte, mortadella, a whole burrata, pistachio crumb.",
    price: 16,
    image: "/images/menu/mortadella.webp",
    tags: ["new"],
    round: true,
    extras: PIZZA_EXTRAS,
  },
  {
    id: "burrata",
    category: "antipasti",
    name: "Burrata",
    description: "Creamy burrata, heirloom tomatoes, basil oil, sourdough crisps.",
    price: 10,
    image: "/images/menu/burrata.webp",
    tags: ["vegetarian"],
  },
  {
    id: "arancini",
    category: "antipasti",
    name: "Arancini",
    description: "Three saffron risotto balls with a melting mozzarella heart, tomato sauce.",
    price: 8,
    image: "/images/menu/arancini.webp",
    tags: ["vegetarian"],
  },
  {
    id: "garlic-bread",
    category: "antipasti",
    name: "Garlic Pizza Bread",
    description: "Wood-fired dough, garlic butter, rosemary, sea salt.",
    price: 6,
    image: "/images/menu/garlic-bread.webp",
    tags: ["vegetarian"],
  },
  {
    id: "tiramisu",
    category: "dolci",
    name: "Tiramisù",
    description: "Espresso-soaked savoiardi, mascarpone cream, cocoa. Made every morning.",
    price: 7,
    image: "/images/menu/tiramisu.webp",
    tags: ["signature", "vegetarian"],
  },
  {
    id: "pizzetta-dolce",
    category: "dolci",
    name: "Pizzetta Dolce",
    description: "Fried dough, chocolate hazelnut cream, toasted hazelnuts, icing sugar.",
    price: 8,
    image: "/images/menu/pizzetta-dolce.webp",
    tags: ["vegetarian"],
  },
  {
    id: "affogato",
    category: "dolci",
    name: "Affogato",
    description: "Vanilla gelato drowned in a hot espresso.",
    price: 6,
    image: "/images/menu/affogato.webp",
    tags: ["vegetarian"],
    extras: ["gelato"],
  },
  {
    id: "lemonade",
    category: "bevande",
    name: "House Lemonade",
    description: "Fresh lemons, mint, a little cane sugar.",
    price: 4,
    image: "/images/menu/lemonade.webp",
    tags: ["vegan"],
  },
  {
    id: "aranciata",
    category: "bevande",
    name: "Blood Orange Soda",
    description: "Sparkling Sicilian blood orange.",
    price: 3.5,
    image: "/images/menu/aranciata.webp",
    tags: ["vegan"],
  },
  {
    id: "espresso",
    category: "bevande",
    name: "Espresso",
    description: "A short, dark Neapolitan roast.",
    price: 2.5,
    image: "/images/menu/espresso.webp",
    tags: ["vegan"],
  },
];

export const TAG_LABEL: Record<Tag, string> = {
  signature: "Signature",
  new: "New",
  vegetarian: "Vegetarian",
  vegan: "Vegan",
  spicy: "Spicy",
};

export const DELIVERY = {
  fee: 2.5,
  freeFrom: 30,
  minutes: "30–40 min",
  pickupMinutes: "15–20 min",
};

/** Placeholder details: replace with the restaurant's real ones. */
export const CONTACT = {
  phone: "+00 000 000 000",
  phoneHref: "tel:+000000000",
  /** International format, digits only, for WhatsApp orders and bookings. */
  whatsapp: "000000000",
  email: "hello@fornoverde.example",
  address: ["12 Olive Street", "Old Town"],
  mapsQuery: "12 Olive Street Old Town",
  instagram: "https://instagram.com/",
};

/** Opening hours by weekday (0 = Sunday). `null` = closed. Times are 24h "HH:MM". */
export const HOURS: Record<number, [string, string] | null> = {
  0: ["12:00", "23:00"],
  1: null,
  2: ["17:00", "22:30"],
  3: ["17:00", "22:30"],
  4: ["17:00", "22:30"],
  5: ["12:00", "23:00"],
  6: ["12:00", "23:00"],
};

export const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const money = new Intl.NumberFormat(LOCALE, { style: "currency", currency: CURRENCY });
export const formatPrice = (value: number) => money.format(value);

export const productById = (id: string) => PRODUCTS.find((p) => p.id === id);
