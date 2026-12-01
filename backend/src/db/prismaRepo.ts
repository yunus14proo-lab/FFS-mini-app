import { PrismaClient } from "@prisma/client";
import type { OrderRepo } from "./repo.js";
import type {
  CreateOrderInput,
  ListOrdersParams,
  NotifyState,
  OrderRecord,
  OrderStatus,
} from "../types/index.js";

// ============================================================
// PostgreSQL repozitoriysi (Prisma)
// Bu modul faqat DATABASE_URL to'ldirilgan bo'lsa yuklanadi
// (db/index.ts ichida dinamik import) — shuning uchun Prisma Client
// generatsiya qilinmagan muhitda ham server ko'tariladi.
// ============================================================

/** Prisma'dan kelgan yozuvni ichki OrderRecord shakliga keltiradi */
type PrismaOrderWithRelations = Awaited<
  ReturnType<PrismaClient["order"]["findUniqueOrThrow"]>
> & {
  items: Array<{
    id: string;
    kind: string;
    refId: string;
    title: string;
    unitPrice: number;
    qty: number;
    lineTotal: number;
    note: string | null;
  }>;
  events?: Array<{
    id: string;
    fromStatus: string | null;
    toStatus: string;
    actor: string;
    createdAt: Date;
  }>;
};

function toRecord(order: PrismaOrderWithRelations): OrderRecord {
  return {
    id: order.id,
    number: order.number,
    status: order.status as OrderStatus,
    deliveryType: order.deliveryType as OrderRecord["deliveryType"],
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    address: order.address,
    comment: order.comment,
    itemsTotal: order.itemsTotal,
    bumpsTotal: order.bumpsTotal,
    total: order.total,
    tgUserId: order.tgUserId,
    tgUsername: order.tgUsername,
    tgFirstName: order.tgFirstName,
    tgLastName: order.tgLastName,
    kitchenChatId: order.kitchenChatId,
    kitchenMessageId: order.kitchenMessageId,
    notifyState: order.notifyState as NotifyState,
    notifyError: order.notifyError,
    source: order.source,
    clientIp: order.clientIp,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    items: order.items.map((item) => ({
      id: item.id,
      kind: item.kind as OrderRecord["items"][number]["kind"],
      refId: item.refId,
      title: item.title,
      unitPrice: item.unitPrice,
      qty: item.qty,
      lineTotal: item.lineTotal,
      note: item.note,
    })),
    events: order.events?.map((event) => ({
      id: event.id,
      fromStatus: (event.fromStatus as OrderStatus | null) ?? null,
      toStatus: event.toStatus as OrderStatus,
      actor: event.actor,
      createdAt: event.createdAt,
    })),
  };
}

const INCLUDE = {
  items: true,
  events: { orderBy: { createdAt: "asc" } },
} as const;

export class PrismaOrderRepo implements OrderRepo {
  readonly kind = "prisma" as const;

  private prisma: PrismaClient;

  constructor(datasourceUrl: string) {
    this.prisma = new PrismaClient({
      datasources: { db: { url: datasourceUrl } },
      log: ["warn", "error"],
    });
  }

  async createOrder(input: CreateOrderInput): Promise<OrderRecord> {
    const order = await this.prisma.order.create({
      data: {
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
        source: input.source,
        clientIp: input.clientIp ?? null,
        items: {
          create: input.items.map((item) => ({
            kind: item.kind,
            refId: item.refId,
            title: item.title,
            unitPrice: item.unitPrice,
            qty: item.qty,
            lineTotal: item.lineTotal,
            note: item.note ?? null,
          })),
        },
        events: {
          create: [{ fromStatus: null, toStatus: "NEW", actor: "system" }],
        },
      },
      include: INCLUDE,
    });

    return toRecord(order as PrismaOrderWithRelations);
  }

  async getOrderById(id: string): Promise<OrderRecord | null> {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: INCLUDE,
    });
    return order ? toRecord(order as PrismaOrderWithRelations) : null;
  }

  async getOrderByNumber(orderNumber: number): Promise<OrderRecord | null> {
    const order = await this.prisma.order.findUnique({
      where: { number: orderNumber },
      include: INCLUDE,
    });
    return order ? toRecord(order as PrismaOrderWithRelations) : null;
  }

  async listOrders(params: ListOrdersParams) {
    const where = params.status ? { status: params.status } : {};

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        include: INCLUDE,
        orderBy: { createdAt: "desc" },
        take: params.limit,
        skip: params.offset,
      }),
      this.prisma.order.count({ where }),
    ]);

    return {
      orders: orders.map((o) => toRecord(o as PrismaOrderWithRelations)),
      total,
    };
  }

  async updateStatus(args: {
    id: string;
    to: OrderStatus;
    actor: string;
    expectedFrom?: OrderStatus;
  }): Promise<OrderRecord | null> {
    // Bitta tranzaksiyada: shartli yangilash + hodisa yozuvi.
    // updateMany `where` sharti bajarilmasa count = 0 qaytaradi —
    // shu orqali ikki operator bir vaqtda bosganini aniqlaymiz.
    return this.prisma.$transaction(async (tx) => {
      const current = await tx.order.findUnique({
        where: { id: args.id },
        select: { status: true },
      });
      if (!current) return null;
      if (args.expectedFrom && current.status !== args.expectedFrom) return null;

      const updated = await tx.order.updateMany({
        where: { id: args.id, status: current.status },
        data: { status: args.to },
      });
      if (updated.count === 0) return null;

      await tx.orderEvent.create({
        data: {
          orderId: args.id,
          fromStatus: current.status,
          toStatus: args.to,
          actor: args.actor,
        },
      });

      const order = await tx.order.findUniqueOrThrow({
        where: { id: args.id },
        include: INCLUDE,
      });
      return toRecord(order as PrismaOrderWithRelations);
    });
  }

  async setNotification(args: {
    id: string;
    state: NotifyState;
    chatId?: string | null;
    messageId?: number | null;
    error?: string | null;
  }): Promise<void> {
    await this.prisma.order.update({
      where: { id: args.id },
      data: {
        notifyState: args.state,
        ...(args.chatId !== undefined ? { kitchenChatId: args.chatId } : {}),
        ...(args.messageId !== undefined ? { kitchenMessageId: args.messageId } : {}),
        notifyError: args.error ?? null,
      },
    });
  }

  async ping(): Promise<boolean> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }

  async disconnect(): Promise<void> {
    await this.prisma.$disconnect();
  }
}
