"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";

// ============================================================
// Umumiy Bottom Sheet — qorong'i, tepasida olovli chiziq
// ============================================================

interface Props {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
  height?: "auto" | "full";
  footer?: React.ReactNode;
}

export default function BottomSheet({
  open,
  onClose,
  children,
  title,
  height = "auto",
  footer,
}: Props) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/72 backdrop-blur-[4px]"
          />

          {/* Panel */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 340, mass: 0.8 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.4 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 120 || info.velocity.y > 650) onClose();
            }}
            className={`relative z-10 flex w-full max-w-[480px] flex-col overflow-hidden
                        rounded-t-[30px] border-t border-white/10 bg-ffs-panel shadow-sheet
                        ${height === "full" ? "h-[92vh]" : "max-h-[90vh]"}`}
          >
            {/* Tepadagi olovli chiziq */}
            <div className="absolute inset-x-0 top-0 h-[2px] bg-ember-grad" />
            {/* Yumshoq nur */}
            <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-72 -translate-x-1/2 rounded-full bg-ffs-ember/18 blur-3xl" />

            {/* Drag handle */}
            <div className="relative flex shrink-0 cursor-grab justify-center pb-1 pt-3.5 active:cursor-grabbing">
              <div className="h-1 w-10 rounded-full bg-white/18" />
            </div>

            {title && (
              <div className="relative shrink-0 px-5 pb-1 pt-1">
                <h2 className="font-display text-[20px] uppercase tracking-wide text-ffs-text">
                  {title}
                </h2>
              </div>
            )}

            {/* Scroll qilinadigan qism */}
            <div className="no-scrollbar relative min-h-0 flex-1 overflow-y-auto overscroll-contain">
              {children}
            </div>

            {/* Sticky footer */}
            {footer && (
              <div
                className="relative shrink-0 border-t border-white/8 bg-ffs-raised/92 px-5 pt-3.5 backdrop-blur-2xl"
                style={{ paddingBottom: "calc(16px + var(--safe-bottom))" }}
              >
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
