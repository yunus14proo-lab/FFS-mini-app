"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowIcon, CartIcon } from "@/components/ui/Icons";
import { formatPrice } from "@/lib/format";
import { hapticTap } from "@/lib/telegram";
import { useAppStore } from "@/store/useAppStore";
import { countItems, grandTotal, useCartStore } from "@/store/useCartStore";

// ============================================================
// Sticky savatcha paneli — pill navigatsiya ustida "suzadi"
// ============================================================

export default function StickyCartBar() {
  const tab = useAppStore((s) => s.tab);
  const setTab = useAppStore((s) => s.setTab);
  const lines = useCartStore((s) => s.lines);
  const bumpIds = useCartStore((s) => s.bumpIds);

  const count = countItems(lines);
  const total = grandTotal(lines, bumpIds);

  // Savatcha tab'ida o'zining yuborish paneli bor
  const visible = count > 0 && tab !== "cart";

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: "spring", damping: 28, stiffness: 320 }}
          className="pointer-events-none fixed inset-x-0 z-40 mx-auto w-full max-w-[480px] px-4"
          style={{ bottom: "calc(90px + var(--safe-bottom))" }}
        >
          <button
            type="button"
            onClick={() => {
              hapticTap("medium");
              setTab("cart");
            }}
            className="pointer-events-auto flex w-full items-center gap-3 overflow-hidden
                       rounded-[20px] bg-ember-grad px-3.5 py-3 shadow-ember-lg
                       transition-transform active:scale-[0.98]"
          >
            <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] bg-black/22">
              <CartIcon className="h-[19px] w-[19px] text-black" />
              <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-black px-1 font-display text-[10px] leading-none text-ffs-gold">
                {count > 99 ? "99" : count}
              </span>
            </span>

            <span className="min-w-0 flex-1 text-left">
              <span className="block font-display text-[15px] uppercase leading-none tracking-wide text-black">
                Savatni ko'rish
              </span>
              <span className="mt-1 block text-[11px] font-semibold text-black/60">
                {count} ta mahsulot
              </span>
            </span>

            <span className="flex shrink-0 items-center gap-1.5 font-display text-[16px] leading-none text-black">
              {formatPrice(total)}
              <ArrowIcon className="h-4 w-4" />
            </span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
