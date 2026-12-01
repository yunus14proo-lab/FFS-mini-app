"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import CartScreen from "@/components/cart/CartScreen";
import CatalogScreen from "@/components/catalog/CatalogScreen";
import HomeScreen from "@/components/home/HomeScreen";
import StoryViewer from "@/components/home/StoryViewer";
import TabBar from "@/components/layout/TabBar";
import StickyCartBar from "@/components/layout/StickyCartBar";
import Onboarding from "@/components/onboarding/Onboarding";
import ProductSheet from "@/components/product/ProductSheet";
import ProfileScreen from "@/components/profile/ProfileScreen";
import Toast from "@/components/ui/Toast";
import { initTelegram, showBackButton, tg } from "@/lib/telegram";
import { useAppStore } from "@/store/useAppStore";
import { useCartStore } from "@/store/useCartStore";

// ============================================================
// Ilova qobig'i: init, navigatsiya va barcha overlay'lar
// ============================================================

export default function AppShell() {
  const tab = useAppStore((s) => s.tab);
  const setTab = useAppStore((s) => s.setTab);
  const bootstrap = useAppStore((s) => s.bootstrap);
  const bootstrapped = useAppStore((s) => s.bootstrapped);

  const sheetProductId = useAppStore((s) => s.sheetProductId);
  const closeProduct = useAppStore((s) => s.closeProduct);
  const activeStoryId = useAppStore((s) => s.activeStoryId);
  const closeStory = useAppStore((s) => s.closeStory);

  const hydrateCart = useCartStore((s) => s.hydrate);
  const cartHydrated = useCartStore((s) => s.hydrated);

  // ---------- Init ----------
  useEffect(() => {
    initTelegram();
    hydrateCart();
    void bootstrap();
  }, [bootstrap, hydrateCart]);

  // ---------- Telegram viewport balandligi ----------
  useEffect(() => {
    const apply = () => {
      const h = tg()?.viewportStableHeight;
      if (h && h > 0) {
        document.documentElement.style.setProperty(
          "--tg-viewport-stable-height",
          `${h}px`,
        );
      }
    };
    apply();
    window.addEventListener("resize", apply);
    return () => window.removeEventListener("resize", apply);
  }, []);

  // ---------- Telegram "orqaga" tugmasi ----------
  useEffect(() => {
    if (activeStoryId) return showBackButton(closeStory);
    if (sheetProductId) return showBackButton(closeProduct);
    if (tab !== "home") return showBackButton(() => setTab("home"));
    return undefined;
  }, [activeStoryId, sheetProductId, tab, closeStory, closeProduct, setTab]);

  // ---------- Tab o'zgarganda tepaga scroll ----------
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [tab]);

  // ---------- Yuklanish ekrani ----------
  if (!bootstrapped || !cartHydrated) {
    return (
      <main className="mx-auto flex min-h-[100dvh] w-full max-w-[480px] items-center justify-center">
        <div className="flex flex-col items-center gap-6">
          <div className="relative">
            {/* Olovli halqa */}
            <div className="absolute -inset-5 animate-breathe rounded-full bg-ffs-ember/25 blur-2xl" />
            <div className="relative flex h-[84px] w-[84px] items-center justify-center rounded-[26px] bg-ember-grad shadow-ember-lg">
              <span className="font-display text-[22px] uppercase tracking-[0.18em] text-black">
                FFS
              </span>
            </div>
          </div>

          <div className="h-[3px] w-28 overflow-hidden rounded-full bg-white/8">
            <motion.span
              className="block h-full w-1/3 rounded-full bg-ember-grad"
              animate={{ x: ["-110%", "320%"] }}
              transition={{ duration: 1.15, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>
        </div>
      </main>
    );
  }

  return (
    <>
      <main
        className="relative mx-auto w-full max-w-[480px]"
        /* Suzuvchi nav + sticky savat uchun joy */
        style={{ paddingBottom: "calc(168px + var(--safe-bottom))" }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            {tab === "home" && <HomeScreen />}
            {tab === "catalog" && <CatalogScreen />}
            {tab === "cart" && <CartScreen />}
            {tab === "profile" && <ProfileScreen />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* ---------- Overlay'lar ---------- */}
      <StickyCartBar />
      <TabBar />
      <ProductSheet />
      {activeStoryId && <StoryViewer />}
      <Onboarding />
      <Toast />
    </>
  );
}
