"use client";

import { BRAND } from "@/config/brand";
import { isValidName, isValidPhone, normalizePhone } from "@/lib/format";
import { hapticSelect } from "@/lib/telegram";
import { useAppStore } from "@/store/useAppStore";

// ============================================================
// Buyurtma formasi: yetkazish turi + ism / telefon / manzil / izoh
// ============================================================

interface Props {
  showErrors: boolean;
}

export default function CheckoutForm({ showErrors }: Props) {
  const customer = useAppStore((s) => s.customer);
  const setCustomer = useAppStore((s) => s.setCustomer);
  const deliveryType = useAppStore((s) => s.deliveryType);
  const setDeliveryType = useAppStore((s) => s.setDeliveryType);

  const nameError = showErrors && !isValidName(customer.name);
  const phoneError = showErrors && !isValidPhone(customer.phone);
  const addressError =
    showErrors &&
    deliveryType === "delivery" &&
    (customer.address ?? "").trim().length < 5;

  const errorRing = "border-red-500/60 ring-4 ring-red-500/12";

  return (
    <section>
      <h2 className="display text-[22px] text-ffs-text">
        Ma'lumot<span className="text-ember">laringiz</span>
      </h2>
      <p className="mt-1.5 text-[11.5px] text-ffs-faint">
        Operator buyurtmani tasdiqlash uchun qo'ng'iroq qiladi
      </p>

      {/* ---------- Yetkazish turi ---------- */}
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        {(
          [
            { id: "delivery", title: "Yetkazib berish", emoji: "🛵" },
            { id: "pickup", title: "O'zim olaman", emoji: "🏃" },
          ] as const
        ).map((opt) => {
          const active = deliveryType === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                hapticSelect();
                setDeliveryType(opt.id);
              }}
              aria-pressed={active}
              className={`flex flex-col items-center gap-2 rounded-[18px] border px-3 py-4 transition-all duration-200 active:scale-[0.97]
                          ${
                            active
                              ? "border-transparent bg-ember-grad text-black shadow-ember-sm"
                              : "border-ffs-line bg-ffs-panel/70 text-ffs-dim"
                          }`}
            >
              <span className="text-[21px] leading-none">{opt.emoji}</span>
              <span className="text-center font-display text-[11px] uppercase leading-tight tracking-[0.08em]">
                {opt.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* ---------- Maydonlar ---------- */}
      <div className="mt-4 space-y-3.5">
        <div>
          <label
            htmlFor="ffs-name"
            className="mb-2 block font-display text-[10.5px] uppercase tracking-[0.18em] text-ffs-faint"
          >
            Ismingiz *
          </label>
          <input
            id="ffs-name"
            type="text"
            value={customer.name}
            onChange={(e) => setCustomer({ name: e.target.value })}
            placeholder="Masalan: Aziz"
            autoComplete="name"
            className={`field ${nameError ? errorRing : ""}`}
          />
          {nameError && (
            <p className="mt-2 text-[11.5px] font-semibold text-red-400">
              Ismni kamida 2 harf bilan kiriting
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="ffs-phone"
            className="mb-2 block font-display text-[10.5px] uppercase tracking-[0.18em] text-ffs-faint"
          >
            Telefon raqam *
          </label>
          <input
            id="ffs-phone"
            type="tel"
            inputMode="tel"
            value={customer.phone}
            onChange={(e) => setCustomer({ phone: normalizePhone(e.target.value) })}
            placeholder="+998 90 123 45 67"
            autoComplete="tel"
            className={`field ${phoneError ? errorRing : ""}`}
          />
          {phoneError && (
            <p className="mt-2 text-[11.5px] font-semibold text-red-400">
              To'g'ri raqam kiriting: +998XXXXXXXXX
            </p>
          )}
        </div>

        {deliveryType === "delivery" && (
          <div>
            <label
              htmlFor="ffs-address"
              className="mb-2 block font-display text-[10.5px] uppercase tracking-[0.18em] text-ffs-faint"
            >
              Manzil *
            </label>
            <textarea
              id="ffs-address"
              rows={2}
              value={customer.address ?? ""}
              onChange={(e) => setCustomer({ address: e.target.value })}
              placeholder="Tuman, ko'cha, uy / mo'ljal"
              className={`field leading-relaxed ${addressError ? errorRing : ""}`}
            />
            {addressError && (
              <p className="mt-2 text-[11.5px] font-semibold text-red-400">
                Manzilni to'liqroq yozing
              </p>
            )}
          </div>
        )}

        <div>
          <label
            htmlFor="ffs-comment"
            className="mb-2 block font-display text-[10.5px] uppercase tracking-[0.18em] text-ffs-faint"
          >
            Buyurtmaga izoh
          </label>
          <textarea
            id="ffs-comment"
            rows={2}
            maxLength={300}
            value={customer.comment ?? ""}
            onChange={(e) => setCustomer({ comment: e.target.value })}
            placeholder="Masalan: 19:00 ga yetkazilsin"
            className="field leading-relaxed"
          />
        </div>
      </div>

      {/* ---------- Eslatma ---------- */}
      <div className="mt-4 rounded-[18px] border border-ffs-flame/25 bg-ffs-ember/7 p-4">
        <p className="text-[11.5px] leading-relaxed text-ffs-dim">
          {BRAND.deliveryNote} Yetkazish summasi yakuniy hisobga kiritilmagan.
        </p>
        <p className="mt-2 font-display text-[12px] uppercase tracking-[0.14em] text-ffs-flame">
          {BRAND.phonePretty}
        </p>
      </div>
    </section>
  );
}
