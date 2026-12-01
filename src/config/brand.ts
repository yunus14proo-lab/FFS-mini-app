// ============================================================
// FFS — brend va aloqa ma'lumotlari (yagona manba)
// ============================================================

export const BRAND = {
  name: "FFS",
  tagline: "Tez. Issiq. Qarsildoq.",
  description:
    "FFS — qarsildoq qovurilgan tovuq, burger va kombolar. Buyurtma 2 daqiqada, yetkazish operator bilan kelishiladi.",
  phone: process.env.NEXT_PUBLIC_FFS_PHONE || "+998200090157",
  /** tel: linki uchun formatlanmagan ko'rinish */
  get phoneHref() {
    return `tel:${this.phone.replace(/[^\d+]/g, "")}`;
  },
  /** Chiroyli ko'rinish: +998 20 009 01 57 */
  phonePretty: "+998 20 009 01 57",
  deliveryNote: "Yetkazib berish narxi va vaqti operator bilan kelishiladi.",
  workHours: "Har kuni 10:00 — 23:00",
  currency: "so'm",
} as const;

/** Hamma joyda ishlatiladigan localStorage / CloudStorage kalitlari */
export const STORAGE_KEYS = {
  onboardingSeen: "ffs:onboarding:seen:v1",
  cart: "ffs:cart:v1",
  customer: "ffs:customer:v1",
  storiesSeen: "ffs:stories:seen:v1",
} as const;
