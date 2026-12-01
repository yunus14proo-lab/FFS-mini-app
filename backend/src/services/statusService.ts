import { getRepo } from "../db/index.js";
import { createLogger } from "../lib/logger.js";
import { formatOrderCode } from "../types/index.js";
import type { OrderRecord, OrderStatus } from "../types/index.js";
import { canTransition, STATUS_LABELS } from "./orderService.js";
import { refreshKitchenMessage } from "./telegram.js";

const log = createLogger("status");

// ============================================================
// Status o'zgartirishning YAGONA nuqtasi.
// Ham PATCH /api/orders/:id/status, ham Telegram callback_query
// shu funksiyadan foydalanadi — qoidalar bir joyda turadi.
// ============================================================

export type ChangeStatusResult =
  | { ok: true; order: OrderRecord; previous: OrderStatus }
  | { ok: false; code: "NOT_FOUND"; message: string }
  | { ok: false; code: "SAME_STATUS"; message: string; order: OrderRecord }
  | { ok: false; code: "FORBIDDEN_TRANSITION"; message: string; order: OrderRecord }
  | { ok: false; code: "CONFLICT"; message: string };

export async function changeOrderStatus(args: {
  orderId: string;
  to: OrderStatus;
  /** "api", "telegram:123456" */
  actor: string;
}): Promise<ChangeStatusResult> {
  const repo = getRepo();
  const order = await repo.getOrderById(args.orderId);

  if (!order) {
    return { ok: false, code: "NOT_FOUND", message: "Buyurtma topilmadi" };
  }

  const from = order.status;

  if (from === args.to) {
    return {
      ok: false,
      code: "SAME_STATUS",
      message: `Buyurtma allaqachon "${STATUS_LABELS[args.to]}" holatida`,
      order,
    };
  }

  if (!canTransition(from, args.to)) {
    return {
      ok: false,
      code: "FORBIDDEN_TRANSITION",
      message: `"${STATUS_LABELS[from]}" dan "${STATUS_LABELS[args.to]}" ga o'tib bo'lmaydi`,
      order,
    };
  }

  // expectedFrom — ikki operator bir vaqtda bosganda ikkinchisi rad etiladi
  const updated = await repo.updateStatus({
    id: args.orderId,
    to: args.to,
    actor: args.actor,
    expectedFrom: from,
  });

  if (!updated) {
    return {
      ok: false,
      code: "CONFLICT",
      message: "Buyurtma holati shu orada o'zgardi, qayta urinib ko'ring",
    };
  }

  log.info(
    `${formatOrderCode(updated.number)}: ${from} -> ${args.to} (${args.actor})`,
  );

  // Guruhdagi chekni yangilaymiz — xato bo'lsa ham status saqlangan
  await refreshKitchenMessage(updated);

  return { ok: true, order: updated, previous: from };
}
