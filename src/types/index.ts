// ============================================================
// FFS Mini App — umumiy TypeScript tiplari
// ============================================================

/** Katalog kategoriyalari (filtr tugmalari ketma-ketligida) */
export type CategoryId = "all" | "combo" | "burger" | "hotdog";

export interface Category {
  id: CategoryId;
  title: string;
  /** Qisqa emoji/belgi — filtr chipida ko'rinadi */
  emoji: string;
}

/** Mahsulot tarkibidagi bitta element */
export interface ProductIngredient {
  label: string;
  qty?: string;
}

export interface Product {
  id: string;
  /** URL-safe nom; rasm yo'li shunga bog'langan */
  slug: string;
  title: string;
  /** Narx — so'mda, butun son */
  price: number;
  categoryId: Exclude<CategoryId, "all">;
  /** Qisqa tavsif (katalog kartasida) */
  short: string;
  /** To'liq tavsif (bottom sheet'da) */
  description: string;
  /** Tarkib ro'yxati */
  ingredients: ProductIngredient[];
  /** /images/ffs/<slug>.jpg — rasm bo'lmasa fallback chiqadi */
  image: string;
  /** Fallback kartadagi katta emoji */
  fallbackEmoji: string;
  /** Xit / mashhur pozitsiya */
  isHit?: boolean;
  /** Yangi pozitsiya */
  isNew?: boolean;
  /** Taxminiy tayyorlanish vaqti (daqiqa) */
  prepMinutes?: number;
  /** Necha kishiga yetadi */
  serves?: string;
}

/** Savatchadagi bitta satr */
export interface CartLine {
  /** `${productId}` — bir mahsulot savatchada bitta satr */
  id: string;
  productId: string;
  title: string;
  price: number;
  qty: number;
  image: string;
  fallbackEmoji: string;
  /** Mijoz izohi (masalan: "achchiq bo'lmasin") */
  note?: string;
}

/** Order Bump — buyurtmaga qo'shimcha taklif (switch bilan) */
export interface BumpOffer {
  id: string;
  title: string;
  subtitle: string;
  price: number;
  emoji: string;
}

/** Instagram uslubidagi stories */
export interface StorySlide {
  id: string;
  /** Sarlavha */
  title: string;
  body: string;
  /** Gradient fon klassi */
  gradient: string;
  emoji: string;
  /** Bosilganda ochiladigan mahsulot (ixtiyoriy) */
  productId?: string;
  ctaLabel?: string;
}

export interface Story {
  id: string;
  label: string;
  emoji: string;
  /** Qisqa ring rangi uchun gradient */
  ring: string;
  slides: StorySlide[];
}

/** Onboarding slayd */
export interface OnboardingSlide {
  id: string;
  title: string;
  body: string;
  emoji: string;
  gradient: string;
  /** Pastda ko'rinadigan qo'shimcha chiplar */
  highlights?: string[];
}

/** Ilova tab'lari */
export type TabId = "home" | "catalog" | "cart" | "profile";

// ------------------------------------------------------------
// Buyurtma (Backend'ga yuboriladigan shakl)
// ------------------------------------------------------------

export type DeliveryType = "delivery" | "pickup";

export interface CustomerInfo {
  name: string;
  phone: string;
  /** delivery bo'lsa to'ldiriladi */
  address?: string;
  comment?: string;
}

export interface OrderItemPayload {
  productId: string;
  title: string;
  price: number;
  qty: number;
  note?: string;
}

export interface OrderPayload {
  items: OrderItemPayload[];
  /** Tanlangan order bump id'lari */
  bumps: OrderItemPayload[];
  customer: CustomerInfo;
  deliveryType: DeliveryType;
  /** Mahsulotlar + bump summasi */
  itemsTotal: number;
  /** Yakuniy summa (yetkazib berish operator bilan kelishiladi — shu yerda hisoblanmaydi) */
  total: number;
  /** Telegram foydalanuvchisi haqida ma'lumot */
  telegram?: {
    userId?: number;
    username?: string;
    firstName?: string;
    lastName?: string;
    languageCode?: string;
    /** Backend'da imzo tekshirish uchun xom initData */
    initData?: string;
  };
  /** ISO sana */
  createdAt: string;
  source: "telegram-mini-app";
}

export interface OrderResponse {
  ok: boolean;
  orderId: string;
  /** Operator mijozga qo'ng'iroq qiladigan raqam */
  contactPhone: string;
  message: string;
  /** Mock rejimda yuborilganini bildiradi */
  mocked?: boolean;
}

/** API natijasi uchun yagona konvert */
export type ApiResult<T> =
  | { ok: true; data: T; source: "live" | "mock" }
  | { ok: false; error: string; source: "live" | "mock" };
