# FFS — Backend API

Fast-food brendi **FFS** uchun Telegram Mini App backend qismi.
Node.js + Express + TypeScript + Prisma (PostgreSQL) + Telegram Bot API.

> Bu papka **faqat backend**. Frontend ildiz papkada (Next.js Mini App).

---

## Tez boshlash

```powershell
npm install
```

```powershell
Copy-Item .env.example .env
```

```powershell
npm run dev
```

So'ng: <http://localhost:4000/health>

> **PostgreSQL yo'qmi?** `.env` dagi `DATABASE_URL` ni **bo'sh qoldiring** — server
> xotira (in-memory) rejimida ishga tushadi va butun API to'liq ishlaydi.
> Buyurtmalar server qayta ishga tushganda o'chadi, shuning uchun bu faqat
> lokal sinov uchun. Ishlab chiqarishda `DATABASE_URL` majburiy.

---

## Buyruqlar

| Buyruq                     | Vazifasi                                          |
| -------------------------- | ------------------------------------------------- |
| `npm run dev`              | Dev server (tsx watch, port 4000)                 |
| `npm run build`            | TypeScript -> `dist/`                             |
| `npm start`                | Production (`node dist/index.js`)                 |
| `npm run typecheck`        | TypeScript tekshiruvi                             |
| `npm run prisma:migrate`   | Migratsiya yaratish va qo'llash (dev)             |
| `npm run prisma:deploy`    | Migratsiyani serverda qo'llash                    |
| `npm run prisma:studio`    | Bazani brauzerda ko'rish                          |
| `npm run telegram:chatid`  | Oshxona guruhining chat id sini topish            |
| `npm run telegram:setup`   | Webhook'ni o'rnatish                              |
| `npm run telegram:preview` | Oshxona chekini terminalda ko'rish (guruhsiz ham) |

---

## Endpointlar

### Menyu (ochiq)

| Metod | Yo'l                 | Izoh                                              |
| ----- | -------------------- | ------------------------------------------------- |
| `GET` | `/api/menu`          | Brend + kategoriyalar + 8 mahsulot + Order Bump   |
| `GET` | `/api/products`      | Faqat mahsulotlar massivi                         |
| `GET` | `/api/categories`    | Kategoriyalar ("Hammasi" bilan)                   |
| `GET` | `/api/bump-offers`   | Order Bump takliflari                             |
| `GET` | `/api/brand`         | Brend ma'lumotlari                                |
| `GET` | `/health`            | Holat + sozlamalar diagnostikasi                  |

### Buyurtmalar

| Metod   | Yo'l                       | Himoya          | Izoh                       |
| ------- | -------------------------- | --------------- | -------------------------- |
| `POST`  | `/api/orders`              | rate limit      | Buyurtma yaratish          |
| `GET`   | `/api/orders`              | `x-admin-token` | Ro'yxat (filtr + sahifa)   |
| `GET`   | `/api/orders/:id`          | `x-admin-token` | Bitta buyurtma             |
| `PATCH` | `/api/orders/:id/status`   | `x-admin-token` | Holatni yangilash          |

`:id` o'rniga ichki id, `42` yoki `FFS-00042` yozish mumkin.

### Telegram

| Metod  | Yo'l                      | Izoh                                     |
| ------ | ------------------------- | ---------------------------------------- |
| `POST` | `/api/telegram/webhook`   | Guruhdagi tugmalar (`callback_query`)    |

---

## Buyurtma yaratish

```http
POST /api/orders
Content-Type: application/json
X-Telegram-Init-Data: <Telegram WebApp initData>
```

```json
{
  "items": [
    { "productId": "p1", "qty": 2, "note": "achchiq bo'lmasin" },
    { "productId": "p5", "qty": 1 }
  ],
  "bumps": [{ "productId": "bump-fries", "qty": 1 }],
  "customer": {
    "name": "Aziz",
    "phone": "+998901234567",
    "address": "Chilonzor 5-kvartal 12-uy",
    "comment": "19:00 ga"
  },
  "deliveryType": "delivery",
  "total": 245000
}
```

Javob (`201`):

```json
{
  "ok": true,
  "orderId": "FFS-00001",
  "contactPhone": "+998200090157",
  "message": "Buyurtmangiz qabul qilindi...",
  "order": { "id": "...", "status": "NEW", "total": 245000, "...": "..." },
  "notify": "SENT | SKIPPED | FAILED"
}
```

### Narx serverda qayta hisoblanadi

Mijoz yuborgan `price` va `total` **hisobga olinmaydi**. Summa har doim
`src/data/menu.ts` dagi narxlardan hisoblanadi. Farq bo'lsa javobga
`"recalculated": true` va `clientTotal` qo'shiladi, log'ga ogohlantirish yoziladi.

Noma'lum `productId`, noto'g'ri telefon yoki qisqa manzil -> `400` + `details[]`.

---

## Buyurtma holatlari

```
NEW ──► ACCEPTED ──► COOKING ──► ON_THE_WAY ──► DELIVERED
 │          │           │            │
 └──────────┴───────────┴────────────┴──► CANCELLED
```

| Status       | Nomi            | Tugma                |
| ------------ | --------------- | -------------------- |
| `NEW`        | Yangi           | —                    |
| `ACCEPTED`   | Qabul qilindi   | ✅ Qabul qilish      |
| `COOKING`    | Tayyorlanmoqda  | 👨‍🍳 Tayyorlanmoqda    |
| `ON_THE_WAY` | Yo'lga chiqdi   | 🛵 Yo'lga chiqdi     |
| `DELIVERED`  | Yetkazildi      | 🎉 Yetkazildi        |
| `CANCELLED`  | Bekor qilindi   | ❌ Bekor qilish      |

`DELIVERED` va `CANCELLED` — yakuniy holatlar, ulardan keyin tugma qolmaydi.
Ruxsat etilmagan o'tish `422` qaytaradi. Qoidalar bitta joyda:
[`src/services/orderService.ts`](src/services/orderService.ts) -> `ALLOWED_TRANSITIONS`.

Ikki operator bir vaqtda tugma bossa, ikkinchisi `409` oladi (optimistik qulf).

Holatni API orqali yangilash:

```powershell
curl.exe -X PATCH http://localhost:4000/api/orders/FFS-00001/status -H "x-admin-token: SIZNING_TOKEN" -H "Content-Type: application/json" -d "{\"status\":\"ACCEPTED\"}"
```

---

## Telegram oshxona guruhini ulash

Guruh ulanmagan bo'lsa ham **hammasi ishlaydi**: buyurtma bazaga yoziladi,
API `201` qaytaradi, log'da `SKIPPED` ko'rinadi. Server qulamaydi.

Ulash uchun:

**1. Bot yarating** — [@BotFather](https://t.me/BotFather) -> `/newbot` -> tokenni oling.

**2. Botni oshxona guruhiga qo'shing** va admin qiling.

**3. Guruh chat id sini toping:**

```powershell
npm run telegram:chatid
```

**4. `.env` ni to'ldiring** — ikki qiymat yetarli:

```env
TELEGRAM_BOT_TOKEN=123456:AA...
FFS_KITCHEN_CHAT_ID=-1001234567890
```

**5. Webhook'ni o'rnating** (tugmalar ishlashi uchun):

```env
PUBLIC_BASE_URL=https://api.ffs.uz
TELEGRAM_WEBHOOK_SECRET=tasodifiy-uzun-satr
```

```powershell
npm run telegram:setup
```

> Lokalda sinash uchun `ngrok http 4000` ishlating va olingan HTTPS manzilni
> `PUBLIC_BASE_URL` ga yozing.

### Fallback nomlar

`.env` da qaysi nom yozilganidan qat'i nazar ishlaydi:

| Maqsad      | Birinchi navbatda       | Fallback'lar                                        |
| ----------- | ----------------------- | --------------------------------------------------- |
| Bot token   | `TELEGRAM_BOT_TOKEN`    | `BOT_TOKEN`, `FFS_BOT_TOKEN`                        |
| Guruh id    | `FFS_KITCHEN_CHAT_ID`   | `KITCHEN_CHAT_ID`, `TELEGRAM_CHAT_ID`, `TELEGRAM_GROUP_ID` |
| CORS        | `CORS_ORIGINS`          | `CORS_ORIGIN`, `FRONTEND_URL`                       |

### Chekni oldindan ko'rish

```powershell
npm run telegram:preview
```

---

## Xavfsizlik

| Qatlam                | Holati                                                              |
| --------------------- | ------------------------------------------------------------------- |
| **Narx**              | Har doim serverda qayta hisoblanadi — mijoz narxiga ishonilmaydi     |
| **CORS**              | `CORS_ORIGINS` ro'yxati; begona origin `403`                        |
| **Admin endpointlar** | `x-admin-token`, `timingSafeEqual` bilan solishtiriladi             |
| **Token bo'sh bo'lsa**| Admin endpointlar `503` qaytaradi — ochiq qolmaydi                  |
| **Rate limit**        | `POST /api/orders` uchun IP bo'yicha (`ORDER_RATE_LIMIT_PER_MIN`)    |
| **Webhook**           | `X-Telegram-Bot-Api-Secret-Token` tekshiriladi                      |
| **initData**          | HMAC-SHA256 imzo (`VERIFY_TELEGRAM_INIT_DATA=true` bo'lsa majburiy) |
| **Helmet**            | Xavfsizlik sarlavhalari                                             |
| **Body limit**        | 256 KB                                                              |

`VERIFY_TELEGRAM_INIT_DATA=true` qilsangiz, `POST /api/orders` faqat
haqiqiy Telegram ichidan ishlaydi (brauzerda sinab bo'lmaydi).
Ishlab chiqarishda **yoqish tavsiya etiladi**.

---

## PostgreSQL ulash

```env
DATABASE_URL=postgresql://postgres:parol@localhost:5432/ffs?schema=public
```

```powershell
npm run prisma:migrate
```

Serverda:

```powershell
npm run prisma:deploy
```

Sxema: [`prisma/schema.prisma`](prisma/schema.prisma) — `Order`, `OrderItem`,
`OrderEvent`. Har bir status o'zgarishi `OrderEvent` ga yoziladi (kim, qachon,
qaysi holatdan qaysi holatga).

---

## Loyiha tuzilishi

```
backend/
├─ prisma/schema.prisma      # PostgreSQL sxemasi
├─ scripts/                  # chat id topish, webhook, chek preview
└─ src/
   ├─ index.ts               # ishga tushirish, graceful shutdown
   ├─ app.ts                 # express, helmet, cors, routelar
   ├─ config/env.ts          # .env + fallback nomlar
   ├─ data/menu.ts           # ⚠️ NARXLAR UCHUN YAGONA MANBA
   ├─ db/
   │  ├─ repo.ts             # repozitoriy interfeysi
   │  ├─ prismaRepo.ts       # PostgreSQL
   │  ├─ memoryRepo.ts       # xotira (DATABASE_URL bo'sh bo'lsa)
   │  └─ index.ts            # qaysi birini ishlatishni tanlaydi
   ├─ lib/
   │  ├─ initData.ts         # Telegram imzo tekshiruvi
   │  ├─ money.ts            # "99 000 so'm"
   │  └─ logger.ts
   ├─ middleware/
   │  ├─ errors.ts           # yagona xato formati
   │  └─ security.ts         # CORS, admin token, initData, rate limit
   ├─ routes/                # menu, orders, telegram, health
   ├─ services/
   │  ├─ orderService.ts     # validatsiya, narx, status qoidalari
   │  ├─ statusService.ts    # status o'zgartirishning yagona nuqtasi
   │  ├─ telegram.ts         # Bot API, chek, inline tugmalar
   │  └─ orderView.ts        # API javob shakli
   └─ types/index.ts
```

---

## Frontend bilan ulash

Frontend (ildiz papka) `.env.local` ga:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
```

Backend `.env` ga frontend domenini qo'shing:

```env
CORS_ORIGINS=http://localhost:3000
```

Id'lar ikkala tomonda bir xil: mahsulotlar `p1`...`p8`,
qo'shimchalar `bump-fries` / `bump-sauce` / `bump-drink`,
kategoriyalar `combo` / `burger` / `hotdog`.

> **Eslatma:** frontend `GET /api/stories` ni ham chaqiradi — bu endpoint
> backendda yo'q (aksiya kontenti menyu doirasiga kirmaydi). Frontend `404`
> olganda o'zining lokal stories ma'lumotiga qaytadi, xato ko'rinmaydi.

---

## Aloqa

**Telefon:** +998 20 009 01 57
**Yetkazib berish:** operator bilan kelishiladi.
