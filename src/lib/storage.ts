import { cloudGet, cloudRemove, cloudSet } from "@/lib/telegram";

// ============================================================
// Yagona storage qatlami:
//   1) localStorage — tezkor, sinxron (asosiy manba)
//   2) Telegram CloudStorage — qurilmalar o'rtasida sinxronlash (best-effort)
// Ikkisi ham mavjud bo'lmasa — jim ravishda o'tkazib yuboriladi.
// ============================================================

function hasLocal(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const k = "__ffs_probe__";
    window.localStorage.setItem(k, "1");
    window.localStorage.removeItem(k);
    return true;
  } catch {
    return false;
  }
}

/** Sinxron o'qish (localStorage) */
export function readLocal<T>(key: string, fallback: T): T {
  if (!hasLocal()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/** Sinxron yozish (localStorage) + CloudStorage'ga fon rejimida ko'chirish */
export function writeLocal<T>(key: string, value: T): void {
  const raw = JSON.stringify(value);
  if (hasLocal()) {
    try {
      window.localStorage.setItem(key, raw);
    } catch {
      /* kvota tugagan — e'tiborsiz */
    }
  }
  void cloudSet(key, raw);
}

export function removeLocal(key: string): void {
  if (hasLocal()) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* no-op */
    }
  }
  void cloudRemove(key);
}

/**
 * Avval localStorage, bo'lmasa CloudStorage'dan o'qiydi.
 * Onboarding holati kabi "qurilmalar orasida eslansin" degan qiymatlar uchun.
 */
export async function readSynced<T>(key: string, fallback: T): Promise<T> {
  const local = readLocal<T | undefined>(key, undefined);
  if (local !== undefined) return local;

  const remote = await cloudGet(key);
  if (remote) {
    try {
      const parsed = JSON.parse(remote) as T;
      // keyingi o'qishlar tez bo'lishi uchun lokalga ko'chiramiz
      if (hasLocal()) {
        try {
          window.localStorage.setItem(key, remote);
        } catch {
          /* no-op */
        }
      }
      return parsed;
    } catch {
      return fallback;
    }
  }
  return fallback;
}
