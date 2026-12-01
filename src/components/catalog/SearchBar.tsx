"use client";

import { CloseIcon, SearchIcon } from "@/components/ui/Icons";
import { hapticTap } from "@/lib/telegram";
import { useAppStore } from "@/store/useAppStore";

export default function SearchBar() {
  const query = useAppStore((s) => s.query);
  const setQuery = useAppStore((s) => s.setQuery);

  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ffs-faint">
        <SearchIcon className="h-[18px] w-[18px]" />
      </span>

      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Burger, kombo, 1KG..."
        enterKeyHint="search"
        autoComplete="off"
        className="field py-3.5 pl-12 pr-12"
        aria-label="Menyudan qidirish"
      />

      {query.length > 0 && (
        <button
          type="button"
          onClick={() => {
            hapticTap("light");
            setQuery("");
          }}
          aria-label="Qidiruvni tozalash"
          className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-ffs-dim active:scale-90"
        >
          <CloseIcon className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
