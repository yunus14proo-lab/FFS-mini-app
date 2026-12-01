import { BRAND } from "@/config/brand";
import type { Story } from "@/types";

// ============================================================
// Stories — Instagram uslubidagi aksiya/yangilik hikoyalari
// ============================================================

export const STORIES: Story[] = [
  {
    id: "st-hit",
    label: "Xit",
    emoji: "🔥",
    ring: "from-[#E11D2E] to-[#FF8A3D]",
    slides: [
      {
        id: "st-hit-1",
        title: "Hafta xiti — Crunch Duo",
        body: "Ikki kishiga: 2x fri, 2x ichimlik va katta qovurilgan tovuq to'plami. 99 000 so'm.",
        gradient: "from-[#E11D2E] via-[#FF4A5A] to-[#FF8A3D]",
        emoji: "🍗",
        productId: "p1",
        ctaLabel: "Savatga qo'shish",
      },
      {
        id: "st-hit-2",
        title: "BOSS BURGER",
        body: "Qalin kotlet, eritilgan pishloq va maxsus BOSS sousi. 35 000 so'm.",
        gradient: "from-[#B3101F] via-[#E11D2E] to-[#FF4A5A]",
        emoji: "🍔",
        productId: "p5",
        ctaLabel: "Ko'rish",
      },
    ],
  },
  {
    id: "st-1kg",
    label: "1KG",
    emoji: "🍖",
    ring: "from-[#FF8A3D] to-[#E11D2E]",
    slides: [
      {
        id: "st-1kg-1",
        title: "Davra uchun 1KG",
        body: "1 kilogramm qarsildoq FFS tovuq bo'laklari — 3-4 kishiga yetadi. 95 000 so'm.",
        gradient: "from-[#FF8A3D] via-[#E11D2E] to-[#B3101F]",
        emoji: "🍖",
        productId: "p4",
        ctaLabel: "Savatga qo'shish",
      },
    ],
  },
  {
    id: "st-new",
    label: "Yangi",
    emoji: "✨",
    ring: "from-[#17161A] to-[#E11D2E]",
    slides: [
      {
        id: "st-new-1",
        title: "FFS MEGA MIX",
        body: "Burger, qarsildoq bo'laklar va snek mix — bitta to'plamda. 38 000 so'm.",
        gradient: "from-[#17161A] via-[#3A383F] to-[#E11D2E]",
        emoji: "🧺",
        productId: "p6",
        ctaLabel: "Ko'rish",
      },
      {
        id: "st-new-2",
        title: "Spicy Bite",
        body: "Achchiqni yaxshi ko'rasizmi? Maxsus o'tkir ziravorlar bilan. 24 000 so'm.",
        gradient: "from-[#E11D2E] via-[#B3101F] to-[#17161A]",
        emoji: "🌶️",
        productId: "p8",
        ctaLabel: "Savatga qo'shish",
      },
    ],
  },
  {
    id: "st-delivery",
    label: "Yetkazish",
    emoji: "🛵",
    ring: "from-[#E11D2E] to-[#17161A]",
    slides: [
      {
        id: "st-delivery-1",
        title: "Yetkazib berish",
        body: `${BRAND.deliveryNote}\n\nAloqa: ${BRAND.phonePretty}`,
        gradient: "from-[#3A383F] via-[#17161A] to-[#E11D2E]",
        emoji: "🛵",
        ctaLabel: "Qo'ng'iroq qilish",
      },
    ],
  },
];
