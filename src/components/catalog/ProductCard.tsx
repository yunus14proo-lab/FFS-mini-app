"use client";

import { motion } from "framer-motion";
import ProductImage from "@/components/ui/ProductImage";
import { PlusIcon } from "@/components/ui/Icons";
import { formatPrice } from "@/lib/format";
import { hapticNotify, hapticTap } from "@/lib/telegram";
import { useAppStore } from "@/store/useAppStore";
import { useCartStore } from "@/store/useCartStore";
import type { Product } from "@/types";

// ============================================================
// Mahsulot kartasi — qorong'i panel + olovli urg'ular
//  variant="grid"  -> katalog (2 ustun)
//  variant="snap"  -> bosh sahifadagi gorizontal qator
// ============================================================

interface Props {
  product: Product;
  variant?: "grid" | "snap";
  index?: number;
}

export default function ProductCard({ product, variant = "grid", index = 0 }: Props) {
  const openProduct = useAppStore((s) => s.openProduct);
  const showToast = useAppStore((s) => s.showToast);
  const addProduct = useCartStore((s) => s.addProduct);
  const qtyInCart = useCartStore(
    (s) => s.lines.find((l) => l.productId === product.id)?.qty ?? 0,
  );

  const quickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    addProduct(product, 1);
    hapticNotify("success");
    showToast(`${product.title} savatga qo'shildi`);
  };

  const open = () => {
    hapticTap("light");
    openProduct(product.id);
  };

  const isSnap = variant === "snap";
  const inCart = qtyInCart > 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.42,
        delay: Math.min(index * 0.04, 0.28),
        ease: [0.22, 1, 0.36, 1],
      }}
      onClick={open}
      className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-[24px]
                  border bg-ffs-panel transition-all duration-200 active:scale-[0.98]
                  ${
                    inCart
                      ? "border-ffs-flame/45 shadow-ember"
                      : "border-ffs-line shadow-pit"
                  }
                  ${isSnap ? "w-[200px] shrink-0 snap-start" : "w-full"}`}
    >
      {/* ---------- Rasm / orb ---------- */}
      <div className="relative">
        <ProductImage
          src={product.image}
          emoji={product.fallbackEmoji}
          alt={product.title}
          className="h-[136px] w-full"
          emojiClassName="text-[48px]"
          priority={index < 4}
        />

        {/* Badge'lar */}
        <div className="absolute left-2.5 top-2.5 flex flex-col items-start gap-1.5">
          {product.isHit && (
            <span className="rounded-full bg-ember-grad px-2.5 py-[3px] font-display text-[9px] uppercase tracking-[0.14em] text-black shadow-ember-sm">
              Xit
            </span>
          )}
          {product.isNew && (
            <span className="rounded-full border border-white/18 bg-black/70 px-2.5 py-[3px] font-display text-[9px] uppercase tracking-[0.14em] text-ffs-gold backdrop-blur-sm">
              Yangi
            </span>
          )}
        </div>

        {/* Savatchadagi miqdor */}
        {inCart && (
          <span className="absolute right-2.5 top-2.5 flex h-6 min-w-6 items-center justify-center rounded-full bg-ember-grad px-1.5 font-display text-[11px] leading-none text-black shadow-ember-sm">
            {qtyInCart}
          </span>
        )}

        {/* Pastki qorong'ilashtirish */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-ffs-panel to-transparent" />
      </div>

      {/* ---------- Matn ---------- */}
      <div className="flex flex-1 flex-col px-3.5 pb-3.5 pt-1">
        <h3 className="line-clamp-2 font-display text-[14.5px] uppercase leading-[1.05] tracking-wide text-ffs-text">
          {product.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-[11px] leading-snug text-ffs-faint">
          {product.short}
        </p>

        <div className="mt-auto flex items-end justify-between gap-2 pt-3.5">
          <div className="min-w-0">
            <p className="whitespace-nowrap font-display text-[15px] leading-none text-ffs-gold">
              {formatPrice(product.price)}
            </p>
            {product.prepMinutes && (
              <p className="mt-1.5 text-[10px] font-medium text-ffs-faint">
                ~{product.prepMinutes} daqiqa
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={quickAdd}
            aria-label={`${product.title} — savatga qo'shish`}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px]
                       bg-ember-grad text-black shadow-ember-sm
                       transition-transform active:scale-90"
          >
            <PlusIcon className="h-[17px] w-[17px]" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
