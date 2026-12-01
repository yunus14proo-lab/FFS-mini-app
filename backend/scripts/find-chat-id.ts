import "dotenv/config";

// ============================================================
// Oshxona guruhining chat id sini topish
//   npm run telegram:chatid
//
// Qadamlar:
//   1. Botni guruhga qo'shing va admin qiling
//   2. Guruhga istalgan xabar yozing (masalan "/id")
//   3. Shu buyruqni ishga tushiring
//   4. Chiqqan id ni .env dagi FFS_KITCHEN_CHAT_ID ga yozing
//
// DIQQAT: webhook o'rnatilgan bo'lsa getUpdates ishlamaydi.
// Avval webhook'ni o'chiring: deleteWebhook.
// ============================================================

function pick(...names: string[]): string {
  for (const name of names) {
    const value = process.env[name];
    if (value && value.trim()) return value.trim();
  }
  return "";
}

const token = pick("TELEGRAM_BOT_TOKEN", "BOT_TOKEN", "FFS_BOT_TOKEN");

interface Chat {
  id: number;
  type: string;
  title?: string;
  username?: string;
}

interface Update {
  message?: { chat: Chat };
  my_chat_member?: { chat: Chat };
  channel_post?: { chat: Chat };
}

async function main(): Promise<void> {
  if (!token) {
    console.error("✗ TELEGRAM_BOT_TOKEN bo'sh. .env ni to'ldiring.");
    process.exit(1);
  }

  const res = await fetch(`https://api.telegram.org/bot${token}/getUpdates`);
  const data = (await res.json()) as {
    ok: boolean;
    description?: string;
    result?: Update[];
  };

  if (!data.ok) {
    console.error(`✗ getUpdates ishlamadi: ${data.description}`);
    if ((data.description ?? "").includes("webhook")) {
      console.error(
        "  Webhook o'rnatilgan. Avval o'chiring:\n" +
          `  curl "https://api.telegram.org/bot<TOKEN>/deleteWebhook"`,
      );
    }
    process.exit(1);
  }

  const chats = new Map<number, Chat>();
  for (const update of data.result ?? []) {
    const chat =
      update.message?.chat ?? update.my_chat_member?.chat ?? update.channel_post?.chat;
    if (chat) chats.set(chat.id, chat);
  }

  if (chats.size === 0) {
    console.log(
      "Hech qanday chat topilmadi.\n" +
        "Botni guruhga qo'shing, guruhga bitta xabar yozing va qayta urinib ko'ring.",
    );
    return;
  }

  console.log("Topilgan chatlar:\n");
  for (const chat of chats.values()) {
    const name = chat.title ?? chat.username ?? "(shaxsiy)";
    console.log(`  ${String(chat.id).padEnd(16)} ${chat.type.padEnd(10)} ${name}`);
  }
  console.log("\nGuruh id sini .env ga yozing:");
  console.log("  FFS_KITCHEN_CHAT_ID=<yuqoridagi id>");
}

main().catch((error) => {
  console.error("✗ Xato:", error instanceof Error ? error.message : error);
  process.exit(1);
});
