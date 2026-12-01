import type { Config } from "tailwindcss";

/**
 * 0..100 oralig'idagi har bir butun qiymat uchun opacity shkalasi.
 * Shu tufayli `text-white/72`, `bg-ink/8` kabi klasslar ham ishlaydi
 * (standart Tailwind shkalasida faqat 0,5,10,20,25,... mavjud).
 */
const opacityScale: Record<string, string> = Object.fromEntries(
  Array.from({ length: 101 }, (_, i) => [String(i), String(i / 100)]),
);

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      opacity: opacityScale,
      transitionDuration: { "250": "250ms" },

      colors: {
        ffs: {
          /* --- Fon qatlamlari (qorong'idan yorug'ga) --- */
          void: "#08070A", // eng tub fon
          base: "#0E0C11", // sahifa foni
          panel: "#16131B", // karta
          raised: "#1F1B26", // ko'tarilgan element
          line: "rgba(255,255,255,0.07)",

          /* --- Matn --- */
          text: "#F6F3F0",
          dim: "#A7A1B0",
          faint: "#6B6575",

          /* --- Ember (olov) urg'ulari --- */
          ember: "#FF2D1F", // asosiy qizil
          flame: "#FF6A00", // to'q sariq
          gold: "#FFC24D", // sariq uchqun
          deep: "#B3101F", // quyuq qizil
        },
      },

      fontFamily: {
        display: ["var(--font-display)", "Impact", "sans-serif"],
        sans: ["var(--font-sans)", "-apple-system", "Segoe UI", "sans-serif"],
      },

      letterSpacing: {
        tightest: "-0.045em",
      },

      borderRadius: {
        "4xl": "28px",
        "5xl": "34px",
      },

      boxShadow: {
        /* Ember glow — brendning asosiy effekti */
        ember: "0 0 0 1px rgba(255,106,0,0.22), 0 10px 40px -8px rgba(255,45,31,0.55)",
        "ember-lg": "0 0 0 1px rgba(255,106,0,0.3), 0 20px 70px -10px rgba(255,45,31,0.7)",
        "ember-sm": "0 6px 22px -6px rgba(255,45,31,0.6)",
        /* Qorong'i kartalar uchun chuqurlik */
        pit: "0 18px 50px -20px rgba(0,0,0,0.95), inset 0 1px 0 rgba(255,255,255,0.06)",
        sheet: "0 -24px 70px rgba(0,0,0,0.75)",
        nav: "0 14px 44px -10px rgba(0,0,0,0.9), inset 0 1px 0 rgba(255,255,255,0.08)",
      },

      backgroundImage: {
        "ember-grad": "linear-gradient(135deg, #FF2D1F 0%, #FF6A00 55%, #FFC24D 100%)",
        "ember-soft": "linear-gradient(160deg, #FF2D1F 0%, #B3101F 100%)",
      },

      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(0.92)", opacity: "0.65" },
          "70%": { transform: "scale(1.3)", opacity: "0" },
          "100%": { transform: "scale(1.3)", opacity: "0" },
        },
        /* Ember orb "nafas olishi" */
        breathe: {
          "0%, 100%": { opacity: "0.55", transform: "scale(1)" },
          "50%": { opacity: "0.9", transform: "scale(1.06)" },
        },
        /* Marquee lenta — brend chizig'i */
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },

      animation: {
        "fade-up": "fade-up 0.5s cubic-bezier(0.22,1,0.36,1) both",
        shimmer: "shimmer 1.8s linear infinite",
        "pulse-ring": "pulse-ring 2s ease-out infinite",
        breathe: "breathe 4s ease-in-out infinite",
        marquee: "marquee 22s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
