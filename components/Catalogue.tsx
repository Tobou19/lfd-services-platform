'use client';
import { useState } from 'react';
import { matches } from '@/lib/catalogue.mjs';
import { productPrice, CURRENCIES, type Currency } from '@/lib/money';
import { categories } from '@/lib/site';
import { ProductCard } from './ProductCard';
import { useSite, type Product } from './Providers';
export function Catalogue({ products }: { products: Product[] }) {
  const { t, tr, currency, setCurrency } = useSite(), [cat, setCat] = useState(''), [sort, setSort] = useState('recent');
  const [query, setQuery] = useState(''), [available, setAvailable] = useState(false);
  const list = products.filter(p => {
    if ((cat && p.category !== cat) || (available && !p.is_digital && p.stock_quantity < 1)) return false;
    const category = categories[p.category];
    return !query || matches([p.title, category.fr, category.en, p.description].join(' '), query);
  });
  if (sort !== 'recent') {
    const direction = sort === 'asc' ? 1 : -1;
    list.sort((a,b) => direction * (productPrice(a, currency) - productPrice(b, currency)));
  }
  if (!products.length) return <p className="card p-8 text-center text-strong">{t('Le catalogue est en cours de préparation.', 'The catalogue is being prepared.')}</p>;
  return <>
    <div role="search" className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-2">
      <input className="field min-w-0 flex-1 basis-72" type="search" maxLength={100} value={query}
        aria-label={t('Rechercher dans la boutique', 'Search the store')}
        placeholder={t('Nom, ingrédient ou catégorie…', 'Name, ingredient or category…')}
        onChange={e => setQuery(e.target.value)} />
      <label className="flex min-h-11 items-center gap-3 text-strong">
        <input type="checkbox" checked={available} className="size-5 accent-leaf" onChange={e => setAvailable(e.target.checked)} />
        {t('Disponibles uniquement', 'Available only')}
      </label>
      {(query || cat || available) && <button className="min-h-11 text-accent underline underline-offset-4" onClick={() => {setQuery(''); setCat(''); setAvailable(false);}}>
        {t('Effacer les filtres', 'Clear filters')}
      </button>}
    </div>
    <div className="mb-8 flex flex-wrap gap-3" role="group" aria-label={t('Filtrer par catégorie', 'Filter by category')}>{[['', t('Tout', 'All')], ...Object.entries(categories).map(([k, v]) => [k, tr(v)])].map(([k, v]) => <button key={k} aria-pressed={cat === k} onClick={() => setCat(k)} className={`${cat === k ? 'btn-gold' : 'btn'} !min-h-11 !px-5`}>{v}</button>)}</div>
    <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-y border-line py-4"><p role="status">{list.length} {t(list.length > 1 ? 'articles' : 'article', list.length === 1 ? 'item' : 'items')}</p><div className="flex flex-wrap gap-3"><select aria-label={t('Devise', 'Currency')} value={currency} onChange={(e) => setCurrency(e.target.value as Currency)} className="field !w-auto">{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select><select aria-label={t('Trier', 'Sort')} value={sort} onChange={(e) => setSort(e.target.value)} className="field !w-auto"><option value="recent">{t('Plus récents', 'Latest')}</option><option value="asc">{t('Prix croissant', 'Price: low to high')}</option><option value="desc">{t('Prix décroissant', 'Price: high to low')}</option></select></div></div>
    {list.length ? <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{list.map((p, i) => <ProductCard key={p.id} p={p} n={i} />)}</div> : <p>{t('Aucun résultat. Essayez un autre mot ou effacez les filtres.', 'No matches. Try another word or clear the filters.')}</p>}</>;
}
