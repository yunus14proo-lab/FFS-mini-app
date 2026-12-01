/** Uzilmas bo'shliq — "99 000" raqami bo'linmasligi uchun */
const NBSP = " ";

/** 99000 -> "99 000" */
export function formatNumber(value: number): string {
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
}

/** 99000 -> "99 000 so'm" */
export function formatPrice(value: number): string {
  return `${formatNumber(value)}${NBSP}so'm`;
}
