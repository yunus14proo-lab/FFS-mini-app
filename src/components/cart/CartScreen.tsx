"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import CheckoutForm from "@/components/cart/CheckoutForm";
import OrderBumpSection from "@/components/cart/OrderBumpSection";
import OrderSuccess from "@/components/cart/OrderSuccess";
import ProductImage from "@/components/ui/ProductImage";
import QtyStepper from "@/components/ui/QtyStepper";
import { ArrowIcon, CloseIcon } from "@/components/ui/Icons";
import { BRAND } from "@/config/brand";
import { BUMP_OFFERS } from "@/data/products";
import { formatPrice, isValidName, isValidPhone } from "@/lib/format";
import {
  confirmDialog,
  getInitData,
  getTgUser,
  hapticNotify,
  hapticTap,
} from "@/lib/telegram";
import { api } from "@/services/api";
import { useAppStore } from "@/store/useAppStore";
import {
  bumpsTotal,
  countItems,
  grandTotal,
  linesTotal,
  useCartStore,
} from "@/store/useCartStore";
import type { OrderPayload, OrderResponse } from "@/types";

// ============================================================
// Savatcha + Order Bump + Buyurtma yuborish
// ============================================================

export default function CartScreen() {
  const lines = useCartStore((s) => s.lines);
  const bumpIds = useCartStore((s) => s.bumpIds);
  const setQty = useCartStore((s) => s.setQty);
  const removeLine = useCartStore((s) => s.removeLine);
  const clear = useCartStore((s) => s.clear);

  const setTab = useAppStore((s) => s.setTab);
  const openProduct = useAppStore((s) => s.openProduct);
  const customer = useAppStore((s) => s.customer);
  const setCustomer = useAppStore((s) => s.setCustomer);
  const deliveryType = useAppStore((s) => s.deliveryType);
  const showToast = useAppStore((s) => s.showToast);

  const [showErrors, setShowErrors] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<OrderResponse | null>(null);
  const [submittedTotal, setSubmittedTotal] = useState(0);

  // Telegram profilidan ismni bir marta oldindan to'ldiramiz
  useEffect(() => {
    if (customer.name.trim()) return;
    const u = getTgUser();
    if (u?.first_name) {
      setCustomer({
        name: [u.first_name, u.last_name].filter(Boolean).join(" "),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const itemsSum = linesTotal(lines);
  const bumpsSum = bumpsTotal(bumpIds);
  const total = grandTotal(lines, bumpIds);
  const itemCount = countItems(lines);
  const selectedBumps = BUMP_OFFERS.filter((b) => bumpIds.includes(b.id));

  const formValid =
    isValidName(customer.name) &&
    isValidPhone(customer.phone) &&
    (deliveryType === "pickup" || (customer.address ?? "").trim().length >= 5);

  // ---------- Buyurtma yuborish ----------
  const submit = async () => {
    if (lines.length === 0) return;

    if (!formValid) {
      setShowErrors(true);
      hapticNotify("error");
      showToast("Ism, telefon va manzilni to'ldiring", "error");
      document
        .getElementById("ffs-checkout")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    setSubmitting(true);
    hapticTap("medium");

    const u = getTgUser();
    const payload: OrderPayload = {
      items: lines.map((l) => ({
        productId: l.productId,
        title: l.title,
        price: l.price,
        qty: l.qty,
        note: l.note,
      })),
      bumps: selectedBumps.map((b) => ({
        productId: b.id,
        title: b.title,
        price: b.price,
        qty: 1,
      })),
      customer: {
        name: customer.name.trim(),
        phone: customer.phone.trim(),
        address:
          deliveryType === "delivery" ? (customer.address ?? "").trim() : undefined,
        comment: (customer.comment ?? "").trim() || undefined,
      },
      deliveryType,
      itemsTotal: itemsSum + bumpsSum,
      total,
      telegram: u
        ? {
            userId: u.id,
            username: u.username,
            firstName: u.first_name,
            lastName: u.last_name,
            languageCode: u.language_code,
            initData: getInitData(),
          }
        : { initData: getInitData() },
      createdAt: new Date().toISOString(),
      source: "telegram-mini-app",
    };

    const res = await api.createOrder(payload);
    setSubmitting(false);

    if (res.ok) {
      hapticNotify("success");
      setSubmittedTotal(total);
      setResult(res.data);
      clear();
      setShowErrors(false);
    } else {
      hapticNotify("error");
      showToast(`Yuborilmadi: ${res.error}`, "error");
    }
  };

  const handleClear = async () => {
    hapticTap("medium");
    const ok = await confirmDialog("Savatchani butunlay tozalaymizmi?");
    if (ok) {
      clear();
      showToast("Savatcha tozalandi", "info");
    }
  };

  // ---------- Bo'sh savatcha ----------
  if (lines.length === 0 && !result) {
    return (
      <div className="px-5 pt-[calc(16px+var(--safe-top))]">
        <h1 className="display text-[40px] text-ffs-text">
          Savat<span className="text-ember">.</span>
        </h1>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="panel mt-7 flex flex-col items-center px-6 py-14 text-center"
        >
          <span className="orb flex h-[84px] w-[84px] items-center justify-center rounded-full">
            <span className="relative z-10 text-[38px]">🛒</span>
          </span>

          <h2 className="mt-6 font-display text-[20px] uppercase tracking-wide text-ffs-text">
            Savat bo'sh
          </h2>
          <p className="mt-2.5 max-w-[260px] text-[12.5px] leading-relaxed text-ffs-faint">
            Menyudan o'zingizga yoqqan kombo yoki burgerni tanlang — savatga bir
            bosishda qo'shiladi.
          </p>

          <button
            type="button"
            onClick={() => {
              hapticTap("light");
              setTab("catalog");
            }}
            className="btn-ember mt-7 w-full"
          >
            Menyuni ko'rish
            <ArrowIcon className="h-4 w-4" />
          </button>
        </motion.div>

        <div className="panel mt-4 p-4 text-center">
          <p className="text-[11.5px] leading-relaxed text-ffs-faint">
            Savol bo'lsa operatorga murojaat qiling
          </p>
          <p className="mt-1.5 font-display text-[13px] uppercase tracking-[0.14em] text-ffs-flame">
            {BRAND.phonePretty}
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="px-5 pt-[calc(16px+var(--safe-top))]">
        {/* ---------- Sarlavha ---------- */}
        <header className="flex items-end justify-between gap-3">
          <div>
            <h1 className="display text-[40px] text-ffs-text">
              Savat<span className="text-ember">.</span>
            </h1>
            <p className="mt-2 text-[12px] text-ffs-faint">
              {itemCount} ta mahsulot · {lines.length} pozitsiya
            </p>
          </div>
          {lines.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              className="shrink-0 pb-1 font-display text-[10.5px] uppercase tracking-[0.16em] text-ffs-faint active:text-ffs-ember"
            >
              Tozalash
            </button>
          )}
        </header>

        {/* ---------- Satrlar ---------- */}
        <section className="mt-5 space-y-2.5">
          <AnimatePresence initial={false}>
            {lines.map((line) => (
              <motion.div
                key={line.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -40, height: 0, marginBottom: 0 }}
                transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                className="panel flex gap-3.5 overflow-hidden p-3"
              >
                <button
                  type="button"
                  onClick={() => {
                    hapticTap("light");
                    openProduct(line.productId);
                  }}
                  className="shrink-0 active:scale-95"
                  aria-label={`${line.title} tafsilotlari`}
                >
                  <ProductImage
                    src={line.image}
                    emoji={line.fallbackEmoji}
                    alt={line.title}
                    className="h-[74px] w-[74px] rounded-[15px]"
                    emojiClassName="text-[28px]"
                    showWatermark={false}
                  />
                </button>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="line-clamp-2 font-display text-[13px] uppercase leading-[1.1] tracking-wide text-ffs-text">
                      {line.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        hapticTap("light");
                        removeLine(line.productId);
                      }}
                      aria-label="O'chirish"
                      className="-mr-1 -mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ffs-faint active:bg-white/8 active:text-ffs-ember"
                    >
                      <CloseIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {line.note && (
                    <p className="mt-1 line-clamp-1 text-[11px] italic text-ffs-faint">
                      {line.note}
                    </p>
                  )}

                  <div className="mt-auto flex items-center justify-between gap-2 pt-2.5">
                    <QtyStepper
                      qty={line.qty}
                      size="sm"
                      onChange={(n) => setQty(line.productId, n)}
                      onZero={() => removeLine(line.productId)}
                    />
                    <span className="shrink-0 font-display text-[14px] text-ffs-gold">
                      {formatPrice(line.price * line.qty)}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </section>

        {/* ---------- Order Bump ---------- */}
        <div className="mt-9">
          <OrderBumpSection />
        </div>

        {/* ---------- Forma ---------- */}
        <div id="ffs-checkout" className="mt-9 scroll-mt-4">
          <CheckoutForm showErrors={showErrors} />
        </div>

        {/* ---------- Hisob chiptasi ---------- */}
        <section className="mt-6 overflow-hidden rounded-[22px] border border-ffs-line bg-black/35">
          <div className="space-y-3 p-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[12.5px] text-ffs-faint">
                Mahsulotlar ({itemCount})
              </span>
              <span className="font-display text-[13px] text-ffs-text">
                {formatPrice(itemsSum)}
              </span>
            </div>

            {selectedBumps.map((b) => (
              <div key={b.id} className="flex items-center justify-between gap-3">
                <span className="truncate text-[12.5px] text-ffs-faint">
                  {b.emoji} {b.title}
                </span>
                <span className="shrink-0 font-display text-[13px] text-ffs-text">
                  {formatPrice(b.price)}
                </span>
              </div>
            ))}

            <div className="flex items-center justify-between gap-3">
              <span className="text-[12.5px] text-ffs-faint">Yetkazib berish</span>
              <span className="font-display text-[11px] uppercase tracking-[0.1em] text-ffs-flame">
                {deliveryType === "pickup" ? "O'zim olaman" : "Kelishiladi"}
              </span>
            </div>
          </div>

          {/* Teshikli ajratgich */}
          <div className="relative h-[1px] bg-white/10">
            <span className="absolute -left-2 -top-2 h-4 w-4 rounded-full bg-ffs-base" />
            <span className="absolute -right-2 -top-2 h-4 w-4 rounded-full bg-ffs-base" />
          </div>

          <div className="flex items-end justify-between gap-3 p-4">
            <span className="font-display text-[13px] uppercase tracking-[0.18em] text-ffs-text">
              Jami
            </span>
            <span className="font-display text-[26px] leading-none text-ffs-gold">
              {formatPrice(total)}
            </span>
          </div>
        </section>

        <p className="mt-4 text-center text-[11px] leading-relaxed text-ffs-faint">
          Buyurtmani yuborgach operator {BRAND.phonePretty} raqamidan aloqaga
          chiqadi va yetkazish shartlarini kelishadi.
        </p>
      </div>

      {/* ---------- Sticky yuborish paneli ---------- */}
      <div
        className="pointer-events-none fixed inset-x-0 z-40 mx-auto w-full max-w-[480px] px-4"
        style={{ bottom: "calc(90px + var(--safe-bottom))" }}
      >
        <button
          type="button"
          onClick={submit}
          disabled={submitting}
          className="btn-ember pointer-events-auto w-full py-4 text-[15px]"
        >
          {submitting ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-black/30 border-t-black" />
              Yuborilmoqda
            </>
          ) : (
            <>
              Buyurtmani yuborish
              <span className="opacity-60">·</span>
              {formatPrice(total)}
            </>
          )}
        </button>
      </div>

      {/* ---------- Muvaffaqiyat ---------- */}
      <OrderSuccess
        result={result}
        total={submittedTotal}
        onClose={() => {
          setResult(null);
          setTab("home");
        }}
      />
    </>
  );
}
