import { createHmac, timingSafeEqual } from "node:crypto";

// ============================================================
// Telegram WebApp initData imzosini tekshirish
// Hujjat: https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
// ============================================================

export interface InitDataUser {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
  language_code?: string;
}

export type InitDataResult =
  | { ok: true; user: InitDataUser | null; authDate: Date }
  | { ok: false; reason: string };

function safeCompareHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  try {
    return timingSafeEqual(Buffer.from(a, "hex"), Buffer.from(b, "hex"));
  } catch {
    return false;
  }
}

/**
 * initData satrini bot tokeni yordamida tekshiradi.
 * @param initData  Frontend yuborgan xom satr (X-Telegram-Init-Data)
 * @param botToken  @BotFather bergan token
 * @param maxAgeSec Imzo amal qilish muddati (soniya)
 */
export function verifyInitData(
  initData: string,
  botToken: string,
  maxAgeSec: number,
): InitDataResult {
  if (!initData) return { ok: false, reason: "initData bo'sh" };
  if (!botToken) return { ok: false, reason: "bot token sozlanmagan" };

  let params: URLSearchParams;
  try {
    params = new URLSearchParams(initData);
  } catch {
    return { ok: false, reason: "initData formati noto'g'ri" };
  }

  const hash = params.get("hash");
  if (!hash) return { ok: false, reason: "hash yo'q" };

  // hash'dan boshqa barcha maydonlar alifbo tartibida "key=value\n" ko'rinishida
  const checkString = [...params.entries()]
    .filter(([key]) => key !== "hash")
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([key, value]) => `${key}=${value}`)
    .join("\n");

  const secretKey = createHmac("sha256", "WebAppData").update(botToken).digest();
  const computed = createHmac("sha256", secretKey).update(checkString).digest("hex");

  if (!safeCompareHex(computed, hash)) {
    return { ok: false, reason: "imzo mos kelmadi" };
  }

  // Eskirganini tekshirish
  const authDateRaw = Number.parseInt(params.get("auth_date") ?? "", 10);
  if (!Number.isFinite(authDateRaw)) {
    return { ok: false, reason: "auth_date yo'q" };
  }
  const authDate = new Date(authDateRaw * 1000);
  const ageSec = (Date.now() - authDate.getTime()) / 1000;
  if (maxAgeSec > 0 && ageSec > maxAgeSec) {
    return { ok: false, reason: "initData eskirgan" };
  }

  // Foydalanuvchi ma'lumoti
  let user: InitDataUser | null = null;
  const userRaw = params.get("user");
  if (userRaw) {
    try {
      user = JSON.parse(userRaw) as InitDataUser;
    } catch {
      user = null;
    }
  }

  return { ok: true, user, authDate };
}

/**
 * Imzoni tekshirmasdan foydalanuvchini o'qiydi.
 * Faqat ma'lumot to'ldirish uchun — ishonch uchun EMAS.
 */
export function readInitDataUnsafe(initData: string): InitDataUser | null {
  if (!initData) return null;
  try {
    const raw = new URLSearchParams(initData).get("user");
    return raw ? (JSON.parse(raw) as InitDataUser) : null;
  } catch {
    return null;
  }
}
