import { BRAND } from "@/config/brand";

/** Uzilmas bo'shliq — "99 000" raqami satr oxirida bo'linmasligi uchun */
const NBSP = " ";

/** 99000 -> "99 000" */
export function formatNumber(value: number): string {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
}

/** 99000 -> "99 000 so'm" */
export function formatPrice(value: number): string {
  return `${formatNumber(value)}${NBSP}${BRAND.currency}`;
}

/** Telefon raqamini input uchun yumshoq normallashtirish */
export function normalizePhone(raw: string): string {
  const digits = raw.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return "+" + digits.slice(1).replace(/\+/g, "");
  return digits;
}

/** O'zbekiston raqami minimal validatsiyasi: +998XXXXXXXXX yoki 9 xonali */
export function isValidPhone(raw: string): boolean {
  const d = raw.replace(/\D/g, "");
  if (d.startsWith("998")) return d.length === 12;
  return d.length === 9;
}

/** Ism bo'shliqlardan tozalangan va kamida 2 belgi */
export function isValidName(raw: string): boolean {
  return raw.trim().length >= 2;
}

/** "Salom, Ali" kabi vaqtga qarab salomlashish */
export function greeting(): string {
  const h = new Date().getHours();
  if (h < 6) return "Tungi ishtaha";
  if (h < 11) return "Xayrli tong";
  if (h < 17) return "Xayrli kun";
  if (h < 22) return "Xayrli kech";
  return "Xayrli kech";
}
