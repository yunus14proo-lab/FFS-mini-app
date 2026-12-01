import type { BumpOffer, Category, Product } from "@/types";

// ============================================================
// FFS MENYU — 8 ta asosiy pozitsiya
// Rasm yo'li: /images/ffs/<slug>.jpg
// Rasmni public/images/ffs/ papkasiga qo'ysangiz avtomatik chiqadi.
// ============================================================

export const CATEGORIES: Category[] = [
  { id: "all", title: "Hammasi", emoji: "🔥" },
  { id: "combo", title: "Kombo & 1KG", emoji: "🍗" },
  { id: "burger", title: "Burger & Mega Mix", emoji: "🍔" },
  { id: "hotdog", title: "Hot-dog & Maxsus", emoji: "🌭" },
];

export const PRODUCTS: Product[] = [
  {
    id: "p1",
    slug: "crunch-duo-combo",
    title: "Crunch Duo combo",
    price: 99000,
    categoryId: "combo",
    short: "2 kishiga: fri, ichimlik va katta snek to'plami",
    description:
      "Eng to'liq FFS to'plami. Ikki kishiga mo'ljallangan: qarsildoq qovurilgan tovuq va snekar to'plami, ikki porsiya kartoshka fri va ikki ichimlik. Do'st yoki juftlik bilan kelganda eng foydali tanlov.",
    ingredients: [
      { label: "Kartoshka fri", qty: "2x" },
      { label: "Ichimlik", qty: "2x" },
      { label: "Katta qovurilgan tovuq / snek to'plami", qty: "1x" },
    ],
    image: "/images/ffs/crunch-duo-combo.jpg",
    fallbackEmoji: "🍗",
    isHit: true,
    prepMinutes: 20,
    serves: "2 kishiga",
  },
  {
    id: "p2",
    slug: "madina-kombo",
    title: "MADINA KOMBO",
    price: 48000,
    categoryId: "combo",
    short: "Burger, fri, sous va ichimlik — to'liq set",
    description:
      "Kundalik to'yimli kombo: asosiy mahsulot (burger), qarsildoq kartoshka fri, FFS sousi va salqin ichimlik. Tushlik uchun eng mutanosib tanlov.",
    ingredients: [
      { label: "Ichimlik", qty: "1x" },
      { label: "Burger / asosiy mahsulot", qty: "1x" },
      { label: "Sous", qty: "1x" },
      { label: "Kartoshka fri", qty: "1x" },
    ],
    image: "/images/ffs/madina-kombo.jpg",
    fallbackEmoji: "🍟",
    isHit: true,
    prepMinutes: 15,
    serves: "1 kishiga",
  },
  {
    id: "p3",
    slug: "yolgizlik-combo",
    title: "YOLG'IZLIK COMBO",
    price: 43000,
    categoryId: "combo",
    short: "Burger, qovurilgan bo'laklar, sous, ichimlik",
    description:
      "O'zingiz uchun ixcham va to'yimli set: burger, qarsildoq qovurilgan tovuq bo'laklari, sous va ichimlik. Yolg'iz ovqatlanishning eng mazali shakli.",
    ingredients: [
      { label: "Burger", qty: "1x" },
      { label: "Ichimlik", qty: "1x" },
      { label: "Sous", qty: "1x" },
      { label: "Qovurilgan bo'laklar", qty: "1x" },
    ],
    image: "/images/ffs/yolgizlik-combo.jpg",
    fallbackEmoji: "🍔",
    prepMinutes: 15,
    serves: "1 kishiga",
  },
  {
    id: "p4",
    slug: "1kg",
    title: "1KG",
    price: 95000,
    categoryId: "combo",
    short: "FFS 1 kg qovurilgan tovuq bo'laklari",
    description:
      "Butun davra uchun: 1 kilogramm maxsus ziravorlarda qovurilgan qarsildoq FFS tovuq bo'laklari. Oila yoki do'stlar bilan bo'lishish uchun ideal.",
    ingredients: [{ label: "Qovurilgan tovuq bo'laklari to'plami", qty: "1 kg" }],
    image: "/images/ffs/1kg.jpg",
    fallbackEmoji: "🍖",
    isHit: true,
    prepMinutes: 25,
    serves: "3-4 kishiga",
  },
  {
    id: "p5",
    slug: "ffs-boss-burger",
    title: "FFS BOSS BURGER",
    price: 35000,
    categoryId: "burger",
    short: "Qalin kotlet, pishloq va maxsus FFS sousi",
    description:
      "FFS'ning asosiy burgeri: qalin qovurilgan tovuq kotleti, eritilgan pishloq, yangi sabzavotlar va maxsus BOSS sousi. Bir tishlashda to'yadigan hajm.",
    ingredients: [
      { label: "Qovurilgan tovuq kotleti", qty: "1x" },
      { label: "Eritilgan pishloq" },
      { label: "Yangi sabzavot" },
      { label: "Maxsus BOSS sousi" },
    ],
    image: "/images/ffs/ffs-boss-burger.jpg",
    fallbackEmoji: "🍔",
    isHit: true,
    prepMinutes: 12,
    serves: "1 kishiga",
  },
  {
    id: "p6",
    slug: "ffs-mega-mix",
    title: "FFS MEGA MIX",
    price: 38000,
    categoryId: "burger",
    short: "Aralash snek va burger mix to'plami",
    description:
      "Har narsadan bir oz: burger, qarsildoq bo'laklar va snek aralashmasi bir to'plamda. Tanlashga qiynalganlar uchun yaratilgan.",
    ingredients: [
      { label: "Burger", qty: "1x" },
      { label: "Qarsildoq bo'laklar aralashmasi" },
      { label: "Snek mix" },
    ],
    image: "/images/ffs/ffs-mega-mix.jpg",
    fallbackEmoji: "🧺",
    isNew: true,
    prepMinutes: 15,
    serves: "1-2 kishiga",
  },
  {
    id: "p7",
    slug: "cheese-storm",
    title: "Cheese Storm",
    price: 27000,
    categoryId: "hotdog",
    short: "Pishloqli hot-dog — ko'p pishloq, ko'p lazzat",
    description:
      "Issiq non ichida suvli sosiska, ustidan to'kilgan eritilgan pishloq va FFS sousi. Pishloq yaxshi ko'radiganlar uchun.",
    ingredients: [
      { label: "Issiq non" },
      { label: "Sosiska", qty: "1x" },
      { label: "Eritilgan pishloq", qty: "ko'p" },
      { label: "FFS sousi" },
    ],
    image: "/images/ffs/cheese-storm.jpg",
    fallbackEmoji: "🧀",
    prepMinutes: 10,
    serves: "1 kishiga",
  },
  {
    id: "p8",
    slug: "spicy-bite",
    title: "Spicy Bite",
    price: 24000,
    categoryId: "hotdog",
    short: "Achchiq ziravorli maxsus snek",
    description:
      "Achchiqni yaxshi ko'radiganlar uchun: maxsus achchiq ziravorlarda qovurilgan, ustidan spicy sous bilan. Ixcham, arzon va o'tkir.",
    ingredients: [
      { label: "Issiq non" },
      { label: "Achchiq ziravorli to'ldirma" },
      { label: "Spicy sous" },
    ],
    image: "/images/ffs/spicy-bite.jpg",
    fallbackEmoji: "🌶️",
    isNew: true,
    prepMinutes: 10,
    serves: "1 kishiga",
  },
];

// ------------------------------------------------------------
// Order Bump — savatchada switch bilan qo'shiladigan takliflar
// ------------------------------------------------------------
export const BUMP_OFFERS: BumpOffer[] = [
  {
    id: "bump-fries",
    title: "Qo'shimcha kartoshka fri",
    subtitle: "Katta porsiya, qarsildoq",
    price: 12000,
    emoji: "🍟",
  },
  {
    id: "bump-sauce",
    title: "Qo'shimcha FFS sousi",
    subtitle: "2x sous — burgerga eng mos",
    price: 5000,
    emoji: "🥫",
  },
  {
    id: "bump-drink",
    title: "Salqin ichimlik 0.5L",
    subtitle: "Muzdek, buyurtma bilan birga",
    price: 9000,
    emoji: "🥤",
  },
];

// ------------------------------------------------------------
// Yordamchi selektorlar
// ------------------------------------------------------------

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getHitProducts(): Product[] {
  return PRODUCTS.filter((p) => p.isHit);
}

export function getCategoryTitle(id: Product["categoryId"]): string {
  return CATEGORIES.find((c) => c.id === id)?.title ?? "";
}
