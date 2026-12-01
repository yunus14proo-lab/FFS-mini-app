"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowIcon, PhoneIcon } from "@/components/ui/Icons";
import { BRAND } from "@/config/brand";
import { ONBOARDING_SLIDES } from "@/data/onboarding";
import { callPhone, hapticNotify, hapticSelect } from "@/lib/telegram";
import { useAppStore } from "@/store/useAppStore";

// ============================================================
// Onboarding — yonboshga suriladigan slaydlar
// Native scroll-snap: Telegram WebView'da eng silliq variant
// ============================================================

export default function Onboarding() {
  const open = useAppStore((s) => s.onboardingOpen);
  const seen = useAppStore((s) => s.onboardingSeen);
  const finish = useAppStore((s) => s.finishOnboarding);

  const scrollerRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const total = ONBOARDING_SLIDES.length;
  const isLast = index === total - 1;

  useEffect(() => {
    if (!open) return;
    setIndex(0);
    const el = scrollerRef.current;
    if (el) el.scrollTo({ left: 0, behavior: "auto" });
  }, [open]);

  const onScroll = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const next = Math.round(el.scrollLeft / el.clientWidth);
    setIndex((prev) => {
      if (prev !== next) hapticSelect();
      return next;
    });
  }, []);

  const goTo = (i: number) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  const handleNext = () => {
    if (isLast) {
      hapticNotify("success");
      finish();
      return;
    }
    goTo(index + 1);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[70] bg-ffs-void"
        >
          {/* Fon nurlari */}
          <div className="pointer-events-none absolute -left-20 top-10 h-72 w-72 rounded-full bg-ffs-ember/25 blur-3xl" />
          <div className="pointer-events-none absolute -right-24 bottom-24 h-80 w-80 rounded-full bg-ffs-flame/18 blur-3xl" />

          <div className="relative mx-auto flex h-full w-full max-w-[480px] flex-col">
            {/* ---- Progress + skip ---- */}
            <div
              className="flex shrink-0 items-center gap-3 px-5"
              style={{ paddingTop: "calc(18px + var(--safe-top))" }}
            >
              <div className="flex flex-1 gap-1.5">
                {ONBOARDING_SLIDES.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => goTo(i)}
                    aria-label={`${i + 1}-slayd`}
                    className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/14"
                  >
                    <motion.span
                      className="block h-full rounded-full bg-ember-grad"
                      initial={false}
                      animate={{ width: i <= index ? "100%" : "0%" }}
                      transition={{ duration: 0.35, ease: "easeOut" }}
                    />
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={finish}
                className="shrink-0 font-display text-[10px] uppercase tracking-[0.18em] text-ffs-faint active:text-ffs-text"
              >
                {seen ? "Yopish" : "O'tkazish"}
              </button>
            </div>

            {/* ---- Slaydlar ---- */}
            <div
              ref={scrollerRef}
              onScroll={onScroll}
              className="no-scrollbar flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain"
            >
              {ONBOARDING_SLIDES.map((slide, i) => (
                <div
                  key={slide.id}
                  className="flex w-full shrink-0 snap-center flex-col items-center justify-center px-7"
                >
                  {/* Olovli orb */}
                  <div className="relative mb-10">
                    <div className="absolute -inset-6 animate-breathe rounded-full bg-ffs-ember/30 blur-3xl" />
                    <div className="orb relative flex h-[148px] w-[148px] items-center justify-center rounded-[46px] border border-ffs-flame/30 shadow-ember-lg">
                      <span className="relative z-10 text-[66px] leading-none">
                        {slide.emoji}
                      </span>
                    </div>
                  </div>

                  <h1 className="display text-center text-[32px] text-ffs-text">
                    {slide.title}
                  </h1>

                  <p className="mt-4 max-w-[320px] whitespace-pre-line text-center text-[14px] leading-relaxed text-ffs-dim">
                    {slide.body}
                  </p>

                  {slide.highlights && (
                    <div className="mt-7 flex flex-wrap justify-center gap-2">
                      {slide.highlights.map((h) => (
                        <span
                          key={h}
                          className="rounded-full border border-white/12 bg-white/5 px-3.5 py-1.5 font-display text-[10px] uppercase tracking-[0.12em] text-ffs-dim backdrop-blur-md"
                        >
                          {h}
                        </span>
                      ))}
                    </div>
                  )}

                  {i === total - 1 && (
                    <button
                      type="button"
                      onClick={() => callPhone(BRAND.phoneHref)}
                      className="btn-outline mt-8"
                    >
                      <PhoneIcon className="h-4 w-4 text-ffs-flame" />
                      {BRAND.phonePretty}
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* ---- Pastdagi tugma ---- */}
            <div
              className="shrink-0 px-6 pt-2"
              style={{ paddingBottom: "calc(24px + var(--safe-bottom))" }}
            >
              <button
                type="button"
                onClick={handleNext}
                className="btn-ember w-full py-4 text-[16px]"
              >
                {isLast ? "Boshlash" : "Keyingisi"}
                <ArrowIcon className="h-4 w-4" />
              </button>

              <p className="mt-4 text-center text-[10.5px] leading-relaxed text-ffs-faint">
                {BRAND.deliveryNote}
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
