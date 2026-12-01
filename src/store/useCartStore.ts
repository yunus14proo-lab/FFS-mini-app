"use client";

import { create } from "zustand";
import { STORAGE_KEYS } from "@/config/brand";
import { BUMP_OFFERS } from "@/data/products";
import { readLocal, writeLocal } from "@/lib/storage";
import type { CartLine, Product } from "@/types";

// ============================================================
// Savatcha store'i
// localStorage'ga avtomatik saqlanadi (ilova yopilib ochilsa ham qoladi)
// ============================================================

interface PersistedCart {
  lines: CartLine[];
  bumpIds: string[];
}

interface CartState {
  lines: CartLine[];
  /** Tanlangan Order Bump id'lari */
  bumpIds: string[];
  /** localStorage'dan o'qib bo'lindimi (SSR mismatch'dan saqlanish uchun) */
  hydrated: boolean;

  hydrate: () => void;
  addProduct: (product: Product, qty?: number, note?: string) => void;
  setQty: (productId: string, qty: number) => void;
  increment: (productId: string) => void;
  decrement: (productId: string) => void;
  removeLine: (productId: string) => void;
  setNote: (productId: string, note: string) => void;
  toggleBump: (bumpId: string) => void;
  clear: () => void;
}

function persist(state: Pick<CartState, "lines" | "bumpIds">): void {
  writeLocal<PersistedCart>(STORAGE_KEYS.cart, {
    lines: state.lines,
    bumpIds: state.bumpIds,
  });
}

export const useCartStore = create<CartState>((set, get) => ({
  lines: [],
  bumpIds: [],
  hydrated: false,

  hydrate: () => {
    if (get().hydrated) return;
    const saved = readLocal<PersistedCart>(STORAGE_KEYS.cart, {
      lines: [],
      bumpIds: [],
    });
    set({
      lines: Array.isArray(saved.lines) ? saved.lines : [],
      bumpIds: Array.isArray(saved.bumpIds) ? saved.bumpIds : [],
      hydrated: true,
    });
  },

  addProduct: (product, qty = 1, note) => {
    const lines = [...get().lines];
    const idx = lines.findIndex((l) => l.productId === product.id);

    if (idx >= 0) {
      lines[idx] = {
        ...lines[idx],
        qty: Math.min(99, lines[idx].qty + qty),
        note: note !== undefined ? note : lines[idx].note,
      };
    } else {
      lines.push({
        id: product.id,
        productId: product.id,
        title: product.title,
        price: product.price,
        qty: Math.max(1, Math.min(99, qty)),
        image: product.image,
        fallbackEmoji: product.fallbackEmoji,
        note: note?.trim() || undefined,
      });
    }

    const next = { lines, bumpIds: get().bumpIds };
    set(next);
    persist(next);
  },

  setQty: (productId, qty) => {
    const lines =
      qty <= 0
        ? get().lines.filter((l) => l.productId !== productId)
        : get().lines.map((l) =>
            l.productId === productId ? { ...l, qty: Math.min(99, qty) } : l,
          );
    const next = { lines, bumpIds: get().bumpIds };
    set(next);
    persist(next);
  },

  increment: (productId) => {
    const line = get().lines.find((l) => l.productId === productId);
    get().setQty(productId, (line?.qty ?? 0) + 1);
  },

  decrement: (productId) => {
    const line = get().lines.find((l) => l.productId === productId);
    get().setQty(productId, (line?.qty ?? 0) - 1);
  },

  removeLine: (productId) => {
    const next = {
      lines: get().lines.filter((l) => l.productId !== productId),
      bumpIds: get().bumpIds,
    };
    set(next);
    persist(next);
  },

  setNote: (productId, note) => {
    const next = {
      lines: get().lines.map((l) =>
        l.productId === productId ? { ...l, note: note.trim() || undefined } : l,
      ),
      bumpIds: get().bumpIds,
    };
    set(next);
    persist(next);
  },

  toggleBump: (bumpId) => {
    const current = get().bumpIds;
    const bumpIds = current.includes(bumpId)
      ? current.filter((id) => id !== bumpId)
      : [...current, bumpId];
    const next = { lines: get().lines, bumpIds };
    set(next);
    persist(next);
  },

  clear: () => {
    const next = { lines: [] as CartLine[], bumpIds: [] as string[] };
    set(next);
    persist(next);
  },
}));

// ------------------------------------------------------------
// Hisob-kitob yordamchilari (store'dan tashqarida — qayta render'ni kamaytiradi)
// ------------------------------------------------------------

export function countItems(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + l.qty, 0);
}

export function linesTotal(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + l.price * l.qty, 0);
}

export function bumpsTotal(bumpIds: string[]): number {
  return BUMP_OFFERS.filter((b) => bumpIds.includes(b.id)).reduce(
    (sum, b) => sum + b.price,
    0,
  );
}

export function grandTotal(lines: CartLine[], bumpIds: string[]): number {
  return linesTotal(lines) + bumpsTotal(bumpIds);
}
