"use client";

import { create } from "zustand";
import { STORAGE_KEYS } from "@/config/brand";
import { readLocal, readSynced, writeLocal } from "@/lib/storage";
import type { CustomerInfo, DeliveryType, TabId } from "@/types";

// ============================================================
// Ilova holati: tab, onboarding, bottom sheet, stories, mijoz ma'lumoti
// ============================================================

interface AppState {
  // --- Navigatsiya ---
  tab: TabId;
  setTab: (tab: TabId) => void;

  // --- Onboarding ---
  /** Onboarding tugatilganmi (localStorage / CloudStorage) */
  onboardingSeen: boolean;
  /** Onboarding ekrani hozir ko'rinib turibdimi */
  onboardingOpen: boolean;
  /** Holat storage'dan o'qib bo'lindimi */
  bootstrapped: boolean;
  /** Ilova yuklanganda bir marta chaqiriladi */
  bootstrap: () => Promise<void>;
  finishOnboarding: () => void;
  /** Profil bo'limidagi "Onboarding'ni qayta ko'rish" */
  replayOnboarding: () => void;

  // --- Mahsulot bottom sheet ---
  sheetProductId: string | null;
  openProduct: (productId: string) => void;
  closeProduct: () => void;

  // --- Stories ---
  activeStoryId: string | null;
  seenStoryIds: string[];
  openStory: (storyId: string) => void;
  closeStory: () => void;

  // --- Qidiruv / filtr (katalog) ---
  query: string;
  setQuery: (q: string) => void;
  categoryId: string;
  setCategoryId: (id: string) => void;

  // --- Mijoz ma'lumotlari (checkout formasi) ---
  customer: CustomerInfo;
  deliveryType: DeliveryType;
  setCustomer: (patch: Partial<CustomerInfo>) => void;
  setDeliveryType: (t: DeliveryType) => void;

  // --- Toast ---
  toast: { id: number; text: string; tone: "success" | "error" | "info" } | null;
  showToast: (text: string, tone?: "success" | "error" | "info") => void;
  hideToast: () => void;
}

const EMPTY_CUSTOMER: CustomerInfo = {
  name: "",
  phone: "",
  address: "",
  comment: "",
};

export const useAppStore = create<AppState>((set, get) => ({
  tab: "home",
  setTab: (tab) => set({ tab }),

  onboardingSeen: false,
  onboardingOpen: false,
  bootstrapped: false,

  bootstrap: async () => {
    if (get().bootstrapped) return;

    // Mijoz ma'lumoti va ko'rilgan stories — faqat lokal
    const savedCustomer = readLocal<CustomerInfo>(
      STORAGE_KEYS.customer,
      EMPTY_CUSTOMER,
    );
    const seenStoryIds = readLocal<string[]>(STORAGE_KEYS.storiesSeen, []);

    // Onboarding holati — qurilmalar o'rtasida ham eslansin
    const seen = await readSynced<boolean>(STORAGE_KEYS.onboardingSeen, false);

    set({
      onboardingSeen: seen === true,
      onboardingOpen: seen !== true,
      customer: { ...EMPTY_CUSTOMER, ...savedCustomer },
      seenStoryIds: Array.isArray(seenStoryIds) ? seenStoryIds : [],
      bootstrapped: true,
    });
  },

  finishOnboarding: () => {
    writeLocal(STORAGE_KEYS.onboardingSeen, true);
    set({ onboardingSeen: true, onboardingOpen: false });
  },

  replayOnboarding: () => set({ onboardingOpen: true }),

  sheetProductId: null,
  openProduct: (productId) => set({ sheetProductId: productId }),
  closeProduct: () => set({ sheetProductId: null }),

  activeStoryId: null,
  seenStoryIds: [],
  openStory: (storyId) => {
    const seen = get().seenStoryIds;
    const next = seen.includes(storyId) ? seen : [...seen, storyId];
    writeLocal(STORAGE_KEYS.storiesSeen, next);
    set({ activeStoryId: storyId, seenStoryIds: next });
  },
  closeStory: () => set({ activeStoryId: null }),

  query: "",
  setQuery: (query) => set({ query }),
  categoryId: "all",
  setCategoryId: (categoryId) => set({ categoryId }),

  customer: EMPTY_CUSTOMER,
  deliveryType: "delivery",
  setCustomer: (patch) => {
    const customer = { ...get().customer, ...patch };
    writeLocal(STORAGE_KEYS.customer, customer);
    set({ customer });
  },
  setDeliveryType: (deliveryType) => set({ deliveryType }),

  toast: null,
  showToast: (text, tone = "success") =>
    set({ toast: { id: Date.now(), text, tone } }),
  hideToast: () => set({ toast: null }),
}));
