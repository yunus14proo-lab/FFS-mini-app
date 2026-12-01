"use client";

import { CATEGORIES, PRODUCTS } from "@/data/products";
import { hapticSelect } from "@/lib/telegram";
import { useAppStore } from "@/store/useAppStore";

export default function CategoryChips() {
  const categoryId = useAppStore((s) => s.categoryId);
  const setCategoryId = useAppStore((s) => s.setCategoryId);

  const countFor = (id: string) =>
    id === "all" ? PRODUCTS.length : PRODUCTS.filter((p) => p.categoryId === id).length;

  return (
    <div
      className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5"
      role="tablist"
      aria-label="Kategoriyalar"
    >
      {CATEGORIES.map((c) => {
        const active = categoryId === c.id;
        return (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => {
              hapticSelect();
              setCategoryId(c.id);
            }}
            className={`chip ${active ? "chip-active" : ""}`}
          >
            <span className="text-[12px] leading-none">{c.emoji}</span>
            {c.title}
            <span
              className={`ml-0.5 font-display text-[10px] ${
                active ? "text-black/55" : "text-ffs-faint"
              }`}
            >
              {countFor(c.id)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
