import type { MetadataRoute } from 'next';
import { listEvents } from '@/lib/events';
import { listProducts } from '@/lib/products';
import { nav, site } from '@/lib/site';
export const dynamic = 'force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = nav.flatMap((n) => [n.href, ...(n.children ?? []).map((c) => c.href)]).filter((h) => !h.includes('?') && h !== '/espace-membre');
  const [products, events] = await Promise.all([listProducts(), listEvents()]);
  return [...new Set([...pages, '/payer-facture', ...products.map((p) => `/boutique/${p.slug}`), ...events.map((e) => `/seminaires/${e.slug}`)])].map((p) => ({ url: site.url + (p === '/' ? '' : p) }));
}
