import "dotenv/config";

// ============================================================
// Telegram webhook'ni o'rnatish
//   npm run telegram:setup
//
// Kerak: TELEGRAM_BOT_TOKEN va PUBLIC_BASE_URL (HTTPS).
// Lokal sinov uchun ngrok ishlatishingiz mumkin:
//   ngrok http 4000   ->  PUBLIC_BASE_URL=https://xxxx.ngrok-free.app
// ============================================================

function pick(...names: string[]): string {
  for (const name of names) {
    const value = process.env[name];
    if (value && value.trim()) return value.trim();
  }
  return "";
}

const token = pick("TELEGRAM_BOT_TOKEN", "BOT_TOKEN", "FFS_BOT_TOKEN");
const baseUrl = pick("PUBLIC_BASE_URL", "APP_URL");
const secret = pick("TELEGRAM_WEBHOOK_SECRET", "WEBHOOK_SECRET");

async function main(): Promise<void> {
  if (!token) {
    console.error("✗ TELEGRAM_BOT_TOKEN bo'sh. .env ni to'ldiring.");
    process.exit(1);
  }
  if (!baseUrl) {
    console.error("✗ PUBLIC_BASE_URL bo'sh. Masalan: https://api.ffs.uz");
    process.exit(1);
  }
  if (!baseUrl.startsWith("https://")) {
    console.error("✗ PUBLIC_BASE_URL HTTPS bo'lishi shart (Telegram talabi).");
    process.exit(1);
  }

  const url = `${baseUrl.replace(/\/+$/, "")}/api/telegram/webhook`;

  const res = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      url,
      allowed_updates: ["callback_query", "message"],
      drop_pending_updates: true,
      ...(secret ? { secret_token: secret } : {}),
    }),
  });

  const data = (await res.json()) as { ok: boolean; description?: string };

  if (!data.ok) {
    console.error(`✗ Webhook o'rnatilmadi: ${data.description}`);
    process.exit(1);
  }

  console.log(`✓ Webhook o'rnatildi: ${url}`);
  if (!secret) {
    console.log(
      "  Eslatma: TELEGRAM_WEBHOOK_SECRET bo'sh. Tavsiya: tasodifiy satr qo'ying.",
    );
  }

  // Holatni ko'rsatamiz
  const infoRes = await fetch(`https://api.telegram.org/bot${token}/getWebhookInfo`);
  const info = (await infoRes.json()) as { result?: Record<string, unknown> };
  console.log("  getWebhookInfo:", JSON.stringify(info.result, null, 2));
}

main().catch((error) => {
  console.error("✗ Xato:", error instanceof Error ? error.message : error);
  process.exit(1);
});
