import { BRAND } from "@/config/brand";
import type { OnboardingSlide } from "@/types";

// ============================================================
// Onboarding — birinchi kirishda ko'rsatiladigan swipe slaydlar
// ============================================================

export const ONBOARDING_SLIDES: OnboardingSlide[] = [
  {
    id: "ob-welcome",
    emoji: "🔥",
    title: `${BRAND.name} ga xush kelibsiz!`,
    body: "Qarsildoq qovurilgan tovuq, to'yimli burgerlar va foydali kombolar — hammasi bitta ilovada.",
    gradient: "from-[#E11D2E] via-[#FF4A5A] to-[#FF8A3D]",
    highlights: ["Issiq va yangi", "Har kuni 10:00 — 23:00"],
  },
  {
    id: "ob-fast",
    emoji: "⚡️",
    title: "2 daqiqada buyurtma",
    body: "Menyudan tanlang, savatchaga qo'shing va buyurtmani yuboring. Ro'yxatdan o'tish shart emas — Telegram orqali ishlaydi.",
    gradient: "from-[#17161A] via-[#3A383F] to-[#E11D2E]",
    highlights: ["Jonli qidiruv", "Tezkor savatcha", "Ortiqcha qadamsiz"],
  },
  {
    id: "ob-combo",
    emoji: "🍗",
    title: "Kombo olish — foydali",
    body: "Crunch Duo combo, 1KG va MADINA KOMBO — alohida olishdan ko'ra arzon. Davra uchun 1KG, o'zingiz uchun YOLG'IZLIK COMBO.",
    gradient: "from-[#FF8A3D] via-[#E11D2E] to-[#B3101F]",
    highlights: ["Crunch Duo — 99 000 so'm", "1KG — 95 000 so'm"],
  },
  {
    id: "ob-contact",
    emoji: "📞",
    title: "Yetkazib berish va aloqa",
    body: `${BRAND.deliveryNote} Savol bo'lsa shu raqamga qo'ng'iroq qiling — operator yordam beradi.`,
    gradient: "from-[#B3101F] via-[#E11D2E] to-[#17161A]",
    highlights: [BRAND.phonePretty, "Operator bilan kelishiladi"],
  },
];
