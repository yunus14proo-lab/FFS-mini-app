"use client";

import { motion } from "framer-motion";
import { BUMP_OFFERS } from "@/data/products";
import { formatPrice } from "@/lib/format";
import { hapticSelect } from "@/lib/telegram";
import { useCartStore } from "@/store/useCartStore";

// ============================================================
// Order Bump — qo'shimcha takliflar (switch bilan)
// ============================================================

export default function OrderBumpSection() {
  const bumpIds = useCartStore((s) => s.bumpIds);
  const toggleBump = useCartStore((s) => s.toggleBump);

  return (
    <section>
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h2 className="display text-[22px] text-ffs-text">
            Yana <span className="text-ember">qo'shamizmi?</span>
          </h2>
          <p className="mt-1.5 text-[11.5px] text-ffs-faint">
            Bir bosishda qo'shiladi — alohida buyurtmadan arzon
          </p>
        </div>
      </div>

      <div className="space-y-2.5">
        {BUMP_OFFERS.map((bump) => {
          const active = bumpIds.includes(bump.id);
          return (
            <button
              key={bump.id}
              type="button"
              onClick={() => {
                hapticSelect();
                toggleBump(bump.id);
              }}
              aria-pressed={active}
              className={`flex w-full items-center gap-3.5 rounded-[20px] border p-3.5 text-left
                          transition-all duration-200 active:scale-[0.985]
                          ${
                            active
                              ? "border-ffs-flame/45 bg-ffs-panel shadow-ember"
                              : "border-ffs-line bg-ffs-panel/70"
                          }`}
            >
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] text-[20px] transition-all duration-200 ${
                  active ? "bg-ember-grad shadow-ember-sm" : "bg-white/6"
                }`}
              >
                {bump.emoji}
              </span>

              <span className="min-w-0 flex-1">
                <span className="block font-display text-[13px] uppercase leading-[1.15] tracking-wide text-ffs-text">
                  {bump.title}
                </span>
                <span className="mt-0.5 block truncate text-[11.5px] text-ffs-faint">
                  {bump.subtitle}
                </span>
                <span
                  className={`mt-1.5 block font-display text-[12.5px] ${
                    active ? "text-ffs-gold" : "text-ffs-flame"
                  }`}
                >
                  + {formatPrice(bump.price)}
                </span>
              </span>

              {/* Switch */}
              <span
                className={`relative flex h-[30px] w-[52px] shrink-0 items-center rounded-full px-[3px] transition-colors duration-250 ${
                  active ? "bg-ember-grad" : "bg-white/10"
                }`}
              >
                <motion.span
                  layout
                  transition={{ type: "spring", damping: 26, stiffness: 420 }}
                  className={`block h-[24px] w-[24px] rounded-full ${
                    active ? "bg-black" : "bg-white/70"
                  }`}
                  style={{ marginLeft: active ? "22px" : "0px" }}
                />
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
