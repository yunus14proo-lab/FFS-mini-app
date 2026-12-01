import type {
  CreateOrderInput,
  ListOrdersParams,
  NotifyState,
  OrderRecord,
  OrderStatus,
} from "../types/index.js";

// ============================================================
// Buyurtma repozitoriysi — bitta interfeys, ikkita amalga oshirish:
//   - PrismaOrderRepo  (PostgreSQL, ishlab chiqarish uchun)
//   - MemoryOrderRepo  (DATABASE_URL bo'sh bo'lsa, lokal sinov uchun)
// Routelar faqat shu interfeysni biladi.
// ============================================================

export interface OrderRepo {
  /** Saqlash turi — /health va loglarda ko'rsatish uchun */
  readonly kind: "prisma" | "memory";

  createOrder(input: CreateOrderInput): Promise<OrderRecord>;

  getOrderById(id: string): Promise<OrderRecord | null>;

  /** FFS-00042 yoki 42 ko'rinishidagi raqam bo'yicha */
  getOrderByNumber(orderNumber: number): Promise<OrderRecord | null>;

  listOrders(params: ListOrdersParams): Promise<{
    orders: OrderRecord[];
    total: number;
  }>;

  /**
   * Statusni yangilaydi va OrderEvent yozadi.
   * `expectedFrom` berilsa, faqat joriy status shunga teng bo'lsagina
   * yangilaydi (optimistik qulf — ikki operator bir vaqtda bosganda).
   */
  updateStatus(args: {
    id: string;
    to: OrderStatus;
    actor: string;
    expectedFrom?: OrderStatus;
  }): Promise<OrderRecord | null>;

  /** Oshxona guruhiga yuborilgan xabar ma'lumotlarini biriktiradi */
  setNotification(args: {
    id: string;
    state: NotifyState;
    chatId?: string | null;
    messageId?: number | null;
    error?: string | null;
  }): Promise<void>;

  /** Ulanishni tekshirish (/health uchun) */
  ping(): Promise<boolean>;

  disconnect(): Promise<void>;
}
