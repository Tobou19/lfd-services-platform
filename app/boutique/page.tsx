import { Catalogue } from '@/components/Catalogue';
import { PageTitle } from '@/components/sections';
import { ProductGallery } from '@/components/ProductGallery';
import { getT } from '@/lib/lang-server';
import { listProducts } from '@/lib/products';
export const generateMetadata = async () => ({ title: (await getT()).t('Boutique officielle', 'Official store') });
export default async function Page({ searchParams }: { searchParams: Promise<{ canceled?: string }> }) {
  const { t } = await getT();
  return <><PageTitle title={t('Boutique officielle', 'Official store')} photo="gingembre" /><section className="py-16"><div className="wrap">{(await searchParams).canceled && <p role="status" className="card mb-8 p-4 text-strong">{t('Paiement annulé : rien n’a été débité.', 'Payment cancelled: you have not been charged.')}</p>}<Catalogue products={await listProducts()} /></div></section><ProductGallery /></>;
}
