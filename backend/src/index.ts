import { createApp } from "./app.js";
import { describeConfig, env, telegramConfigured } from "./config/env.js";
import { closeRepo, initRepo } from "./db/index.js";
import { createLogger } from "./lib/logger.js";

const log = createLogger("server");

async function main(): Promise<void> {
  // 1. Ma'lumotlar bazasi (yoki xotira rejimi)
  const repo = await initRepo();

  // 2. Sozlamalar holatini ko'rsatish
  log.info(`FFS Backend ishga tushmoqda...`);
  for (const [key, value] of Object.entries(describeConfig(repo.kind))) {
    log.info(`  ${key.padEnd(18)} ${value}`);
  }

  if (!telegramConfigured) {
    log.warn(
      "Oshxona guruhi ULANMAGAN. Buyurtmalar saqlanadi va API 201 qaytaradi, " +
        "guruhga yuborish esa SKIPPED holatida log qilinadi. " +
        "Ulash uchun .env ga TELEGRAM_BOT_TOKEN va FFS_KITCHEN_CHAT_ID yozing.",
    );
  }

  // 3. Serverni ko'tarish
  const app = createApp();
  const server = app.listen(env.port, () => {
    log.info(`Tayyor: http://localhost:${env.port}  (saqlash: ${repo.kind})`);
  });

  server.on("error", (error) => {
    log.error(`Serverni ishga tushirib bo'lmadi: ${error.message}`);
    process.exit(1);
  });

  // 4. Toza yopilish
  let shuttingDown = false;
  const shutdown = async (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    log.info(`${signal} — server yopilmoqda...`);

    server.close(() => log.info("HTTP server yopildi"));

    try {
      await closeRepo();
    } catch (error) {
      log.warn(`Bazani yopishda xato: ${error instanceof Error ? error.message : error}`);
    }

    // Ochiq ulanishlar uchun qisqa muhlat
    setTimeout(() => process.exit(0), 1500).unref();
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));

  // 5. Kutilmagan xatolarda server qulab tushmasin
  process.on("unhandledRejection", (reason) => {
    log.error(`Ushlanmagan promise rad etildi: ${String(reason)}`);
  });
  process.on("uncaughtException", (error) => {
    log.error(`Ushlanmagan istisno: ${error.message}`);
    if (!env.isProduction && error.stack) console.error(error.stack);
  });
}

main().catch((error) => {
  log.error(`Ishga tushirib bo'lmadi: ${error instanceof Error ? error.message : error}`);
  process.exit(1);
});
