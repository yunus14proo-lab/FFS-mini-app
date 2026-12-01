# FFS — Telegram Mini App (Frontend)

Fast-food brendi **FFS** uchun Telegram Mini App frontend qismi.
Next.js App Router + TypeScript + Zustand + Telegram WebApp SDK.

> Bu repo **faqat frontend**. Backend API chaqiruvlari bitta servis faylga
> ajratilgan (`src/services/api.ts`), backend ulanmagan holatda ilova
> **mock rejimda** to'liq ishlaydi.

---

## Tez boshlash

```powershell
npm install
```

```powershell
npm run dev
```

So'ng brauzerda `http://localhost:3000` ni ochish kifoya — ilova Telegram'dan
tashqarida ham ishlaydi (SDK funksiyalari no-op bo'ladi, data mock'dan keladi).

---

## Buyruqlar

| Buyruq              | Vazifasi                       |
| ------------------- | ------------------------------ |
| `npm run dev`       | Dev server (port 3000)         |
| `npm run build`     | Production build               |
| `npm start`         | Production serverni ishga tushirish |
| `npm run typecheck` | TypeScript tekshiruvi          |

---

## 5 bosqichli konversiya oqimi

| # | Bosqich               | Fayl                                            |
| - | --------------------- | ----------------------------------------------- |
| 1 | Onboarding (swipe)    | `src/components/onboarding/Onboarding.tsx`      |
| 2 | Home + Stories        | `src/components/home/HomeScreen.tsx`, `StoryViewer.tsx` |
| 3 | Katalog (qidiruv+filtr)| `src/components/catalog/CatalogScreen.tsx`     |
| 4 | Mahsulot Bottom Sheet | `src/components/product/ProductSheet.tsx`       |
| 5 | Savatcha + Order Bump | `src/components/cart/CartScreen.tsx`            |

---

## Loyiha tuzilishi

```
src/
├─ app/
│  ├─ layout.tsx          # Telegram SDK script, metadata, viewport
│  ├─ page.tsx            # AppShell'ni chaqiradi
│  └─ globals.css         # Glassmorphism utilitalari, qizil tema
├─ components/
│  ├─ layout/
│  │  ├─ AppShell.tsx     # Init, navigatsiya, barcha overlay'lar
│  │  ├─ TabBar.tsx       # Pastdagi glass tab bar
│  │  └─ StickyCartBar.tsx# Sticky savatcha paneli
│  ├─ onboarding/Onboarding.tsx
│  ├─ home/               # HomeScreen, StoriesRow, StoryViewer
│  ├─ catalog/            # CatalogScreen, SearchBar, CategoryChips, ProductCard
│  ├─ product/ProductSheet.tsx
│  ├─ cart/               # CartScreen, OrderBumpSection, CheckoutForm, OrderSuccess
│  ├─ profile/ProfileScreen.tsx
│  └─ ui/                 # BottomSheet, ProductImage, QtyStepper, Toast
├─ config/brand.ts        # Brend nomi, telefon, storage kalitlari
├─ data/                  # products.ts (menyu), stories.ts, onboarding.ts
├─ hooks/useProducts.ts
├─ lib/
│  ├─ telegram.ts         # WebApp SDK wrapper (haptics, CloudStorage, BackButton)
│  ├─ storage.ts          # localStorage + CloudStorage qatlami
│  └─ format.ts           # "99 000 so'm" formati, validatsiya
├─ services/
│  ├─ api.ts              # ⚠️ BACKEND ULANISH NUQTASI
│  └─ mock.ts             # Lokal mock backend
├─ store/
│  ├─ useAppStore.ts      # Tab, onboarding, sheet, stories, mijoz
│  └─ useCartStore.ts     # Savatcha (localStorage'ga saqlanadi)
└─ types/index.ts         # Barcha TypeScript tiplari
```

---

## Menyu (8 pozitsiya)

Menyu `src/data/products.ts` ichida. Narx/tarkib o'zgarsa faqat shu fayl
tahrirlanadi.

**Kombo & 1KG** — Crunch Duo combo (99 000), MADINA KOMBO (48 000),
YOLG'IZLIK COMBO (43 000), 1KG (95 000)
**Burger & Mega Mix** — FFS BOSS BURGER (35 000), FFS MEGA MIX (38 000)
**Hot-dog & Maxsus** — Cheese Storm (27 000), Spicy Bite (24 000)

---

## Rasmlar

Rasm yo'li: `/images/ffs/<slug>.jpg`.
Faylni `public/images/ffs/` ichiga qo'yish kifoya — avtomatik chiqadi.
Rasm bo'lmasa emoji + gradient fallback ko'rinadi (404 xato bermaydi).

To'liq fayl nomlari ro'yxati: [`public/images/ffs/README.md`](public/images/ffs/README.md)

---

## Backend ulash

### 1. Env sozlash

`.env.local.example` ni `.env.local` ga ko'chiring:

```powershell
Copy-Item .env.local.example .env.local
```

```env
NEXT_PUBLIC_API_BASE_URL=https://api.ffs.uz
NEXT_PUBLIC_API_MODE=auto
```

`NEXT_PUBLIC_API_BASE_URL` bo'sh bo'lsa — ilova **mock rejimda** ishlaydi.

### 2. Kutilayotgan endpoint'lar

`src/services/api.ts` → `ENDPOINTS`:

| Metod  | Yo'l               | Javob              |
| ------ | ------------------ | ------------------ |
| `GET`  | `/api/products`    | `Product[]`        |
| `GET`  | `/api/categories`  | `Category[]`       |
| `GET`  | `/api/bump-offers` | `BumpOffer[]`      |
| `GET`  | `/api/stories`     | `Story[]`          |
| `POST` | `/api/orders`      | `OrderResponse`    |

Har bir so'rovda `X-Telegram-Init-Data` header yuboriladi — backend shu
qiymat imzosini bot token bilan tekshirib foydalanuvchini aniqlashi kerak.

`POST /api/orders` tanasi — `OrderPayload` (`src/types/index.ts`).

### 3. Xato holati

- `GET` so'rovlar xato bersa → jim ravishda mock'ga tushadi, UI buzilmaydi.
- `POST /api/orders` xato bersa → **fallback yo'q**, foydalanuvchiga
  toast orqali xato ko'rsatiladi (buyurtma yo'qolganini yashirish mumkin emas).

---

## Telegram'da sinash

1. [@BotFather](https://t.me/BotFather) → `/newapp` → Mini App yaratish
2. Dev serverni tashqariga chiqarish (masalan `ngrok http 3000`)
3. Olingan HTTPS manzilni Mini App URL sifatida kiritish

Ilova ichida ishlatiladigan SDK imkoniyatlari: `ready`, `expand`,
`HapticFeedback`, `BackButton`, `CloudStorage`, `showAlert`/`showConfirm`,
`setHeaderColor`, `initData`.

---

## Onboarding holati

- Birinchi kirishda avtomatik ochiladi.
- Tugatilganda `ffs:onboarding:seen:v1` kaliti `localStorage` **va**
  Telegram `CloudStorage` ga yoziladi (qurilmalar orasida eslanadi).
- **Profil → "Onboarding'ni qayta ko'rish"** orqali istalgan vaqt qayta ochiladi.

Qayta sinash uchun brauzer konsolida:

```js
localStorage.removeItem("ffs:onboarding:seen:v1");
```

---

## Aloqa

**Telefon:** +998 20 009 01 57
**Yetkazib berish:** operator bilan kelishiladi.
