import { env, usePrisma } from "../config/env.js";
import { createLogger } from "../lib/logger.js";
import { MemoryOrderRepo } from "./memoryRepo.js";
import type { OrderRepo } from "./repo.js";

const log = createLogger("db");

let repo: OrderRepo | null = null;

/**
 * Repozitoriyni bir marta tayyorlaydi.
 * DATABASE_URL bor bo'lsa Prisma, yo'q bo'lsa xotira rejimi.
 * Prisma moduli ataylab DINAMIK import qilinadi — Prisma Client
 * generatsiya qilinmagan muhitda ham server ko'tarilaveradi.
 */
export async function initRepo(): Promise<OrderRepo> {
  if (repo) return repo;

  if (!usePrisma) {
    log.warn(
      "DATABASE_URL bo'sh — XOTIRA rejimi. Buyurtmalar server qayta ishga tushganda o'chadi.",
    );
    repo = new MemoryOrderRepo();
    return repo;
  }

  try {
    const { PrismaOrderRepo } = await import("./prismaRepo.js");
    const prismaRepo = new PrismaOrderRepo(env.databaseUrl);

    const alive = await prismaRepo.ping();
    if (!alive) throw new Error("ulanish tekshiruvi (SELECT 1) o'tmadi");

    log.info("PostgreSQL ga ulandi (Prisma)");
    repo = prismaRepo;
    return repo;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

    if (env.isProduction) {
      // Ishlab chiqarishda jim ravishda xotiraga o'tish — ma'lumot yo'qotish
      // demak. Shuning uchun bu yerda ataylab to'xtatamiz.
      log.error(`Bazaga ulanib bo'lmadi: ${message}`);
      throw error;
    }

    log.warn(
      `Bazaga ulanib bo'lmadi (${message}) — XOTIRA rejimiga o'tildi. Faqat dev uchun!`,
    );
    repo = new MemoryOrderRepo();
    return repo;
  }
}

/** Route'lar ichida ishlatiladi; initRepo() dan keyin chaqirilishi kerak */
export function getRepo(): OrderRepo {
  if (!repo) throw new Error("Repozitoriy hali tayyorlanmagan (initRepo chaqirilmagan)");
  return repo;
}

export async function closeRepo(): Promise<void> {
  if (!repo) return;
  await repo.disconnect();
  repo = null;
}

export type { OrderRepo } from "./repo.js";
