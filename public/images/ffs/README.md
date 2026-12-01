# FFS mahsulot rasmlari

Rasm fayllarini **aynan shu papkaga** quyidagi nomlar bilan qo'ying.
Fayl qo'yilishi bilan ilovada avtomatik ko'rinadi — kodda hech narsa
o'zgartirish kerak emas. Rasm bo'lmasa chiroyli emoji + gradient fallback
ko'rsatiladi.

| Mahsulot            | Fayl nomi               | Narx          |
| ------------------- | ----------------------- | ------------- |
| Crunch Duo combo    | `crunch-duo-combo.jpg`  | 99 000 so'm   |
| MADINA KOMBO        | `madina-kombo.jpg`      | 48 000 so'm   |
| YOLG'IZLIK COMBO    | `yolgizlik-combo.jpg`   | 43 000 so'm   |
| 1KG                 | `1kg.jpg`               | 95 000 so'm   |
| FFS BOSS BURGER     | `ffs-boss-burger.jpg`   | 35 000 so'm   |
| FFS MEGA MIX        | `ffs-mega-mix.jpg`      | 38 000 so'm   |
| Cheese Storm        | `cheese-storm.jpg`      | 27 000 so'm   |
| Spicy Bite          | `spicy-bite.jpg`        | 24 000 so'm   |

## Tavsiyalar

- **O'lcham:** 800×800 px (kvadrat) yoki 1200×900 px
- **Format:** `.jpg` (eng yengil). `.png` ishlatmoqchi bo'lsangiz,
  `src/data/products.ts` ichidagi `image` maydonidagi kengaytmani
  `.png` ga o'zgartiring.
- **Hajm:** har bir rasm 300 KB dan oshmasin (Telegram'da tez yuklanishi uchun)
- **Fon:** mahsulot markazda, chetlarida bo'sh joy qolsin — karta
  rasmni `object-cover` bilan kesadi.
