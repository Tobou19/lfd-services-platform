'use client';
import { useState } from 'react';
import { CURRENCIES, type Currency } from '@/lib/money';
import { categories } from '@/lib/site';
import { ProductCard } from './ProductCard';
import { useSite, type Product } from './Providers';
export function Catalogue({ products }: { products: Product[] }) {
  const { t, tr, currency, setCurrency } = useSite(), [cat, setCat] = useState(''), [sort, setSort] = useState('recent');
  const list = products.filter((p) => !cat || p.category === cat);
  if (sort === 'asc') list.sort((a, b) => a.price_xaf - b.price_xaf); if (sort === 'desc') list.sort((a, b) => b.price_xaf - a.price_xaf);
  if (!products.length) return <p className="card p-8 text-center text-strong">{t('Le catalogue est en cours de préparation.', 'The catalogue is being prepared.')}</p>;
  return <><div className="mb-8 flex flex-wrap gap-3" role="group" aria-label={t('Filtrer par catégorie', 'Filter by category')}>{[['', t('Tout', 'All')], ...Object.entries(categories).map(([k, v]) => [k, tr(v)])].map(([k, v]) => <button key={k} aria-pressed={cat === k} onClick={() => setCat(k)} className={`${cat === k ? 'btn-gold' : 'btn'} !min-h-11 !px-5`}>{v}</button>)}</div>
    <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-y border-line py-4"><p role="status">{list.length} {t(list.length > 1 ? 'articles' : 'article', list.length === 1 ? 'item' : 'items')}</p><div className="flex gap-3"><select aria-label={t('Devise', 'Currency')} value={currency} onChange={(e) => setCurrency(e.target.value as Currency)} className="field !w-auto">{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select><select aria-label={t('Trier', 'Sort')} value={sort} onChange={(e) => setSort(e.target.value)} className="field !w-auto"><option value="recent">{t('Plus récents', 'Latest')}</option><option value="asc">{t('Prix croissant', 'Price: low to high')}</option><option value="desc">{t('Prix décroissant', 'Price: high to low')}</option></select></div></div>
    {list.length ? <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{list.map((p, i) => <ProductCard key={p.id} p={p} n={i} />)}</div> : <p>{t('Aucun article dans cette catégorie pour le moment.', 'No items in this category yet.')}</p>}</>;
}
