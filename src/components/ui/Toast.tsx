"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import { useAppStore } from "@/store/useAppStore";

export default function Toast() {
  const toast = useAppStore((s) => s.toast);
  const hideToast = useAppStore((s) => s.hideToast);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(hideToast, 2400);
    return () => clearTimeout(t);
  }, [toast, hideToast]);

  const tone = toast?.tone ?? "success";
  const accent =
    tone === "error"
      ? "border-red-500/40 text-red-200"
      : tone === "info"
        ? "border-white/12 text-ffs-text"
        : "border-ffs-flame/45 text-ffs-text";
  const dot =
    tone === "error"
      ? "bg-red-500"
      : tone === "info"
        ? "bg-white/60"
        : "bg-ember-grad";

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: -26, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -18, scale: 0.97 }}
          transition={{ type: "spring", damping: 24, stiffness: 320 }}
          className="pointer-events-none fixed left-0 right-0 z-[60] flex justify-center px-4"
          style={{ top: "calc(12px + var(--safe-top))" }}
        >
          <div
            className={`pointer-events-auto flex max-w-[440px] items-center gap-3 rounded-[16px] border bg-ffs-raised/95 px-4 py-3 shadow-pit backdrop-blur-2xl ${accent}`}
            role="status"
          >
            <span className={`h-2 w-2 shrink-0 rounded-full ${dot}`} />
            <span className="text-[13.5px] font-semibold leading-snug">
              {toast.text}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
