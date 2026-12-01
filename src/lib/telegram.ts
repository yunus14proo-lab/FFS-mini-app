// ============================================================
// Telegram WebApp SDK — xavfsiz (SSR/brauzer uchun) wrapper
// Brauzerda oddiy ochilganda hamma funksiya no-op bo'ladi,
// shuning uchun ilovani Telegram'dan tashqarida ham test qilish mumkin.
// ============================================================

export interface TgUser {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
  language_code?: string;
  photo_url?: string;
}

type HapticStyle = "light" | "medium" | "heavy" | "rigid" | "soft";
type NotificationType = "error" | "success" | "warning";

interface TelegramWebApp {
  initData: string;
  initDataUnsafe: { user?: TgUser; start_param?: string };
  version: string;
  platform: string;
  colorScheme: "light" | "dark";
  themeParams: Record<string, string>;
  isExpanded: boolean;
  viewportStableHeight: number;
  ready: () => void;
  expand: () => void;
  close: () => void;
  openLink: (url: string) => void;
  openTelegramLink: (url: string) => void;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
  disableVerticalSwipes?: () => void;
  HapticFeedback?: {
    impactOccurred: (style: HapticStyle) => void;
    notificationOccurred: (type: NotificationType) => void;
    selectionChanged: () => void;
  };
  BackButton?: {
    isVisible: boolean;
    show: () => void;
    hide: () => void;
    onClick: (cb: () => void) => void;
    offClick: (cb: () => void) => void;
  };
  MainButton?: {
    text: string;
    isVisible: boolean;
    show: () => void;
    hide: () => void;
    setText: (t: string) => void;
    onClick: (cb: () => void) => void;
    offClick: (cb: () => void) => void;
    showProgress: (leaveActive?: boolean) => void;
    hideProgress: () => void;
  };
  CloudStorage?: {
    setItem: (k: string, v: string, cb?: (err: string | null, ok?: boolean) => void) => void;
    getItem: (k: string, cb: (err: string | null, value?: string) => void) => void;
    removeItem: (k: string, cb?: (err: string | null, ok?: boolean) => void) => void;
  };
  showAlert?: (msg: string, cb?: () => void) => void;
  showConfirm?: (msg: string, cb?: (ok: boolean) => void) => void;
}

declare global {
  interface Window {
    Telegram?: { WebApp?: TelegramWebApp };
  }
}

/** WebApp obyekti (faqat client'da) */
export function tg(): TelegramWebApp | null {
  if (typeof window === "undefined") return null;
  return window.Telegram?.WebApp ?? null;
}

/** Haqiqatan Telegram ichida ochilganmi? */
export function isTelegramEnv(): boolean {
  const w = tg();
  return Boolean(w && w.initData !== undefined && w.platform && w.platform !== "unknown");
}

/** Ilova yuklanganda bir marta chaqiriladi */
export function initTelegram(): void {
  const w = tg();
  if (!w) return;
  try {
    w.ready();
    w.expand();
    // Ember dizayni — Telegram ramkasi ham qorong'i bo'lsin
    w.setHeaderColor?.("#0E0C11");
    w.setBackgroundColor?.("#0E0C11");
    // Bottom sheet'lar bilan konflikt bo'lmasligi uchun
    w.disableVerticalSwipes?.();
  } catch {
    /* eski Telegram versiyalari — jim o'tamiz */
  }
}

export function getTgUser(): TgUser | null {
  return tg()?.initDataUnsafe?.user ?? null;
}

export function getInitData(): string {
  return tg()?.initData ?? "";
}

// ---------- Haptics ----------

export function hapticTap(style: HapticStyle = "light"): void {
  try {
    tg()?.HapticFeedback?.impactOccurred(style);
  } catch {
    /* no-op */
  }
}

export function hapticNotify(type: NotificationType = "success"): void {
  try {
    tg()?.HapticFeedback?.notificationOccurred(type);
  } catch {
    /* no-op */
  }
}

export function hapticSelect(): void {
  try {
    tg()?.HapticFeedback?.selectionChanged();
  } catch {
    /* no-op */
  }
}

// ---------- Back button ----------

export function showBackButton(cb: () => void): () => void {
  const w = tg();
  const btn = w?.BackButton;
  if (!btn) return () => {};
  try {
    btn.onClick(cb);
    btn.show();
  } catch {
    return () => {};
  }
  return () => {
    try {
      btn.offClick(cb);
      btn.hide();
    } catch {
      /* no-op */
    }
  };
}

// ---------- Linklar / dialoglar ----------

/** Telefon qo'ng'iroq (tel:) — Telegram ichida ham tashqarida ham ishlaydi */
export function callPhone(phoneHref: string): void {
  hapticTap("medium");
  if (typeof window === "undefined") return;
  // tel: linkini Telegram openLink qabul qilmaydi, to'g'ridan-to'g'ri ochamiz
  window.location.href = phoneHref;
}

export function alertDialog(message: string): void {
  const w = tg();
  if (w?.showAlert) {
    w.showAlert(message);
    return;
  }
  if (typeof window !== "undefined") window.alert(message);
}

export function confirmDialog(message: string): Promise<boolean> {
  const w = tg();
  return new Promise((resolve) => {
    if (w?.showConfirm) {
      w.showConfirm(message, (ok) => resolve(Boolean(ok)));
      return;
    }
    if (typeof window !== "undefined") resolve(window.confirm(message));
    else resolve(false);
  });
}

export function closeApp(): void {
  tg()?.close();
}

// ---------- CloudStorage ----------

/**
 * CloudStorage faqat Bot API 6.9+ da mavjud.
 * Eski versiyada chaqirsak Telegram SDK konsolga xato yozadi —
 * shuning uchun oldindan versiyani tekshiramiz.
 */
function supportsCloudStorage(): boolean {
  const w = tg();
  if (!w?.CloudStorage) return false;
  const [major = 0, minor = 0] = (w.version || "0.0").split(".").map(Number);
  return major > 6 || (major === 6 && minor >= 9);
}

export function cloudGet(key: string): Promise<string | null> {
  const cs = supportsCloudStorage() ? tg()?.CloudStorage : null;
  if (!cs) return Promise.resolve(null);
  return new Promise((resolve) => {
    let settled = false;
    const done = (v: string | null) => {
      if (!settled) {
        settled = true;
        resolve(v);
      }
    };
    // CloudStorage javob bermasa ilova muzlab qolmasligi uchun timeout
    const t = setTimeout(() => done(null), 1500);
    try {
      cs.getItem(key, (err, value) => {
        clearTimeout(t);
        done(err ? null : value ?? null);
      });
    } catch {
      clearTimeout(t);
      done(null);
    }
  });
}

export function cloudSet(key: string, value: string): Promise<boolean> {
  const cs = supportsCloudStorage() ? tg()?.CloudStorage : null;
  if (!cs) return Promise.resolve(false);
  return new Promise((resolve) => {
    try {
      cs.setItem(key, value, (err, ok) => resolve(!err && Boolean(ok)));
    } catch {
      resolve(false);
    }
  });
}

export function cloudRemove(key: string): Promise<boolean> {
  const cs = supportsCloudStorage() ? tg()?.CloudStorage : null;
  if (!cs) return Promise.resolve(false);
  return new Promise((resolve) => {
    try {
      cs.removeItem(key, (err, ok) => resolve(!err && Boolean(ok)));
    } catch {
      resolve(false);
    }
  });
}
