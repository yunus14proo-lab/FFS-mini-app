"use client";

import { motion } from "framer-motion";
import { CartIcon, HomeIcon, MenuIcon, UserIcon } from "@/components/ui/Icons";
import { hapticTap } from "@/lib/telegram";
import { useAppStore } from "@/store/useAppStore";
import { countItems, useCartStore } from "@/store/useCartStore";
import type { TabId } from "@/types";

// ============================================================
// Suzuvchi "pill" navigatsiya — ekranga yopishgan to'liq panel emas.
// Qorong'i shisha + aktiv tabda olovli doira.
// ============================================================

const TABS: {
  id: TabId;
  label: string;
  Icon: (p: { className?: string }) => React.ReactElement;
}[] = [
  { id: "home", label: "Asosiy", Icon: HomeIcon },
  { id: "catalog", label: "Menyu", Icon: MenuIcon },
  { id: "cart", label: "Savat", Icon: CartIcon },
  { id: "profile", label: "Profil", Icon: UserIcon },
];

export default function TabBar() {
  const tab = useAppStore((s) => s.tab);
  const setTab = useAppStore((s) => s.setTab);
  const count = useCartStore((s) => countItems(s.lines));

  return (
    <nav
      className="pointer-events-none fixed inset-x-0 z-40 mx-auto flex w-full max-w-[480px] justify-center px-4"
      style={{ bottom: "calc(14px + var(--safe-bottom))" }}
      aria-label="Asosiy navigatsiya"
    >
      <div className="panel-raised pointer-events-auto flex items-center gap-1 rounded-full p-1.5 shadow-nav">
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                hapticTap("light");
                setTab(t.id);
              }}
              aria-current={active ? "page" : undefined}
              aria-label={t.label}
              className="relative flex h-[52px] min-w-[62px] flex-col items-center justify-center gap-0.5 rounded-full px-3"
            >
              {/* Aktiv fon — olovli doira */}
              {active && (
                <motion.span
                  layoutId="tab-glow"
                  transition={{ type: "spring", damping: 26, stiffness: 340 }}
                  className="absolute inset-0 -z-10 rounded-full bg-ember-grad shadow-ember-sm"
                />
              )}

              <span className="relative">
                <t.Icon
                  className={`h-[21px] w-[21px] transition-colors duration-200 ${
                    active ? "text-black" : "text-ffs-dim"
                  }`}
                />

                {t.id === "cart" && count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", damping: 15, stiffness: 420 }}
                    className={`absolute -right-2.5 -top-2 flex h-[17px] min-w-[17px] items-center justify-center rounded-full px-1 font-display text-[10px] leading-none ${
                      active
                        ? "bg-black text-ffs-gold"
                        : "bg-ember-grad text-black shadow-ember-sm"
                    }`}
                  >
                    {count > 99 ? "99" : count}
                  </motion.span>
                )}
              </span>

              <span
                className={`font-display text-[9.5px] uppercase tracking-[0.1em] transition-colors duration-200 ${
                  active ? "text-black/75" : "text-ffs-faint"
                }`}
              >
                {t.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
