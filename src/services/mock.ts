import { BRAND } from "@/config/brand";
import { BUMP_OFFERS, CATEGORIES, PRODUCTS } from "@/data/products";
import { STORIES } from "@/data/stories";
import type {
  BumpOffer,
  Category,
  OrderPayload,
  OrderResponse,
  Product,
  Story,
} from "@/types";

// ============================================================
// MOCK BACKEND
// Backend hali ulanmagan bo'lsa ilova to'liq shu fayl orqali ishlaydi.
// Shunday qilib frontend'ni mustaqil test qilish mumkin.
// ============================================================

function delay<T>(data: T, ms = 220): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms));
}

export const mockApi = {
  getProducts: (): Promise<Product[]> => delay(PRODUCTS),

  getCategories: (): Promise<Category[]> => delay(CATEGORIES),

  getBumpOffers: (): Promise<BumpOffer[]> => delay(BUMP_OFFERS),

  getStories: (): Promise<Story[]> => delay(STORIES),

  createOrder: (payload: OrderPayload): Promise<OrderResponse> => {
    // Developer konsolda yuborilayotgan buyurtmani ko'rib turishi uchun
    if (typeof console !== "undefined") {
      console.info("[FFS mock] Buyurtma yuborildi:", payload);
    }
    const orderId = `FFS-${Date.now().toString().slice(-6)}`;
    return delay(
      {
        ok: true,
        orderId,
        contactPhone: BRAND.phone,
        message:
          "Buyurtmangiz qabul qilindi (test rejim). Operator tez orada aloqaga chiqadi.",
        mocked: true,
      },
      650,
    );
  },
};
