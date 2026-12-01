import { Router } from "express";
import { z } from "zod";
import { env } from "../config/env.js";
import { getRepo } from "../db/index.js";
import { createLogger } from "../lib/logger.js";
import { asyncHandler, HttpError } from "../middleware/errors.js";
import {
  createRateLimiter,
  requireAdmin,
  telegramAuth,
} from "../middleware/security.js";
import {
  buildCreateOrderInput,
  orderPayloadSchema,
  priceOrder,
} from "../services/orderService.js";
import { serializeOrder } from "../services/orderView.js";
import { changeOrderStatus } from "../services/statusService.js";
import { sendOrderToKitchen } from "../services/telegram.js";
import { formatOrderCode, ORDER_STATUSES } from "../types/index.js";

const log = createLogger("orders");

export const ordersRouter: Router = Router();

// ============================================================
// POST /api/orders — buyurtma yaratish
// ============================================================

const orderLimiter = createRateLimiter({
  windowMs: 60_000,
  max: env.security.orderRateLimitPerMin,
  message: "Juda ko'p so'rov. Bir daqiqadan keyin urinib ko'ring.",
});

ordersRouter.post(
  "/orders",
  orderLimiter,
  telegramAuth,
  asyncHandler(async (req, res) => {
    // 1. Shaklni tekshirish
    const payload = orderPayloadSchema.parse(req.body);

    // 2. Narxni SERVERDAGI menyu bo'yicha qayta hisoblash
    const priced = priceOrder(payload);

    if (priced.clientTotalMismatch) {
      log.warn(
        `Mijoz summasi mos kelmadi: mijoz=${priced.clientTotal}, server=${priced.total}. ` +
          `Server summasi ishlatiladi.`,
      );
    }

    // 3. Saqlash uchun tayyorlash (telefon/manzil validatsiyasi shu yerda)
    const input = buildCreateOrderInput({
      payload,
      priced,
      clientIp: req.ip ?? null,
      trustedTgUserId: req.tgVerified && req.tgUser ? String(req.tgUser.id) : null,
    });

    // 4. Bazaga yozish
    const repo = getRepo();
    const order = await repo.createOrder(input);
    const code = formatOrderCode(order.number);

    log.info(`${code}: yangi buyurtma — ${order.total} so'm, ${order.customerPhone}`);

    // 5. Oshxona guruhiga yuborish.
    //    Sozlanmagan bo'lsa SKIPPED qaytadi — bu xato EMAS.
    const notify = await sendOrderToKitchen(order);
    await repo.setNotification({
      id: order.id,
      state: notify.state,
      chatId: notify.chatId ?? null,
      messageId: notify.messageId ?? null,
      error: notify.error ?? null,
    });

    const saved = (await repo.getOrderById(order.id)) ?? order;

    // 6. Javob — frontend'dagi OrderResponse shakliga mos
    res.status(201).json({
      ok: true,
      orderId: code,
      contactPhone: env.brand.phone,
      message:
        "Buyurtmangiz qabul qilindi. Operator tez orada aloqaga chiqadi va " +
        "yetkazib berish shartlarini kelishadi.",
      order: serializeOrder(saved),
      notify: notify.state,
      // Mijoz summasi serverdagidan farq qilgan bo'lsa frontend bilsin
      ...(priced.clientTotalMismatch
        ? { recalculated: true, clientTotal: priced.clientTotal, total: priced.total }
        : {}),
    });
  }),
);

// ============================================================
// GET /api/orders — ro'yxat (admin)
// ============================================================

const listQuerySchema = z.object({
  status: z.enum(ORDER_STATUSES).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

ordersRouter.get(
  "/orders",
  requireAdmin,
  asyncHandler(async (req, res) => {
    const query = listQuerySchema.parse(req.query);
    const { orders, total } = await getRepo().listOrders(query);

    res.json({
      ok: true,
      total,
      limit: query.limit,
      offset: query.offset,
      orders: orders.map(serializeOrder),
    });
  }),
);

// ============================================================
// GET /api/orders/:id — bitta buyurtma (admin)
// "FFS-00042" yoki "42" yoki ichki id bilan topadi
// ============================================================

ordersRouter.get(
  "/orders/:id",
  requireAdmin,
  asyncHandler(async (req, res) => {
    const order = await findOrderByAnyId(req.params.id ?? "");
    if (!order) throw new HttpError(404, "Buyurtma topilmadi");

    res.json({ ok: true, order: serializeOrder(order) });
  }),
);

// ============================================================
// PATCH /api/orders/:id/status — holatni yangilash (admin)
// ============================================================

const statusBodySchema = z.object({
  status: z.enum(ORDER_STATUSES),
  actor: z.string().max(60).optional(),
});

ordersRouter.patch(
  "/orders/:id/status",
  requireAdmin,
  asyncHandler(async (req, res) => {
    const body = statusBodySchema.parse(req.body);

    const existing = await findOrderByAnyId(req.params.id ?? "");
    if (!existing) throw new HttpError(404, "Buyurtma topilmadi");

    const result = await changeOrderStatus({
      orderId: existing.id,
      to: body.status,
      actor: body.actor ? `api:${body.actor}` : "api",
    });

    if (!result.ok) {
      const status =
        result.code === "NOT_FOUND" ? 404 : result.code === "CONFLICT" ? 409 : 422;
      throw new HttpError(status, result.message);
    }

    res.json({
      ok: true,
      previousStatus: result.previous,
      order: serializeOrder(result.order),
    });
  }),
);

// ------------------------------------------------------------
// Yordamchi: id / raqam / FFS-kod bo'yicha topish
// ------------------------------------------------------------

async function findOrderByAnyId(raw: string) {
  const repo = getRepo();
  const value = raw.trim();
  if (!value) return null;

  // "FFS-00042" yoki "42"
  const numeric = Number.parseInt(value.replace(/^FFS-?/i, ""), 10);
  if (Number.isFinite(numeric) && /^(FFS-?)?\d+$/i.test(value)) {
    const byNumber = await repo.getOrderByNumber(numeric);
    if (byNumber) return byNumber;
  }

  return repo.getOrderById(value);
}
