import { formatPrice } from "../lib/money.js";
import { formatOrderCode } from "../types/index.js";
import type { OrderRecord } from "../types/index.js";
import { STATUS_LABELS } from "./orderService.js";

// ============================================================
// Buyurtmani API javobiga aylantirish (yagona shakl)
// ============================================================

export function serializeOrder(order: OrderRecord) {
  return {
    id: order.id,
    number: order.number,
    code: formatOrderCode(order.number),
    status: order.status,
    statusLabel: STATUS_LABELS[order.status],
    deliveryType: order.deliveryType,

    customer: {
      name: order.customerName,
      phone: order.customerPhone,
      address: order.address ?? null,
      comment: order.comment ?? null,
    },

    items: order.items.map((item) => ({
      kind: item.kind,
      refId: item.refId,
      title: item.title,
      unitPrice: item.unitPrice,
      qty: item.qty,
      lineTotal: item.lineTotal,
      note: item.note ?? null,
    })),

    itemsTotal: order.itemsTotal,
    bumpsTotal: order.bumpsTotal,
    total: order.total,
    totalFormatted: formatPrice(order.total),

    telegram: {
      userId: order.tgUserId ?? null,
      username: order.tgUsername ?? null,
    },

    notify: {
      state: order.notifyState,
      chatId: order.kitchenChatId ?? null,
      messageId: order.kitchenMessageId ?? null,
      error: order.notifyError ?? null,
    },

    source: order.source,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),

    events: order.events?.map((event) => ({
      from: event.fromStatus,
      to: event.toStatus,
      actor: event.actor,
      at: event.createdAt.toISOString(),
    })),
  };
}
