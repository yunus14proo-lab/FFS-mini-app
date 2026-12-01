"use client";

import { motion } from "framer-motion";
import BottomSheet from "@/components/ui/BottomSheet";
import { PhoneIcon } from "@/components/ui/Icons";
import { BRAND } from "@/config/brand";
import { formatPrice } from "@/lib/format";
import { callPhone, closeApp } from "@/lib/telegram";
import type { OrderResponse } from "@/types";

// ============================================================
// Buyurtma muvaffaqiyatli yuborilgandan keyingi ekran
// ============================================================

interface Props {
  result: OrderResponse | null;
  total: number;
  onClose: () => void;
}

export default function OrderSuccess({ result, total, onClose }: Props) {
  return (
    <BottomSheet open={Boolean(result)} onClose={onClose}>
      {result && (
        <div className="px-5 pb-8 pt-3 text-center">
          {/* Olovli belgi */}
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", damping: 16, stiffness: 260 }}
            className="relative mx-auto h-[92px] w-[92px]"
          >
            <span className="absolute -inset-4 animate-breathe rounded-full bg-ffs-ember/35 blur-2xl" />
            <span className="relative flex h-full w-full items-center justify-center rounded-[28px] bg-ember-grad shadow-ember-lg">
              <span className="text-[40px] leading-none">🔥</span>
            </span>
          </motion.div>

          <h2 className="display mt-6 text-[30px] text-ffs-text">
            Buyurtma<br />
            <span className="text-ember">qabul qilindi</span>
          </h2>

          <p className="mx-auto mt-3 max-w-[300px] text-[13px] leading-relaxed text-ffs-dim">
            {result.message}
          </p>

          {/* ---------- Chipta ---------- */}
          <div className="mt-6 overflow-hidden rounded-[20px] border border-ffs-line bg-black/35">
            <div className="flex items-center justify-between gap-3 px-4 py-3.5">
              <span className="font-display text-[10.5px] uppercase tracking-[0.18em] text-ffs-faint">
                Buyurtma raqami
              </span>
              <span className="font-display text-[16px] tabular-nums text-ffs-gold">
                {result.orderId}
              </span>
            </div>

            {/* Teshikli ajratgich */}
            <div className="relative h-[1px] bg-white/10">
              <span className="absolute -left-2 -top-2 h-4 w-4 rounded-full bg-ffs-panel" />
              <span className="absolute -right-2 -top-2 h-4 w-4 rounded-full bg-ffs-panel" />
            </div>

            <div className="flex items-center justify-between gap-3 px-4 py-3.5">
              <span className="font-display text-[10.5px] uppercase tracking-[0.18em] text-ffs-faint">
                Mahsulotlar
              </span>
              <span className="font-display text-[16px] text-ffs-text">
                {formatPrice(total)}
              </span>
            </div>

            <p className="border-t border-white/7 px-4 py-3 text-left text-[11px] leading-relaxed text-ffs-faint">
              {BRAND.deliveryNote}
            </p>
          </div>

          {result.mocked && (
            <p className="mt-3.5 rounded-[14px] border border-ffs-gold/30 bg-ffs-gold/8 px-4 py-3 text-[11.5px] font-semibold leading-relaxed text-ffs-gold">
              Test rejim: buyurtma backend'ga yuborilmadi, faqat lokal mock'da
              qayd etildi.
            </p>
          )}

          {/* ---------- Tugmalar ---------- */}
          <button
            type="button"
            onClick={() => callPhone(BRAND.phoneHref)}
            className="btn-ember mt-6 w-full py-4"
          >
            <PhoneIcon className="h-4 w-4" />
            {BRAND.phonePretty}
          </button>

          <button type="button" onClick={onClose} className="btn-outline mt-2.5 w-full">
            Menyuga qaytish
          </button>

          <button
            type="button"
            onClick={closeApp}
            className="mt-4 font-display text-[10.5px] uppercase tracking-[0.2em] text-ffs-faint active:opacity-60"
          >
            Ilovani yopish
          </button>
        </div>
      )}
    </BottomSheet>
  );
}
