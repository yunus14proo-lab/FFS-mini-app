// ============================================================
// Cheksiz aylanuvchi brend lentasi
// Qorong'i dizaynda ekranni "jonlantiradigan" arzon va kuchli detal
// ============================================================

interface Props {
  items: string[];
  /** true bo'lsa olovli gradient fonda qora matn */
  solid?: boolean;
  className?: string;
}

export default function Marquee({ items, solid = false, className = "" }: Props) {
  // Uzluksiz ko'rinishi uchun ro'yxat ikki marta chiziladi
  const doubled = [...items, ...items];

  return (
    <div
      className={`relative overflow-hidden ${
        solid ? "bg-ember-grad" : "border-y border-ffs-line bg-black/30"
      } ${className}`}
    >
      <div className="flex w-max animate-marquee items-center gap-7 py-2.5">
        {doubled.map((item, i) => (
          <span
            key={`${item}-${i}`}
            className={`flex shrink-0 items-center gap-7 font-display text-[12px] uppercase tracking-[0.2em] ${
              solid ? "text-black/85" : "text-ffs-dim"
            }`}
          >
            {item}
            <span
              className={`h-1 w-1 rounded-full ${
                solid ? "bg-black/45" : "bg-ffs-flame/70"
              }`}
            />
          </span>
        ))}
      </div>
    </div>
  );
}
