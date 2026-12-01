"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMemo } from "react";
import CategoryChips from "@/components/catalog/CategoryChips";
import ProductCard from "@/components/catalog/ProductCard";
import SearchBar from "@/components/catalog/SearchBar";
import { CATEGORIES } from "@/data/products";
import { useProducts } from "@/hooks/useProducts";
import { useAppStore } from "@/store/useAppStore";
import type { Product } from "@/types";

// ============================================================
// Katalog: jonli qidiruv + kategoriya filtrlari + tezkor qo'shish
// ============================================================

/** O'zbek apostroflari va belgilarini bir xil ko'rinishga keltirish */
function norm(s: string): string {
  return s
    .toLowerCase()
    .replace(/[ʻʼ‘’'`]/g, "")
    .replace(/[^a-z0-9Ѐ-ӿ]+/g, " ")
    .trim();
}

function matches(product: Product, q: string): boolean {
  if (!q) return true;
  const haystack = norm(
    [
      product.title,
      product.short,
      product.description,
      ...product.ingredients.map((i) => i.label),
      String(product.price),
    ].join(" "),
  );
  return norm(q)
    .split(" ")
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

export default function CatalogScreen() {
  const { products, loading } = useProducts();
  const query = useAppStore((s) => s.query);
  const categoryId = useAppStore((s) => s.categoryId);
  const setQuery = useAppStore((s) => s.setQuery);
  const setCategoryId = useAppStore((s) => s.setCategoryId);

  const filtered = useMemo(() => {
    return products
      .filter((p) => categoryId === "all" || p.categoryId === categoryId)
      .filter((p) => matches(p, query));
  }, [products, categoryId, query]);

  const activeCategory = CATEGORIES.find((c) => c.id === categoryId);

  return (
    <div className="px-5 pt-[calc(16px+var(--safe-top))]">
      {/* ---------- Sarlavha ---------- */}
      <header>
        <p className="font-display text-[11px] uppercase tracking-[0.3em] text-ffs-flame">
          {activeCategory?.title ?? "Hammasi"}
        </p>
        <h1 className="display mt-2 text-[40px] text-ffs-text">
          Menyu<span className="text-ember">.</span>
        </h1>
        <p className="mt-2 text-[12px] text-ffs-faint">
          {filtered.length} ta pozitsiya topildi
        </p>
      </header>

      {/* ---------- Qidiruv ---------- */}
      <div className="mt-5">
        <SearchBar />
      </div>

      {/* ---------- Filtrlar ---------- */}
      <div className="mt-3.5">
        <CategoryChips />
      </div>

      {/* ---------- Ro'yxat ---------- */}
      {loading && products.length === 0 ? (
        <div className="mt-5 grid grid-cols-2 gap-3.5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton h-[262px]" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="panel mt-7 flex flex-col items-center px-6 py-12 text-center"
        >
          <span className="orb flex h-[72px] w-[72px] items-center justify-center rounded-full">
            <span className="relative z-10 text-[32px]">🍔</span>
          </span>
          <h3 className="mt-5 font-display text-[18px] uppercase tracking-wide text-ffs-text">
            Topilmadi
          </h3>
          <p className="mt-2 max-w-[260px] text-[12.5px] leading-relaxed text-ffs-faint">
            {query
              ? `"${query}" bo'yicha mahsulot yo'q. Boshqa so'z bilan qidirib ko'ring.`
              : "Bu kategoriyada hozircha mahsulot yo'q."}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategoryId("all");
            }}
            className="btn-outline mt-6"
          >
            Filtrlarni tozalash
          </button>
        </motion.div>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-3.5">
          <AnimatePresence mode="popLayout">
            {filtered.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
