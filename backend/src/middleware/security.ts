import { timingSafeEqual } from "node:crypto";
import type { CorsOptions } from "cors";
import type { NextFunction, Request, RequestHandler, Response } from "express";
import { env } from "../config/env.js";
import { createLogger } from "../lib/logger.js";
import { verifyInitData, readInitDataUnsafe } from "../lib/initData.js";
import type { InitDataUser } from "../lib/initData.js";
import { HttpError } from "./errors.js";

const log = createLogger("security");

// ============================================================
// CORS
// ============================================================

/**
 * CORS_ORIGINS bo'sh bo'lsa — hamma domenga ruxsat (faqat dev uchun qulay).
 * To'ldirilgan bo'lsa — faqat ro'yxatdagilar.
 * Telegram Mini App web.telegram.org va bot domenidan ochiladi, shuning
 * uchun ro'yxatga frontend domeningizni qo'shishni unutmang.
 */
export function buildCorsOptions(): CorsOptions {
  const allowed = env.corsOrigins;

  return {
    origin(origin, callback) {
      // Origin bo'lmasligi mumkin: curl, server-to-server, Telegram webhook
      if (!origin) return callback(null, true);

      if (allowed.length === 0) {
        if (env.isProduction) {
          log.warn(
            `CORS_ORIGINS bo'sh — "${origin}" ga ruxsat berildi. Ishlab chiqarishda to'ldiring!`,
          );
        }
        return callback(null, true);
      }

      if (allowed.includes(origin) || allowed.includes("*")) {
        return callback(null, true);
      }

      log.warn(`CORS rad etildi: ${origin}`);
      return callback(new HttpError(403, `CORS: "${origin}" ga ruxsat yo'q`));
    },
    credentials: false,
    methods: ["GET", "POST", "PATCH", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "X-Telegram-Init-Data",
      "X-Admin-Token",
      "X-Telegram-Bot-Api-Secret-Token",
    ],
    maxAge: 86_400,
  };
}

// ============================================================
// Admin token (PATCH /api/orders/:id/status, GET /api/orders)
// ============================================================

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export const requireAdmin: RequestHandler = (req, _res, next) => {
  const expected = env.security.adminToken;

  if (!expected) {
    // Ataylab 503: token sozlanmagan bo'lsa endpoint OCHIQ qolmaydi
    next(
      new HttpError(
        503,
        "ADMIN_API_TOKEN sozlanmagan — bu endpoint o'chirilgan. .env ga qiymat yozing.",
      ),
    );
    return;
  }

  const header = req.get("x-admin-token") ?? "";
  const bearer = (req.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  const provided = header || bearer;

  if (!provided || !safeEqual(provided, expected)) {
    next(new HttpError(401, "Ruxsat yo'q: x-admin-token noto'g'ri"));
    return;
  }

  next();
};

// ============================================================
// Telegram initData (POST /api/orders)
// ============================================================

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      /** Imzosi tekshirilgan Telegram foydalanuvchisi (bo'lsa) */
      tgUser?: InitDataUser | null;
      /** Imzo haqiqatan tekshirildimi */
      tgVerified?: boolean;
    }
  }
}

/**
 * VERIFY_TELEGRAM_INIT_DATA=true bo'lsa imzoni majburiy tekshiradi.
 * false bo'lsa — faqat ma'lumot sifatida o'qiydi va o'tkazib yuboradi
 * (shunda frontend'ni brauzerda ham sinab ko'rish mumkin).
 */
export const telegramAuth: RequestHandler = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  const initData =
    req.get("x-telegram-init-data") ??
    (typeof (req.body as { telegram?: { initData?: string } })?.telegram?.initData ===
    "string"
      ? (req.body as { telegram: { initData: string } }).telegram.initData
      : "");

  if (!env.security.verifyInitData) {
    req.tgUser = readInitDataUnsafe(initData);
    req.tgVerified = false;
    next();
    return;
  }

  if (!env.telegram.botToken) {
    next(
      new HttpError(
        503,
        "VERIFY_TELEGRAM_INIT_DATA yoqilgan, lekin TELEGRAM_BOT_TOKEN bo'sh",
      ),
    );
    return;
  }

  const result = verifyInitData(
    initData,
    env.telegram.botToken,
    env.security.initDataMaxAge,
  );

  if (!result.ok) {
    log.warn(`initData tekshiruvi muvaffaqiyatsiz: ${result.reason}`);
    next(new HttpError(401, `Telegram tekshiruvi o'tmadi: ${result.reason}`));
    return;
  }

  req.tgUser = result.user;
  req.tgVerified = true;
  next();
};

// ============================================================
// Oddiy rate limit (xotirada, tashqi bog'liqliksiz)
// ============================================================

interface Bucket {
  count: number;
  resetAt: number;
}

export function createRateLimiter(options: {
  windowMs: number;
  max: number;
  message: string;
}): RequestHandler {
  const buckets = new Map<string, Bucket>();

  // Eskirgan yozuvlarni vaqti-vaqti bilan tozalash
  const sweeper = setInterval(() => {
    const now = Date.now();
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(key);
    }
  }, 60_000);
  sweeper.unref();

  return (req, res, next) => {
    const key = req.ip ?? req.socket.remoteAddress ?? "unknown";
    const now = Date.now();

    let bucket = buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + options.windowMs };
      buckets.set(key, bucket);
    }

    bucket.count += 1;

    const remaining = Math.max(0, options.max - bucket.count);
    res.setHeader("X-RateLimit-Limit", String(options.max));
    res.setHeader("X-RateLimit-Remaining", String(remaining));

    if (bucket.count > options.max) {
      const retryAfter = Math.ceil((bucket.resetAt - now) / 1000);
      res.setHeader("Retry-After", String(retryAfter));
      next(new HttpError(429, options.message));
      return;
    }

    next();
  };
}
