"use client";

import { useEffect, useState } from "react";
import BottomSheet from "@/components/ui/BottomSheet";
import ProductImage from "@/components/ui/ProductImage";
import QtyStepper from "@/components/ui/QtyStepper";
import { ArrowIcon } from "@/components/ui/Icons";
import { BRAND } from "@/config/brand";
import { getCategoryTitle, getProductById } from "@/data/products";
import { formatPrice } from "@/lib/format";
import { hapticNotify, hapticTap } from "@/lib/telegram";
import { useAppStore } from "@/store/useAppStore";
import { useCartStore } from "@/store/useCartStore";

// ============================================================
// Mahsulot Bottom Sheet — qorong'i, katta tipografika
// ============================================================

const NOTE_MAX = 160;

export default function ProductSheet() {
  const productId = useAppStore((s) => s.sheetProductId);
  const closeProduct = useAppStore((s) => s.closeProduct);
  const showToast = useAppStore((s) => s.showToast);
  const setTab = useAppStore((s) => s.setTab);
  const addProduct = useCartStore((s) => s.addProduct);

  const product = productId ? getProductById(productId) : undefined;

  const [qty, setQty] = useState(1);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (productId) {
      setQty(1);
      setNote("");
    }
  }, [productId]);

  const open = Boolean(product);
  const total = product ? product.price * qty : 0;

  const handleAdd = (goToCart: boolean) => {
    if (!product) return;
    addProduct(product, qty, note);
    hapticNotify("success");
    showToast(
      qty > 1
        ? `${product.title} × ${qty} savatga qo'shildi`
        : `${product.title} savatga qo'shildi`,
    );
    closeProduct();
    if (goToCart) setTab("cart");
  };

  return (
    <BottomSheet
      open={open}
      onClose={closeProduct}
      footer={
        product ? (
          <div className="flex items-center gap-3">
            <QtyStepper qty={qty} onChange={setQty} min={1} size="lg" />
            <button
              type="button"
              onClick={() => handleAdd(false)}
              className="btn-ember h-[52px] flex-1 py-0"
            >
              <span className="truncate">Savatga</span>
              <span className="opacity-55">·</span>
              <span className="truncate">{formatPrice(total)}</span>
            </button>
          </div>
        ) : null
      }
    >
      {product && (
        <div className="pb-5">
          {/* ---------- Rasm ---------- */}
          <div className="relative px-5 pt-1">
            <ProductImage
              src={product.image}
              emoji={product.fallbackEmoji}
              alt={product.title}
              className="h-[205px] w-full rounded-[22px] border border-white/8"
              emojiClassName="text-[78px]"
              priority
            />

            <div className="absolute left-7 top-3 flex gap-1.5">
              {product.isHit && (
                <span className="rounded-full bg-ember-grad px-2.5 py-[3px] font-display text-[9px] uppercase tracking-[0.14em] text-black shadow-ember-sm">
                  Xit
                </span>
              )}
              {product.isNew && (
                <span className="rounded-full border border-white/18 bg-black/70 px-2.5 py-[3px] font-display text-[9px] uppercase tracking-[0.14em] text-ffs-gold">
                  Yangi
                </span>
              )}
            </div>
          </div>

          {/* ---------- Sarlavha + narx ---------- */}
          <div className="px-5 pt-5">
            <p className="font-display text-[10px] uppercase tracking-[0.28em] text-ffs-flame">
              {getCategoryTitle(product.categoryId)}
            </p>

            <h2 className="display mt-2.5 text-[30px] text-ffs-text">
              {product.title}
            </h2>

            <p className="mt-2 font-display text-[22px] leading-none text-ffs-gold">
              {formatPrice(product.price)}
            </p>

            {/* Meta */}
            <div className="mt-4 flex flex-wrap gap-2">
              {product.prepMinutes && (
                <span className="chip pointer-events-none py-1.5 text-[11px] normal-case tracking-normal">
                  ⏱ ~{product.prepMinutes} daqiqa
                </span>
              )}
              {product.serves && (
                <span className="chip pointer-events-none py-1.5 text-[11px] normal-case tracking-normal">
                  👥 {product.serves}
                </span>
              )}
            </div>

            <div className="rule-ember my-5" />

            {/* ---------- Tavsif ---------- */}
            <p className="text-[13.5px] leading-relaxed text-ffs-dim">
              {product.description}
            </p>

            {/* ---------- Tarkib ---------- */}
            <section className="mt-6">
              <h3 className="font-display text-[13px] uppercase tracking-[0.18em] text-ffs-text">
                Tarkibi
              </h3>

              <ul className="mt-3 space-y-2">
                {product.ingredients.map((ing, i) => (
                  <li
                    key={ing.label}
                    className="flex items-center gap-3 rounded-[14px] border border-white/7 bg-black/28 px-3.5 py-2.5"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ffs-ember/15 font-display text-[10px] text-ffs-flame">
                      {i + 1}
                    </span>
                    <span className="flex-1 text-[13px] font-medium text-ffs-text">
                      {ing.label}
                    </span>
                    {ing.qty && (
                      <span className="shrink-0 font-display text-[11px] text-ffs-faint">
                        {ing.qty}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </section>

            {/* ---------- Izoh ---------- */}
            <section className="mt-6">
              <div className="flex items-end justify-between gap-2">
                <h3 className="font-display text-[13px] uppercase tracking-[0.18em] text-ffs-text">
                  Izoh
                </h3>
                <span className="font-display text-[10px] text-ffs-faint">
                  {note.length}/{NOTE_MAX}
                </span>
              </div>
              <textarea
                value={note}
                maxLength={NOTE_MAX}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                placeholder="Masalan: achchiq bo'lmasin, sous alohida..."
                className="field mt-2.5 text-[14px] leading-relaxed"
              />
            </section>

            {/* ---------- Tezkor ---------- */}
            <button
              type="button"
              onClick={() => {
                hapticTap("medium");
                handleAdd(true);
              }}
              className="btn-outline mt-4 w-full"
            >
              Qo'shib savatga o'tish
              <ArrowIcon className="h-4 w-4" />
            </button>

            <p className="mt-5 text-center text-[11px] leading-relaxed text-ffs-faint">
              {BRAND.deliveryNote}
              <br />
              <span className="font-display tracking-[0.1em] text-ffs-flame">
                {BRAND.phonePretty}
              </span>
            </p>
          </div>
        </div>
      )}
    </BottomSheet>
  );
}
