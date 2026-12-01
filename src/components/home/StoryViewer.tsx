"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { BRAND } from "@/config/brand";
import { getProductById } from "@/data/products";
import { STORIES } from "@/data/stories";
import { callPhone, hapticNotify, hapticTap } from "@/lib/telegram";
import { useAppStore } from "@/store/useAppStore";
import { useCartStore } from "@/store/useCartStore";

// ============================================================
// Story ko'ruvchi — to'liq ekran, avtomatik o'tish, tap bilan navigatsiya
// ============================================================

const SLIDE_MS = 5000;

export default function StoryViewer() {
  const activeStoryId = useAppStore((s) => s.activeStoryId);
  const closeStory = useAppStore((s) => s.closeStory);
  const openProduct = useAppStore((s) => s.openProduct);
  const showToast = useAppStore((s) => s.showToast);
  const addProduct = useCartStore((s) => s.addProduct);

  const story = STORIES.find((s) => s.id === activeStoryId) ?? null;
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  // Story o'zgarganda boshidan
  useEffect(() => {
    setSlideIdx(0);
    setPaused(false);
  }, [activeStoryId]);

  // Avtomatik o'tish
  useEffect(() => {
    if (!story || paused) return;
    const t = setTimeout(() => {
      if (slideIdx < story.slides.length - 1) setSlideIdx((i) => i + 1);
      else closeStory();
    }, SLIDE_MS);
    return () => clearTimeout(t);
  }, [story, slideIdx, paused, closeStory]);

  // Scroll'ni bloklash
  useEffect(() => {
    if (!story) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [story]);

  if (!story) return null;
  const slide = story.slides[slideIdx];

  const prev = () => {
    hapticTap("light");
    if (slideIdx > 0) setSlideIdx((i) => i - 1);
    else closeStory();
  };

  const next = () => {
    hapticTap("light");
    if (slideIdx < story.slides.length - 1) setSlideIdx((i) => i + 1);
    else closeStory();
  };

  const handleCta = () => {
    const product = slide.productId ? getProductById(slide.productId) : undefined;

    if (!product) {
      // Mahsulot biriktirilmagan slayd — aloqa slaydi
      callPhone(BRAND.phoneHref);
      return;
    }

    if (slide.ctaLabel === "Savatga qo'shish") {
      addProduct(product, 1);
      hapticNotify("success");
      showToast(`${product.title} savatga qo'shildi`);
      closeStory();
      return;
    }

    closeStory();
    openProduct(product.id);
  };

  return (
    <AnimatePresence>
      <motion.div
        key={story.id}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-[65] bg-black"
      >
        <div className="relative mx-auto h-full w-full max-w-[480px] overflow-hidden">
          {/* Fon */}
          <motion.div
            key={slide.id}
            initial={{ scale: 1.08, opacity: 0.6 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className={`absolute inset-0 bg-gradient-to-br ${slide.gradient}`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/35" />

          {/* Tap zonalari */}
          <button
            type="button"
            aria-label="Oldingi"
            onClick={prev}
            onPointerDown={() => setPaused(true)}
            onPointerUp={() => setPaused(false)}
            className="absolute bottom-[130px] left-0 top-[70px] z-10 w-1/3"
          />
          <button
            type="button"
            aria-label="Keyingi"
            onClick={next}
            onPointerDown={() => setPaused(true)}
            onPointerUp={() => setPaused(false)}
            className="absolute bottom-[130px] right-0 top-[70px] z-10 w-2/3"
          />

          {/* Progress */}
          <div
            className="absolute left-0 right-0 z-20 flex gap-1.5 px-4"
            style={{ top: "calc(12px + var(--safe-top))" }}
          >
            {story.slides.map((s, i) => (
              <div
                key={s.id}
                className="h-[2.5px] flex-1 overflow-hidden rounded-full bg-white/30"
              >
                <motion.span
                  className="block h-full rounded-full bg-white"
                  initial={{ width: i < slideIdx ? "100%" : "0%" }}
                  animate={{ width: i < slideIdx ? "100%" : i === slideIdx ? "100%" : "0%" }}
                  transition={{
                    duration: i === slideIdx ? SLIDE_MS / 1000 : 0,
                    ease: "linear",
                  }}
                />
              </div>
            ))}
          </div>

          {/* Header */}
          <div
            className="absolute left-0 right-0 z-20 flex items-center gap-3 px-4"
            style={{ top: "calc(26px + var(--safe-top))" }}
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/15 text-[17px] backdrop-blur-md">
              {story.emoji}
            </span>
            <div className="flex-1">
              <p className="font-display text-[13px] uppercase tracking-[0.14em] text-white">
                {BRAND.name} · {story.label}
              </p>
              <p className="mt-0.5 text-[10.5px] text-white/60">
                Aksiya va yangiliklar
              </p>
            </div>
            <button
              type="button"
              onClick={closeStory}
              aria-label="Yopish"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/12 text-[17px] text-white backdrop-blur-md active:scale-90"
            >
              ✕
            </button>
          </div>

          {/* Kontent */}
          <div className="absolute inset-x-0 bottom-0 z-20 px-6 pb-[calc(26px+var(--safe-bottom))]">
            <motion.div
              key={`${slide.id}-body`}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08 }}
            >
              <span className="text-[56px] leading-none drop-shadow-xl">
                {slide.emoji}
              </span>
              <h2 className="display mt-4 text-[30px] text-white">{slide.title}</h2>
              <p className="mt-3 whitespace-pre-line text-[14px] leading-relaxed text-white/82">
                {slide.body}
              </p>

              {slide.ctaLabel && (
                <button
                  type="button"
                  onClick={handleCta}
                  className="mt-7 w-full rounded-[18px] bg-white px-6 py-4 font-display text-[15px] uppercase tracking-wide text-black shadow-[0_14px_40px_rgba(0,0,0,0.5)] transition-transform active:scale-[0.975]"
                >
                  {slide.ctaLabel}
                </button>
              )}
            </motion.div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
