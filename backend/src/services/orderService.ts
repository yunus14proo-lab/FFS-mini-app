import { z } from "zod";
import { findBump, findProduct } from "../data/menu.js";
import type {
  CreateOrderInput,
  DeliveryType,
  OrderItemRecord,
  OrderStatus,
} from "../types/index.js";

// ============================================================
// Buyurtma logikasi: validatsiya, narxni QAYTA hisoblash,
// status o'tishlari.
// ------------------------------------------------------------
// Muhim: mijoz yuborgan narx va summalarga ISHONILMAYDI.
// Hamma narsa serverdagi menyu asosida qaytadan hisoblanadi.
// ============================================================

// ------------------------------------------------------------
// 1. So'rov sxemasi (frontend'dagi OrderPayload bilan mos)
// ------------------------------------------------------------

const lineSchema = z.object({
  productId: z.string().min(1, "productId bo'sh"),
  /** Mijoz yuborgan sarlavha/narx — faqat log uchun, hisobga olinmaydi */
  title: z.string().optional(),
  price: z.number().optional(),
  qty: z.number().int().min(1).max(99).default(1),
  note: z.string().max(300).optional().nullable(),
});

const customerSchema = z.object({
  name: z.string().trim().min(2, "Ism kamida 2 belgi bo'lishi kerak").max(80),
  phone: z.string().trim().min(7, "Telefon raqam noto'g'ri").max(25),
  address: z.string().trim().max(400).optional().nullable(),
  comment: z.string().trim().max(500).optional().nullable(),
});

export const orderPayloadSchema = z.object({
  items: z.array(lineSchema).min(1, "Savatcha bo'sh").max(50),
  bumps: z.array(lineSchema).max(20).default([]),
  customer: customerSchema,
  // Frontend kichik harf yuboradi ("delivery"), baza katta harf kutadi
  deliveryType: z
    .enum(["delivery", "pickup", "DELIVERY", "PICKUP"])
    .default("delivery"),
  /** Mijoz hisoblagan summalar — faqat solishtirish uchun */
  itemsTotal: z.number().optional(),
  total: z.number().optional(),
  telegram: z
    .object({
      userId: z.union([z.number(), z.string()]).optional(),
      username: z.string().optional(),
      firstName: z.string().optional(),
      lastName: z.string().optional(),
      languageCode: z.string().optional(),
      initData: z.string().optional(),
    })
    .optional(),
  createdAt: z.string().optional(),
  source: z.string().max(60).default("telegram-mini-app"),
});

export type OrderPayload = z.infer<typeof orderPayloadSchema>;

// ------------------------------------------------------------
// 2. Telefon raqamni normallashtirish
// ------------------------------------------------------------

/**
 * "90 123 45 67" / "+998901234567" / "998901234567" -> "+998901234567"
 * O'zbekiston raqami bo'lmasa, raqamlarni tozalab o'zini qaytaradi.
 */
export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 9) return `+998${digits}`;
  if (digits.length === 12 && digits.startsWith("998")) return `+${digits}`;
  if (raw.trim().startsWith("+")) return `+${digits}`;
  return digits;
}

export function isValidUzPhone(normalized: string): boolean {
  return /^\+998\d{9}$/.test(normalized);
}

// ------------------------------------------------------------
// 3. Narxni qayta hisoblash
// ------------------------------------------------------------

export interface PricedOrder {
  items: Array<Omit<OrderItemRecord, "id">>;
  itemsTotal: number;
  bumpsTotal: number;
  total: number;
  /** Mijoz yuborgan summa serverdagidan farq qilsa — ogohlantirish */
  clientTotalMismatch: boolean;
  clientTotal?: number;
}

export class OrderValidationError extends Error {
  readonly status = 400;
  readonly details: string[];

  constructor(details: string[]) {
    super(details[0] ?? "Buyurtma ma'lumotlari noto'g'ri");
    this.name = "OrderValidationError";
    this.details = details;
  }
}

/**
 * Savatchani serverdagi menyu bo'yicha qayta hisoblaydi.
 * Noma'lum yoki faol bo'lmagan pozitsiya bo'lsa — xato.
 */
export function priceOrder(payload: OrderPayload): PricedOrder {
  const errors: string[] = [];
  const lines: Array<Omit<OrderItemRecord, "id">> = [];

  // --- Mahsulotlar ---
  const mergedItems = new Map<string, { qty: number; note?: string | null }>();
  for (const item of payload.items) {
    const existing = mergedItems.get(item.productId);
    mergedItems.set(item.productId, {
      qty: Math.min(99, (existing?.qty ?? 0) + item.qty),
      note: item.note ?? existing?.note ?? null,
    });
  }

  let itemsTotal = 0;
  for (const [productId, line] of mergedItems) {
    const product = findProduct(productId);
    if (!product) {
      errors.push(`Noma'lum mahsulot: ${productId}`);
      continue;
    }
    if (!product.isActive) {
      errors.push(`"${product.title}" hozircha mavjud emas`);
      continue;
    }

    const lineTotal = product.price * line.qty;
    itemsTotal += lineTotal;
    lines.push({
      kind: "PRODUCT",
      refId: product.id,
      title: product.title,
      unitPrice: product.price,
      qty: line.qty,
      lineTotal,
      note: line.note?.trim() || null,
    });
  }

  // --- Order Bump ---
  const bumpIds = new Set(payload.bumps.map((b) => b.productId));
  let bumpsTotal = 0;
  for (const bumpId of bumpIds) {
    const bump = findBump(bumpId);
    if (!bump) {
      errors.push(`Noma'lum qo'shimcha: ${bumpId}`);
      continue;
    }
    if (!bump.isActive) {
      errors.push(`"${bump.title}" hozircha mavjud emas`);
      continue;
    }

    bumpsTotal += bump.price;
    lines.push({
      kind: "BUMP",
      refId: bump.id,
      title: bump.title,
      unitPrice: bump.price,
      qty: 1,
      lineTotal: bump.price,
      note: null,
    });
  }

  if (errors.length > 0) throw new OrderValidationError(errors);
  if (lines.length === 0) throw new OrderValidationError(["Savatcha bo'sh"]);

  const total = itemsTotal + bumpsTotal;

  return {
    items: lines,
    itemsTotal,
    bumpsTotal,
    total,
    clientTotal: payload.total,
    clientTotalMismatch:
      typeof payload.total === "number" && payload.total !== total,
  };
}

// ------------------------------------------------------------
// 4. To'liq CreateOrderInput tayyorlash
// ------------------------------------------------------------

export function buildCreateOrderInput(args: {
  payload: OrderPayload;
  priced: PricedOrder;
  clientIp?: string | null;
  /** initData tekshiruvidan olingan ishonchli foydalanuvchi (bo'lsa) */
  trustedTgUserId?: string | null;
}): CreateOrderInput {
  const { payload, priced } = args;

  const deliveryType: DeliveryType =
    payload.deliveryType.toUpperCase() === "PICKUP" ? "PICKUP" : "DELIVERY";

  const phone = normalizePhone(payload.customer.phone);
  if (!isValidUzPhone(phone)) {
    throw new OrderValidationError([
      "Telefon raqam noto'g'ri. Namuna: +998901234567",
    ]);
  }

  const address = payload.customer.address?.trim() || null;
  if (deliveryType === "DELIVERY" && (!address || address.length < 5)) {
    throw new OrderValidationError([
      "Yetkazib berish uchun manzil to'liqroq yozilishi kerak",
    ]);
  }

  const tg = payload.telegram;

  return {
    deliveryType,
    customerName: payload.customer.name.trim(),
    customerPhone: phone,
    address: deliveryType === "DELIVERY" ? address : null,
    comment: payload.customer.comment?.trim() || null,
    itemsTotal: priced.itemsTotal,
    bumpsTotal: priced.bumpsTotal,
    total: priced.total,
    // Ishonchli id (imzo tekshirilgan) ustun turadi
    tgUserId: args.trustedTgUserId ?? (tg?.userId ? String(tg.userId) : null),
    tgUsername: tg?.username ?? null,
    tgFirstName: tg?.firstName ?? null,
    tgLastName: tg?.lastName ?? null,
    source: payload.source,
    clientIp: args.clientIp ?? null,
    items: priced.items,
  };
}

// ------------------------------------------------------------
// 5. Status o'tishlari
// ------------------------------------------------------------

/** Qaysi statusdan qaysisiga o'tish mumkin */
export const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  NEW: ["ACCEPTED", "COOKING", "CANCELLED"],
  ACCEPTED: ["COOKING", "ON_THE_WAY", "CANCELLED"],
  COOKING: ["ON_THE_WAY", "DELIVERED", "CANCELLED"],
  ON_THE_WAY: ["DELIVERED", "CANCELLED"],
  DELIVERED: [],
  CANCELLED: [],
};

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}

export function isTerminal(status: OrderStatus): boolean {
  return ALLOWED_TRANSITIONS[status].length === 0;
}

/** Statuslarning o'zbekcha nomlari — UI va Telegram cheki uchun */
export const STATUS_LABELS: Record<OrderStatus, string> = {
  NEW: "Yangi",
  ACCEPTED: "Qabul qilindi",
  COOKING: "Tayyorlanmoqda",
  ON_THE_WAY: "Yo'lga chiqdi",
  DELIVERED: "Yetkazildi",
  CANCELLED: "Bekor qilindi",
};

export const STATUS_EMOJI: Record<OrderStatus, string> = {
  NEW: "🆕",
  ACCEPTED: "✅",
  COOKING: "👨‍🍳",
  ON_THE_WAY: "🛵",
  DELIVERED: "🎉",
  CANCELLED: "❌",
};
