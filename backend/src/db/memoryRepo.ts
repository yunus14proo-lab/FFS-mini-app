import { randomUUID } from "node:crypto";
import type { OrderRepo } from "./repo.js";
import type {
  CreateOrderInput,
  ListOrdersParams,
  NotifyState,
  OrderRecord,
  OrderStatus,
} from "../types/index.js";

// ============================================================
// Xotira repozitoriysi
// ------------------------------------------------------------
// DATABASE_URL bo'sh bo'lganda ishlatiladi. API to'liq ishlaydi,
// lekin server qayta ishga tushganda buyurtmalar o'chadi.
// Ishlab chiqarish uchun EMAS — faqat lokal sinov/demo uchun.
// ============================================================

export class MemoryOrderRepo implements OrderRepo {
  readonly kind = "memory" as const;

  private orders = new Map<string, OrderRecord>();
  private nextNumber = 1;

  async createOrder(input: CreateOrderInput): Promise<OrderRecord> {
    const now = new Date();
    const id = randomUUID();

    const order: OrderRecord = {
      id,
      number: this.nextNumber++,
      status: "NEW",
      deliveryType: input.deliveryType,
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      address: input.address ?? null,
      comment: input.comment ?? null,
      itemsTotal: input.itemsTotal,
      bumpsTotal: input.bumpsTotal,
      total: input.total,
      tgUserId: input.tgUserId ?? null,
      tgUsername: input.tgUsername ?? null,
      tgFirstName: input.tgFirstName ?? null,
      tgLastName: input.tgLastName ?? null,
      kitchenChatId: null,
      kitchenMessageId: null,
      notifyState: "PENDING",
      notifyError: null,
      source: input.source,
      clientIp: input.clientIp ?? null,
      createdAt: now,
      updatedAt: now,
      items: input.items.map((item) => ({ ...item, id: randomUUID() })),
      events: [
        {
          id: randomUUID(),
          fromStatus: null,
          toStatus: "NEW",
          actor: "system",
          createdAt: now,
        },
      ],
    };

    this.orders.set(id, order);
    return structuredClone(order);
  }

  async getOrderById(id: string): Promise<OrderRecord | null> {
    const order = this.orders.get(id);
    return order ? structuredClone(order) : null;
  }

  async getOrderByNumber(orderNumber: number): Promise<OrderRecord | null> {
    for (const order of this.orders.values()) {
      if (order.number === orderNumber) return structuredClone(order);
    }
    return null;
  }

  async listOrders(params: ListOrdersParams) {
    const all = [...this.orders.values()]
      .filter((o) => (params.status ? o.status === params.status : true))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    return {
      orders: all
        .slice(params.offset, params.offset + params.limit)
        .map((o) => structuredClone(o)),
      total: all.length,
    };
  }

  async updateStatus(args: {
    id: string;
    to: OrderStatus;
    actor: string;
    expectedFrom?: OrderStatus;
  }): Promise<OrderRecord | null> {
    const order = this.orders.get(args.id);
    if (!order) return null;
    if (args.expectedFrom && order.status !== args.expectedFrom) return null;

    const from = order.status;
    order.status = args.to;
    order.updatedAt = new Date();
    order.events = [
      ...(order.events ?? []),
      {
        id: randomUUID(),
        fromStatus: from,
        toStatus: args.to,
        actor: args.actor,
        createdAt: order.updatedAt,
      },
    ];

    return structuredClone(order);
  }

  async setNotification(args: {
    id: string;
    state: NotifyState;
    chatId?: string | null;
    messageId?: number | null;
    error?: string | null;
  }): Promise<void> {
    const order = this.orders.get(args.id);
    if (!order) return;

    order.notifyState = args.state;
    if (args.chatId !== undefined) order.kitchenChatId = args.chatId;
    if (args.messageId !== undefined) order.kitchenMessageId = args.messageId;
    order.notifyError = args.error ?? null;
    order.updatedAt = new Date();
  }

  async ping(): Promise<boolean> {
    return true;
  }

  async disconnect(): Promise<void> {
    this.orders.clear();
  }
}
