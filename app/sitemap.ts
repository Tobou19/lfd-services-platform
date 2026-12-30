import type { MetadataRoute } from 'next';
import { listEvents } from '@/lib/events';
import { listProducts } from '@/lib/products';
import { nav, site } from '@/lib/site';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = new Set(['/payer-facture', '/menu-vivant', '/mentions-legales', '/confidentialite']);
  for (const entry of nav) {
    for (const { href } of [entry, ...(entry.children ?? [])]) {
      if (href !== '/espace-membre' && !href.includes('?')) paths.add(href);
    }
  }
  const [products, events] = await Promise.all([listProducts(), listEvents()]);
  for (const { slug } of products) if (slug) paths.add('/boutique/' + encodeURIComponent(slug));
  for (const { slug } of events) if (slug) paths.add('/seminaires/' + encodeURIComponent(slug));
  return Array.from(paths, path => ({ url: new URL(path, site.url).href }));
}
