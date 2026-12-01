"use client";

import { hapticSelect } from "@/lib/telegram";

interface Props {
  qty: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  size?: "sm" | "md" | "lg";
  onZero?: () => void;
}

export default function QtyStepper({
  qty,
  onChange,
  min = 1,
  max = 99,
  size = "md",
  onZero,
}: Props) {
  const dims =
    size === "lg"
      ? { box: "h-[52px]", btn: "w-12 text-2xl", label: "w-11 text-[19px]" }
      : size === "sm"
        ? { box: "h-9", btn: "w-9 text-lg", label: "w-8 text-[15px]" }
        : { box: "h-11", btn: "w-11 text-xl", label: "w-10 text-[17px]" };

  const dec = () => {
    hapticSelect();
    const next = qty - 1;
    if (next < min) {
      if (onZero) onZero();
      else onChange(min);
      return;
    }
    onChange(next);
  };

  const inc = () => {
    hapticSelect();
    onChange(Math.min(max, qty + 1));
  };

  return (
    <div
      className={`inline-flex ${dims.box} items-center overflow-hidden rounded-[16px] border border-white/12 bg-black/40 backdrop-blur-md`}
    >
      <button
        type="button"
        onClick={dec}
        aria-label="Kamaytirish"
        className={`${dims.btn} h-full font-display leading-none text-ffs-dim transition-colors active:bg-white/8`}
      >
        −
      </button>
      <span
        className={`${dims.label} text-center font-display leading-none tabular-nums text-ffs-text`}
      >
        {qty}
      </span>
      <button
        type="button"
        onClick={inc}
        disabled={qty >= max}
        aria-label="Ko'paytirish"
        className={`${dims.btn} h-full font-display leading-none text-ffs-flame transition-colors active:bg-ffs-ember/18 disabled:opacity-35`}
      >
        +
      </button>
    </div>
  );
}
