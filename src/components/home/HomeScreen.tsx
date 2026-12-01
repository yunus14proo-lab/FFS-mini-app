"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import ProductCard from "@/components/catalog/ProductCard";
import StoriesRow from "@/components/home/StoriesRow";
import { ArrowIcon, PhoneIcon } from "@/components/ui/Icons";
import Marquee from "@/components/ui/Marquee";
import { BRAND } from "@/config/brand";
import { getHitProducts, PRODUCTS } from "@/data/products";
import { formatPrice, greeting } from "@/lib/format";
import { callPhone, getTgUser, hapticTap } from "@/lib/telegram";
import { useAppStore } from "@/store/useAppStore";

// ============================================================
// Bosh sahifa — "ember" dizayn
// ============================================================

export default function HomeScreen() {
  const setTab = useAppStore((s) => s.setTab);
  const setCategoryId = useAppStore((s) => s.setCategoryId);
  const openProduct = useAppStore((s) => s.openProduct);
  const [firstName, setFirstName] = useState<string>("");

  useEffect(() => {
    const u = getTgUser();
    if (u?.first_name) setFirstName(u.first_name);
  }, []);

  const hits = getHitProducts();

  const goCatalog = (categoryId = "all") => {
    hapticTap("light");
    setCategoryId(categoryId);
    setTab("catalog");
  };

  return (
    <div className="pt-[calc(16px+var(--safe-top))]">
      {/* ---------- Yuqori qator ---------- */}
      <header className="flex items-center justify-between gap-3 px-5">
        <span className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-ember-grad shadow-ember-sm">
            <span className="font-display text-[12px] uppercase tracking-[0.1em] text-black">
              F
            </span>
          </span>
          <span className="font-display text-[15px] uppercase tracking-[0.3em] text-ffs-text">
            {BRAND.name}
          </span>
        </span>

        <button
          type="button"
          onClick={() => callPhone(BRAND.phoneHref)}
          aria-label="Operatorga qo'ng'iroq qilish"
          className="flex h-10 w-10 items-center justify-center rounded-[13px] border border-white/10 bg-white/5 text-ffs-flame backdrop-blur-md transition-transform active:scale-90"
        >
          <PhoneIcon className="h-[18px] w-[18px]" />
        </button>
      </header>

      {/* ---------- Katta sarlavha ---------- */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="mt-7 px-5"
      >
        <p className="font-display text-[11px] uppercase tracking-[0.3em] text-ffs-flame">
          {greeting()}
        </p>
        <h1 className="display mt-2 text-[44px] text-ffs-text">
          {firstName ? (
            <>
              {firstName},<br />
              <span className="text-ember">nima yeymiz?</span>
            </>
          ) : (
            <>
              Bugun<br />
              <span className="text-ember">nima yeymiz?</span>
            </>
          )}
        </h1>
      </motion.div>

      {/* ---------- Stories ---------- */}
      <section className="mt-6 px-5">
        <StoriesRow />
      </section>

      {/* ---------- Brend lentasi ---------- */}
      <div className="mt-6">
        <Marquee
          items={["Tez", "Issiq", "Qarsildoq", "10:00 — 23:00", "FFS"]}
        />
      </div>

      {/* ---------- Hero ---------- */}
      <motion.section
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.08 }}
        className="relative mx-5 mt-6 overflow-hidden rounded-[26px] border border-ffs-flame/25 bg-ffs-panel p-5 shadow-ember"
      >
        {/* Olovli nur */}
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-ffs-ember/35 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-12 h-48 w-48 rounded-full bg-ffs-flame/22 blur-3xl" />
        <span className="pointer-events-none absolute -right-5 top-4 text-[120px] leading-none opacity-15">
          🍗
        </span>

        <div className="relative">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-ffs-flame/35 bg-black/40 px-3 py-1 font-display text-[9.5px] uppercase tracking-[0.2em] text-ffs-gold">
            🔥 Eng foydali
          </span>

          <h2 className="display mt-3.5 max-w-[240px] text-[27px] text-ffs-text">
            Kombo olish<br />
            <span className="text-ember">arzonroq</span>
          </h2>

          <p className="mt-2.5 max-w-[235px] text-[12.5px] leading-relaxed text-ffs-dim">
            Crunch Duo, MADINA KOMBO va 1KG — davra uchun eng foydali tanlov.
          </p>

          <button
            type="button"
            onClick={() => goCatalog("combo")}
            className="btn-ember mt-5 py-3"
          >
            Kombolarni ko'rish
            <ArrowIcon className="h-4 w-4" />
          </button>
        </div>
      </motion.section>

      {/* ---------- Xit pozitsiyalar ---------- */}
      <section className="mt-9">
        <div className="mb-4 flex items-end justify-between gap-3 px-5">
          <div>
            <h2 className="display text-[24px] text-ffs-text">
              Xit <span className="text-ember">pozitsiyalar</span>
            </h2>
            <p className="mt-1.5 text-[12px] text-ffs-faint">
              Eng ko'p buyurtma qilinadiganlar
            </p>
          </div>
          <button
            type="button"
            onClick={() => goCatalog("all")}
            className="flex shrink-0 items-center gap-1 font-display text-[11px] uppercase tracking-[0.14em] text-ffs-flame active:opacity-60"
          >
            Hammasi
            <ArrowIcon className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="no-scrollbar flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-5 pb-2">
          {hits.map((p, i) => (
            <ProductCard key={p.id} product={p} variant="snap" index={i} />
          ))}
        </div>
      </section>

      {/* ---------- Kategoriyalar ---------- */}
      <section className="mt-9 px-5">
        <h2 className="display mb-4 text-[24px] text-ffs-text">Kategoriyalar</h2>

        <div className="grid grid-cols-3 gap-3">
          {[
            { id: "combo", title: "Kombo\n& 1KG", emoji: "🍗" },
            { id: "burger", title: "Burger\n& Mix", emoji: "🍔" },
            { id: "hotdog", title: "Hot-dog\n& Maxsus", emoji: "🌭" },
          ].map((c, i) => (
            <motion.button
              key={c.id}
              type="button"
              onClick={() => goCatalog(c.id)}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.05 * i }}
              className="panel group relative flex flex-col items-center gap-2.5 overflow-hidden px-2 py-5 transition-transform active:scale-[0.96]"
            >
              <span className="absolute inset-x-0 -bottom-10 h-20 bg-ffs-ember/18 blur-2xl" />
              <span className="relative text-[30px] leading-none drop-shadow-[0_6px_16px_rgba(255,106,0,0.5)]">
                {c.emoji}
              </span>
              <span className="relative whitespace-pre-line text-center font-display text-[10.5px] uppercase leading-tight tracking-[0.08em] text-ffs-text">
                {c.title}
              </span>
            </motion.button>
          ))}
        </div>
      </section>

      {/* ---------- Tezkor: eng arzon pozitsiya ---------- */}
      <section className="mt-9 px-5">
        <h2 className="display mb-4 text-[24px] text-ffs-text">
          Ixcham <span className="text-ember">tanlov</span>
        </h2>

        <div className="space-y-2.5">
          {PRODUCTS.filter((p) => p.categoryId === "hotdog").map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                hapticTap("light");
                openProduct(p.id);
              }}
              className="panel flex w-full items-center gap-3.5 p-3 text-left transition-transform active:scale-[0.985]"
            >
              <span className="orb flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-[15px]">
                <span className="relative z-10 text-[23px]">{p.fallbackEmoji}</span>
              </span>

              <span className="min-w-0 flex-1">
                <span className="block truncate font-display text-[14px] uppercase tracking-wide text-ffs-text">
                  {p.title}
                </span>
                <span className="mt-1 block truncate text-[11.5px] text-ffs-faint">
                  {p.short}
                </span>
              </span>

              <span className="shrink-0 font-display text-[14px] text-ffs-gold">
                {formatPrice(p.price)}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* ---------- Aloqa ---------- */}
      <section className="mt-9 px-5">
        <div className="panel relative overflow-hidden p-5">
          <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-ffs-flame/18 blur-3xl" />

          <div className="relative flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-ember-grad text-[19px] shadow-ember-sm">
              🛵
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-[16px] uppercase tracking-wide text-ffs-text">
                Yetkazib berish
              </h3>
              <p className="mt-1.5 text-[12px] leading-relaxed text-ffs-dim">
                {BRAND.deliveryNote}
              </p>
              <p className="mt-2 font-display text-[11px] uppercase tracking-[0.14em] text-ffs-faint">
                🕒 {BRAND.workHours}
              </p>
            </div>
          </div>

          <div className="rule-ember my-4" />

          <button
            type="button"
            onClick={() => callPhone(BRAND.phoneHref)}
            className="btn-ember w-full"
          >
            <PhoneIcon className="h-4 w-4" />
            {BRAND.phonePretty}
          </button>
        </div>
      </section>

      <p className="mt-8 px-5 text-center font-display text-[10px] uppercase tracking-[0.3em] text-ffs-faint">
        {PRODUCTS.length} pozitsiya · {BRAND.name}
      </p>
    </div>
  );
}
