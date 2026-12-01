// ============================================================
// Backend umumiy tiplari
// Frontend bilan shartnoma: id'lar ("p1", "bump-fries", "combo")
// ikkala tomonda bir xil bo'lishi SHART.
// ============================================================

export type CategoryId = "combo" | "burger" | "hotdog";

export interface Category {
  id: CategoryId;
  title: string;
  emoji: string;
}

export interface ProductIngredient {
  label: string;
  qty?: string;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  /** so'mda, butun son */
  price: number;
  categoryId: CategoryId;
  short: string;
  description: string;
  ingredients: ProductIngredient[];
  image: string;
  fallbackEmoji: string;
  isHit?: boolean;
  isNew?: boolean;
  prepMinutes?: number;
  serves?: string;
  /** Faol bo'lmasa menyuda ko'rinadi, lekin buyurtma qilib bo'lmaydi */
  isActive: boolean;
}

export interface BumpOffer {
  id: string;
  title: string;
  subtitle: string;
  price: number;
  emoji: string;
  isActive: boolean;
}

// ------------------------------------------------------------
// Buyurtma
// ------------------------------------------------------------

export const ORDER_STATUSES = [
  "NEW",
  "ACCEPTED",
  "COOKING",
  "ON_THE_WAY",
  "DELIVERED",
  "CANCELLED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type DeliveryType = "DELIVERY" | "PICKUP";

export type NotifyState = "PENDING" | "SENT" | "SKIPPED" | "FAILED";

export type OrderItemKind = "PRODUCT" | "BUMP";

export interface OrderItemRecord {
  id: string;
  kind: OrderItemKind;
  refId: string;
  title: string;
  unitPrice: number;
  qty: number;
  lineTotal: number;
  note?: string | null;
}

export interface OrderEventRecord {
  id: string;
  fromStatus: OrderStatus | null;
  toStatus: OrderStatus;
  actor: string;
  createdAt: Date;
}

export interface OrderRecord {
  id: string;
  number: number;
  status: OrderStatus;
  deliveryType: DeliveryType;

  customerName: string;
  customerPhone: string;
  address?: string | null;
  comment?: string | null;

  itemsTotal: number;
  bumpsTotal: number;
  total: number;

  tgUserId?: string | null;
  tgUsername?: string | null;
  tgFirstName?: string | null;
  tgLastName?: string | null;

  kitchenChatId?: string | null;
  kitchenMessageId?: number | null;
  notifyState: NotifyState;
  notifyError?: string | null;

  source: string;
  clientIp?: string | null;
  createdAt: Date;
  updatedAt: Date;

  items: OrderItemRecord[];
  events?: OrderEventRecord[];
}

/** Repozitoriyga uzatiladigan, allaqachon tekshirilgan va hisoblangan buyurtma */
export interface CreateOrderInput {
  deliveryType: DeliveryType;
  customerName: string;
  customerPhone: string;
  address?: string | null;
  comment?: string | null;
  itemsTotal: number;
  bumpsTotal: number;
  total: number;
  tgUserId?: string | null;
  tgUsername?: string | null;
  tgFirstName?: string | null;
  tgLastName?: string | null;
  source: string;
  clientIp?: string | null;
  items: Array<Omit<OrderItemRecord, "id">>;
}

export interface ListOrdersParams {
  status?: OrderStatus;
  limit: number;
  offset: number;
}

/** Buyurtma raqamini inson o'qiydigan ko'rinishga keltiradi: 42 -> FFS-00042 */
export function formatOrderCode(orderNumber: number): string {
  return `FFS-${String(orderNumber).padStart(5, "0")}`;
}
