'use client';
import { useRouter } from 'next/navigation';
import { createContext, useContext, useEffect, useState } from 'react';
import type { L, Lang } from '@/lib/i18n';
import { MAX_QUANTITY } from '@/lib/order-validation.mjs';
import { isCurrency, type Currency } from '@/lib/money';

export type Product = { id: string; slug: string; title: string; description: string | null; category: 'plantes' | 'alimentation' | 'livre' | 'guide_numerique'; price_xaf: number; price_usd: number; stock_quantity: number; is_digital: boolean; cover_image_url: string | null };
export type Line = { product: Product; quantity: number };
type Ctx = {
  lang: Lang; t: (fr: string, en: string) => string; tr: (x: L) => string; setLang: (l: Lang) => void;
  currency: Currency; setCurrency: (c: Currency) => void;
  cart: Line[]; setQty: (p: Product, q: number) => void; clearCart: () => void; cartOpen: boolean; setCartOpen: (o: boolean) => void;
};
const C = createContext<Ctx | null>(null);
export const useSite = () => useContext(C)!;
const cookie = (k: string, v: string) => { document.cookie = `${k}=${v};path=/;max-age=31536000;samesite=lax`; };

export function Providers({ lang, currency: initial, children }: { lang: Lang; currency: Currency; children: React.ReactNode }) {
  const router = useRouter();
  const [currency, setCur] = useState(initial), [cart, setCart] = useState<Line[]>([]), [cartOpen, setCartOpen] = useState(false);
  useEffect(() => { try { const s = JSON.parse(localStorage.getItem('lfd-cart') || '[]'); if (Array.isArray(s)) setCart(s); } catch { /* panier illisible : on repart à vide */ } }, []);
  const save = (c: Line[]) => { setCart(c); try { localStorage.setItem('lfd-cart', JSON.stringify(c)); } catch { /* Keep the in-memory cart. */ } };
  return (
    <C.Provider value={{
      lang, t: (fr, en) => (lang === 'en' ? en : fr), tr: (x) => x[lang], setLang: (v) => { cookie('lang', v); router.refresh(); },
      currency, setCurrency: (v) => { if (isCurrency(v)) { cookie('currency', v); setCur(v); } },
      cart, cartOpen, setCartOpen, clearCart: () => save([]),
      setQty: (product, q) => {
        const max = product.is_digital ? MAX_QUANTITY : Math.min(MAX_QUANTITY, product.stock_quantity), quantity = Math.min(q, max), rest = cart.filter((x) => x.product.id !== product.id), i = cart.findIndex((x) => x.product.id === product.id);
        if (quantity <= 0) return save(rest);
        save(i < 0 ? [...cart, { product, quantity }] : cart.map((x, j) => (j === i ? { product, quantity } : x)));
      },
    }}>{children}</C.Provider>
  );
}
