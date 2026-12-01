import { Router } from "express";
import { env } from "../config/env.js";
import { BUMP_OFFERS, CATEGORIES, PRODUCTS } from "../data/menu.js";

// ============================================================
// Menyu endpointlari
// ------------------------------------------------------------
//  GET /api/menu          — brend + kategoriyalar + mahsulotlar + bump
//  GET /api/products      — faqat mahsulotlar (frontend shartnomasi)
//  GET /api/categories    — kategoriyalar ("Hammasi" bilan)
//  GET /api/bump-offers   — Order Bump takliflari
// ============================================================

export const menuRouter: Router = Router();

const BRAND = {
  name: env.brand.name,
  phone: env.brand.phone,
  phonePretty: "+998 20 009 01 57",
  tagline: "Tez. Issiq. Qarsildoq.",
  workHours: env.brand.workHours,
  deliveryNote: `Yetkazib berish narxi va vaqti operator bilan kelishiladi (${env.brand.phone}).`,
  currency: "so'm",
};

/** Menyu o'zgarganda yangilanadigan versiya — keshni bekor qilish uchun */
const MENU_VERSION = "2026-12-01";

menuRouter.get("/menu", (_req, res) => {
  res.json({
    ok: true,
    version: MENU_VERSION,
    brand: BRAND,
    categories: CATEGORIES,
    products: PRODUCTS,
    bumpOffers: BUMP_OFFERS,
  });
});

// --- Frontend alohida-alohida ham so'raydi ---

menuRouter.get("/products", (_req, res) => {
  res.json(PRODUCTS);
});

menuRouter.get("/categories", (_req, res) => {
  // Frontend filtrlarida "Hammasi" birinchi turadi
  res.json([{ id: "all", title: "Hammasi", emoji: "🔥" }, ...CATEGORIES]);
});

menuRouter.get("/bump-offers", (_req, res) => {
  res.json(BUMP_OFFERS);
});

menuRouter.get("/brand", (_req, res) => {
  res.json({ ok: true, brand: BRAND });
});
