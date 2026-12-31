import Image from 'next/image';
import Link from 'next/link';
import { getT } from '@/lib/lang-server';
import { productPhotos } from '@/lib/photos';
import { Photo } from './Photo';
import { Head } from './sections';

/** Photos des produits et prix indicatifs du menu 2027 : la vente passe par les fiches du catalogue. */
export async function ProductGallery() {
  const { t, tr } = await getT();
  return (
    <section className="sec bg-panel"><div className="wrap"><Photo k="bandeau" decorative sizes="100vw" className="mb-14 aspect-[1139/206] w-full" />
      <div className="flex flex-wrap items-end justify-between gap-8"><Head kick={t('Nos produits', 'Our products')} title={t('Nos produits en images', 'Our products in pictures')} /><Link href="/contact" className="btn">{t('Demander un prix', 'Ask for a price')}</Link></div>
      <p className="mt-5 max-w-3xl">{t('Prix indicatifs du menu 2027, en dollars américains. Le centre confirme le prix et la disponibilité avant tout achat.', 'Indicative prices from the 2027 menu, in US dollars. The centre confirms price and availability before any purchase.')}</p>
      <ul className="mt-12 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">{productPhotos.map((p) => <li key={p.file}><figure>
        <span className="pic relative block aspect-[3/4] w-full"><Image src={`/images/${p.file}.jpg`} alt={p.title ? '' : t('Produit (LFD)-Services', '(LFD)-Services product')} fill sizes="(min-width: 1220px) 280px, (min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw" className="object-cover" /></span>
        {p.title && <figcaption className="mt-3 text-strong">{tr(p.title)}{p.usd && <span className="block font-semibold text-accent">{t(`${p.usd} $ US`, `US$${p.usd}`)}</span>}</figcaption>}</figure></li>)}</ul></div></section>
  );
}
