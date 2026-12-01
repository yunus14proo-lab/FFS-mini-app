import { getInitData } from "@/lib/telegram";
import { mockApi } from "@/services/mock";
import type {
  ApiResult,
  BumpOffer,
  Category,
  OrderPayload,
  OrderResponse,
  Product,
  Story,
} from "@/types";

// ============================================================
// BACKEND API KLIENTI — yagona ulanish nuqtasi
// ------------------------------------------------------------
// Backend tayyor bo'lganda faqat .env.local ichida
//   NEXT_PUBLIC_API_BASE_URL=https://api.example.com
// ni to'ldirish kifoya. Boshqa joyda kod o'zgartirish shart emas.
//
// Rejimlar (NEXT_PUBLIC_API_MODE):
//   auto (default) — BASE_URL bor bo'lsa live, bo'lmasa mock
//   mock           — har doim lokal mock
//   live           — har doim backend; xato bo'lsa mock'ga fallback
// ============================================================

const BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(/\/+$/, "");
const MODE = (process.env.NEXT_PUBLIC_API_MODE || "auto") as "auto" | "mock" | "live";

/** Hozirda live backend ishlatilayotganini bildiradi */
export function isLiveMode(): boolean {
  if (MODE === "mock") return false;
  if (MODE === "live") return true;
  return BASE_URL.length > 0;
}

/** Backend endpoint'lari — bir joyda */
export const ENDPOINTS = {
  products: "/api/products",
  categories: "/api/categories",
  bumps: "/api/bump-offers",
  stories: "/api/stories",
  orders: "/api/orders",
} as const;

const DEFAULT_TIMEOUT = 10_000;

class ApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request<T>(
  path: string,
  init: RequestInit & { timeoutMs?: number } = {},
): Promise<T> {
  if (!BASE_URL) {
    throw new ApiError("NEXT_PUBLIC_API_BASE_URL sozlanmagan");
  }

  const { timeoutMs = DEFAULT_TIMEOUT, ...rest } = init;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      ...rest,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        // Backend initData imzosini tekshirib foydalanuvchini aniqlaydi
        "X-Telegram-Init-Data": getInitData(),
        ...(rest.headers || {}),
      },
    });

    if (!res.ok) {
      throw new ApiError(`Server xatosi (${res.status})`, res.status);
    }

    // 204 yoki bo'sh javob
    const text = await res.text();
    if (!text) return undefined as T;
    return JSON.parse(text) as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new ApiError("Server javob bermadi (timeout)");
    }
    throw new ApiError(
      err instanceof Error ? err.message : "Tarmoqda noma'lum xato",
    );
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Live'ni urinib ko'radi; xato bo'lsa mock'ga tushadi va xatoni jim yutadi.
 * Shu sabab Backend ulanmagan holatda ham UI buzilmaydi.
 */
async function withFallback<T>(
  live: () => Promise<T>,
  mock: () => Promise<T>,
  label: string,
): Promise<ApiResult<T>> {
  if (!isLiveMode()) {
    return { ok: true, data: await mock(), source: "mock" };
  }
  try {
    return { ok: true, data: await live(), source: "live" };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Xato";
    if (typeof console !== "undefined") {
      console.warn(`[FFS api] ${label} live'dan olinmadi, mock ishlatiladi:`, msg);
    }
    return { ok: true, data: await mock(), source: "mock" };
  }
}

// ------------------------------------------------------------
// Ommaviy metodlar
// ------------------------------------------------------------

export const api = {
  getProducts: () =>
    withFallback<Product[]>(
      () => request<Product[]>(ENDPOINTS.products),
      mockApi.getProducts,
      "products",
    ),

  getCategories: () =>
    withFallback<Category[]>(
      () => request<Category[]>(ENDPOINTS.categories),
      mockApi.getCategories,
      "categories",
    ),

  getBumpOffers: () =>
    withFallback<BumpOffer[]>(
      () => request<BumpOffer[]>(ENDPOINTS.bumps),
      mockApi.getBumpOffers,
      "bump-offers",
    ),

  getStories: () =>
    withFallback<Story[]>(
      () => request<Story[]>(ENDPOINTS.stories),
      mockApi.getStories,
      "stories",
    ),

  /**
   * Buyurtma yuborish.
   * Bu yerda fallback YO'Q: live rejimda xato bo'lsa foydalanuvchiga
   * aytilishi kerak, jim ravishda "mock'ga yuborildi" deyish mumkin emas.
   */
  createOrder: async (payload: OrderPayload): Promise<ApiResult<OrderResponse>> => {
    if (!isLiveMode()) {
      return { ok: true, data: await mockApi.createOrder(payload), source: "mock" };
    }
    try {
      const data = await request<OrderResponse>(ENDPOINTS.orders, {
        method: "POST",
        body: JSON.stringify(payload),
        timeoutMs: 15_000,
      });
      return { ok: true, data, source: "live" };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : "Buyurtma yuborilmadi",
        source: "live",
      };
    }
  },
};
