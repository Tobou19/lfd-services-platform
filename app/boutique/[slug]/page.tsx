import { notFound } from 'next/navigation';
import { AddToCart, Cover, Price, ProductCard } from '@/components/ProductCard';
import { Head } from '@/components/sections';
import { getT } from '@/lib/lang-server';
import { listProducts } from '@/lib/products';
import { categories, healthNotice } from '@/lib/site';
type P = { params: Promise<{ slug: string }> };
export const generateMetadata = async ({ params }: P) => { const { slug } = await params, p = (await listProducts()).find((x) => x.slug === slug); return { title: p?.title, description: p?.description }; };
export default async function Page({ params }: P) {
  const { t, tr } = await getT(), { slug } = await params, all = await listProducts(), p = all.find((x) => x.slug === slug);
  if (!p) notFound();
  const more = all.filter((x) => x.id !== p.id).sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category)).slice(0, 3);
  return <section className="sec"><div className="wrap"><div className="grid gap-14 md:grid-cols-2"><div className="border border-line"><Cover p={p} /></div><div className="space-y-6"><span className="kick">{tr(categories[p.category])}</span><h1 className="text-[42px]">{p.title}</h1><Price p={p} /><p className="whitespace-pre-line text-lg">{p.description}</p><p className="text-strong">{p.is_digital ? t('Produit numérique, téléchargeable après paiement.', 'Digital product, downloadable after payment.') : `${p.stock_quantity} ${t('en stock', 'in stock')}`}</p><AddToCart p={p} />{['plantes', 'alimentation'].includes(p.category) && <p className="border-l-2 border-accent pl-4">{tr(healthNotice)}</p>}</div></div>
    {more.length > 0 && <div className="mt-24"><Head title={t('À découvrir aussi', 'You may also like')} /><div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{more.map((x, i) => <ProductCard key={x.id} p={x} n={i + 1} />)}</div></div>}</div></section>;
}
