'use client';
import Image from 'next/image';
import Link from 'next/link';
import { MAX_LINES, MAX_QUANTITY } from '@/lib/order-validation.mjs';
import { money, productPrice } from '@/lib/money';
import { categories } from '@/lib/site';
import { Art } from './Art';
import { useSite, type Product } from './Providers';
export function Cover({ p, n = 0, eager }: { p: Product; n?: number; eager?: boolean }) {
  // Seules les images de notre stockage peuvent être redimensionnées ; une autre adresse est servie telle quelle.
  return p.cover_image_url ? <Image priority={eager} src={p.cover_image_url} alt="" width={600} height={600} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" unoptimized={!/^\/|^https:\/\/[^/]+\.supabase\.co\//.test(p.cover_image_url)} className="aspect-square w-full object-cover" /> : <Art n={n} className="aspect-square w-full" />;
}
export function AddToCart({ p }: { p: Product }) {
  const { t, cart, setQty, setCartOpen } = useSite(), q = cart.find((l) => l.product.id === p.id)?.quantity ?? 0, out = !p.is_digital && p.stock_quantity < 1;
  const full = (!q && cart.length >= MAX_LINES) || q >= MAX_QUANTITY || (!p.is_digital && q >= p.stock_quantity);
  return <button className="btn w-full" disabled={out} onClick={() => { if (!full) setQty(p, q + 1); setCartOpen(true); }}>{out ? t('Rupture de stock', 'Out of stock') : full ? t('Voir le panier', 'View cart') : t('Ajouter au panier', 'Add to cart')}<span className="sr-only"> : {p.title}</span></button>;
}
export const Price = ({ p }: { p: Product }) => { const { currency, lang } = useSite(); return <p className="font-head text-2xl font-semibold text-accent">{money(productPrice(p, currency), currency, lang)}</p>; };
export function ProductCard({ p, n }: { p: Product; n: number }) {
  const { tr } = useSite();
  return <article className="card flex flex-col"><Link href={`/boutique/${p.slug}`} tabIndex={-1} aria-hidden><Cover p={p} n={n} /></Link><div className="flex flex-1 flex-col gap-3 p-6"><span className="kick !mb-0">{tr(categories[p.category])}</span><h3 className="flex-1 text-2xl"><Link href={`/boutique/${p.slug}`} className="hover:text-accent">{p.title}</Link></h3><Price p={p} /><AddToCart p={p} /></div></article>;
}
