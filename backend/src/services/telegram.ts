import { env, telegramConfigured } from "../config/env.js";
import { createLogger } from "../lib/logger.js";
import { formatPrice } from "../lib/money.js";
import { formatOrderCode } from "../types/index.js";
import type { NotifyState, OrderRecord, OrderStatus } from "../types/index.js";
import { ALLOWED_TRANSITIONS, STATUS_EMOJI, STATUS_LABELS } from "./orderService.js";

const log = createLogger("telegram");

// ============================================================
// Telegram Bot API klienti + oshxona cheki
// ------------------------------------------------------------
// TELEGRAM_BOT_TOKEN yoki FFS_KITCHEN_CHAT_ID bo'sh bo'lsa, hech narsa
// yuborilmaydi: funksiya "SKIPPED" qaytaradi va log yoziladi.
// Server hech qachon shu sabab qulamaydi.
// ============================================================

const API_TIMEOUT_MS = 10_000;

interface BotApiResponse<T> {
  ok: boolean;
  result?: T;
  description?: string;
  error_code?: number;
}

/** Telegram Bot API ga so'rov. Xatoda Error tashlaydi. */
export async function callBotApi<T>(
  method: string,
  body: Record<string, unknown>,
): Promise<T> {
  if (!env.telegram.botToken) {
    throw new Error("TELEGRAM_BOT_TOKEN sozlanmagan");
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  try {
    const res = await fetch(
      `https://api.telegram.org/bot${env.telegram.botToken}/${method}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: controller.signal,
      },
    );

    const data = (await res.json()) as BotApiResponse<T>;
    if (!data.ok) {
      throw new Error(
        `${method}: ${data.description ?? "noma'lum xato"} (${data.error_code ?? res.status})`,
      );
    }
    return data.result as T;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error(`${method}: Telegram javob bermadi (timeout)`);
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

// ------------------------------------------------------------
// Chek matni
// ------------------------------------------------------------

/** HTML parse_mode uchun xavfsizlash */
function esc(value: string | null | undefined): string {
  if (!value) return "";
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function formatDateTime(date: Date): string {
  // Toshkent vaqti (UTC+5)
  const tashkent = new Date(date.getTime() + 5 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${pad(tashkent.getUTCDate())}.${pad(tashkent.getUTCMonth() + 1)}.${tashkent.getUTCFullYear()}` +
    ` ${pad(tashkent.getUTCHours())}:${pad(tashkent.getUTCMinutes())}`
  );
}

/** Oshxona guruhiga yuboriladigan chek (HTML) */
export function buildReceipt(order: OrderRecord): string {
  const code = formatOrderCode(order.number);
  const products = order.items.filter((i) => i.kind === "PRODUCT");
  const bumps = order.items.filter((i) => i.kind === "BUMP");

  const lines: string[] = [];

  lines.push(
    `${STATUS_EMOJI[order.status]} <b>${esc(env.brand.name)} — ${esc(STATUS_LABELS[order.status]).toUpperCase()}</b>`,
  );
  lines.push(`<b>${esc(code)}</b>`);
  lines.push("➖➖➖➖➖➖➖➖➖➖");

  // --- Mijoz ---
  lines.push(`👤 <b>${esc(order.customerName)}</b>`);
  lines.push(`📞 <a href="tel:${esc(order.customerPhone)}">${esc(order.customerPhone)}</a>`);

  if (order.deliveryType === "DELIVERY") {
    lines.push(`🛵 <b>Yetkazib berish</b>`);
    lines.push(`📍 ${esc(order.address)}`);
  } else {
    lines.push(`🏃 <b>O'zi olib ketadi</b>`);
  }

  if (order.comment) lines.push(`💬 <i>${esc(order.comment)}</i>`);

  if (order.tgUsername) lines.push(`✈️ @${esc(order.tgUsername)}`);

  lines.push("➖➖➖➖➖➖➖➖➖➖");

  // --- Buyurtma tarkibi ---
  lines.push("🧾 <b>Buyurtma:</b>");
  for (const item of products) {
    lines.push(
      `• ${esc(item.title)} × ${item.qty} — <b>${esc(formatPrice(item.lineTotal))}</b>`,
    );
    if (item.note) lines.push(`   ↳ <i>${esc(item.note)}</i>`);
  }

  if (bumps.length > 0) {
    lines.push("");
    lines.push("➕ <b>Qo'shimcha:</b>");
    for (const bump of bumps) {
      lines.push(`• ${esc(bump.title)} — <b>${esc(formatPrice(bump.lineTotal))}</b>`);
    }
  }

  lines.push("➖➖➖➖➖➖➖➖➖➖");

  // --- Summa ---
  if (bumps.length > 0) {
    lines.push(`Mahsulotlar: ${esc(formatPrice(order.itemsTotal))}`);
    lines.push(`Qo'shimcha: ${esc(formatPrice(order.bumpsTotal))}`);
  }
  lines.push(`💰 <b>JAMI: ${esc(formatPrice(order.total))}</b>`);
  if (order.deliveryType === "DELIVERY") {
    lines.push(`<i>Yetkazib berish narxi kiritilmagan — operator kelishadi.</i>`);
  }
  lines.push("");
  lines.push(`🕒 ${esc(formatDateTime(order.createdAt))}`);

  if (order.status !== "NEW") {
    lines.push(
      `📌 Holat: <b>${esc(STATUS_LABELS[order.status])}</b> · ${esc(formatDateTime(order.updatedAt))}`,
    );
  }

  return lines.join("\n");
}

// ------------------------------------------------------------
// Inline tugmalar
// ------------------------------------------------------------

interface InlineButton {
  text: string;
  callback_data: string;
}

const BUTTON_LABELS: Record<OrderStatus, string> = {
  NEW: "🆕 Yangi",
  ACCEPTED: "✅ Qabul qilish",
  COOKING: "👨‍🍳 Tayyorlanmoqda",
  ON_THE_WAY: "🛵 Yo'lga chiqdi",
  DELIVERED: "🎉 Yetkazildi",
  CANCELLED: "❌ Bekor qilish",
};

/** callback_data: "o:<orderId>:<STATUS>" (Telegram chegarasi 64 bayt) */
export function buildCallbackData(orderId: string, status: OrderStatus): string {
  return `o:${orderId}:${status}`;
}

export function parseCallbackData(
  data: string,
): { orderId: string; status: OrderStatus } | null {
  const parts = data.split(":");
  if (parts.length !== 3 || parts[0] !== "o") return null;

  const orderId = parts[1];
  const status = parts[2];
  if (!orderId || !status) return null;
  if (!(status in BUTTON_LABELS)) return null;

  return { orderId, status: status as OrderStatus };
}

/**
 * Joriy statusdan ruxsat etilgan keyingi holatlar uchun tugmalar.
 * Yakuniy holatda (Yetkazildi / Bekor qilindi) tugma qolmaydi.
 */
export function buildKeyboard(order: OrderRecord): {
  inline_keyboard: InlineButton[][];
} {
  const next = ALLOWED_TRANSITIONS[order.status];

  const rows: InlineButton[][] = [];
  const forward = next.filter((s) => s !== "CANCELLED");

  // Oldinga siljitadigan tugmalar — ikkitadan
  for (let i = 0; i < forward.length; i += 2) {
    const row = forward.slice(i, i + 2).map((status) => ({
      text: BUTTON_LABELS[status],
      callback_data: buildCallbackData(order.id, status),
    }));
    rows.push(row);
  }

  // Bekor qilish — alohida qatorda
  if (next.includes("CANCELLED")) {
    rows.push([
      {
        text: BUTTON_LABELS.CANCELLED,
        callback_data: buildCallbackData(order.id, "CANCELLED"),
      },
    ]);
  }

  return { inline_keyboard: rows };
}

// ------------------------------------------------------------
// Yuborish / yangilash
// ------------------------------------------------------------

export interface NotifyResult {
  state: NotifyState;
  chatId?: string | null;
  messageId?: number | null;
  error?: string | null;
}

/**
 * Buyurtma chekini oshxona guruhiga yuboradi.
 * Sozlamalar bo'lmasa — SKIPPED. Xato bo'lsa — FAILED.
 * HECH QACHON exception tashlamaydi: buyurtma oqimi to'xtamasligi kerak.
 */
export async function sendOrderToKitchen(order: OrderRecord): Promise<NotifyResult> {
  const code = formatOrderCode(order.number);

  if (!telegramConfigured) {
    log.warn(
      `${code}: oshxona guruhiga yuborilmadi (SKIPPED) — ` +
        `${env.telegram.botToken ? "FFS_KITCHEN_CHAT_ID" : "TELEGRAM_BOT_TOKEN"} bo'sh. ` +
        `Buyurtma bazada saqlandi.`,
    );
    return { state: "SKIPPED", error: null };
  }

  try {
    const message = await callBotApi<{ message_id: number; chat: { id: number } }>(
      "sendMessage",
      {
        chat_id: env.telegram.kitchenChatId,
        text: buildReceipt(order),
        parse_mode: "HTML",
        disable_web_page_preview: true,
        reply_markup: buildKeyboard(order),
        ...(env.telegram.threadId > 0
          ? { message_thread_id: env.telegram.threadId }
          : {}),
      },
    );

    log.info(`${code}: oshxona guruhiga yuborildi`, {
      chatId: env.telegram.kitchenChatId,
      messageId: message.message_id,
    });

    return {
      state: "SENT",
      chatId: String(message.chat?.id ?? env.telegram.kitchenChatId),
      messageId: message.message_id,
      error: null,
    };
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    log.error(`${code}: oshxona guruhiga yuborilmadi (FAILED): ${reason}`);
    return { state: "FAILED", error: reason };
  }
}

/**
 * Status o'zgargach guruhdagi xabarni yangilaydi.
 * Xatoni yutadi — status o'zgarishi baribir bazada qayd etilgan.
 */
export async function refreshKitchenMessage(order: OrderRecord): Promise<void> {
  if (!telegramConfigured) return;
  if (!order.kitchenChatId || !order.kitchenMessageId) return;

  try {
    await callBotApi("editMessageText", {
      chat_id: order.kitchenChatId,
      message_id: order.kitchenMessageId,
      text: buildReceipt(order),
      parse_mode: "HTML",
      disable_web_page_preview: true,
      reply_markup: buildKeyboard(order),
    });
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    // "message is not modified" — zarasiz holat
    if (reason.includes("message is not modified")) return;
    log.warn(
      `${formatOrderCode(order.number)}: guruhdagi xabarni yangilab bo'lmadi: ${reason}`,
    );
  }
}

/** callback_query ga javob (tugma bosilganda "soat" yo'qolishi uchun) */
export async function answerCallback(
  callbackQueryId: string,
  text: string,
  showAlert = false,
): Promise<void> {
  if (!env.telegram.botToken) return;
  try {
    await callBotApi("answerCallbackQuery", {
      callback_query_id: callbackQueryId,
      text: text.slice(0, 200),
      show_alert: showAlert,
    });
  } catch (error) {
    log.warn(
      `answerCallbackQuery ishlamadi: ${error instanceof Error ? error.message : error}`,
    );
  }
}
