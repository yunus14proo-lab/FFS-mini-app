"use client";

import { useEffect, useState } from "react";
import { PRODUCTS } from "@/data/products";
import { api } from "@/services/api";
import type { Product } from "@/types";

// ============================================================
// Mahsulotlarni API (yoki mock) orqali olish
// Backend ulanmagan bo'lsa ham xato bermaydi — lokal datani qaytaradi.
// ============================================================

interface State {
  products: Product[];
  loading: boolean;
  /** Ma'lumot qayerdan keldi — debug/profil uchun */
  source: "live" | "mock";
}

export function useProducts(): State {
  // Boshlang'ich qiymat — lokal menyu: ekran bo'sh "miltillamaydi"
  const [state, setState] = useState<State>({
    products: PRODUCTS,
    loading: true,
    source: "mock",
  });

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const res = await api.getProducts();
      if (cancelled) return;
      if (res.ok) {
        setState({
          products: res.data.length > 0 ? res.data : PRODUCTS,
          loading: false,
          source: res.source,
        });
      } else {
        setState({ products: PRODUCTS, loading: false, source: "mock" });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
