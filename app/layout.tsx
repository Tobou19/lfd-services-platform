import '@fontsource/marcellus/400.css';
import '@fontsource/source-sans-3/400.css';
import '@fontsource/source-sans-3/600.css';
import '@fontsource/source-sans-3/700.css';
import './globals.css';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { CartDrawer } from '@/components/CartDrawer';
import { Header } from '@/components/Header';
import { Providers } from '@/components/Providers';
import { Footer } from '@/components/sections';
import { getT } from '@/lib/lang-server';
import { isCurrency } from '@/lib/money';
import { site } from '@/lib/site';

export async function generateMetadata(): Promise<Metadata> {
  const { tr } = await getT();
  return { metadataBase: new URL(site.url), title: { default: `${site.name} | ${tr(site.baseline)}`, template: `%s | ${site.name}` }, description: `${site.name} : ${tr(site.baseline)}.`, openGraph: { siteName: site.name, type: 'website' } };
}
export default async function Layout({ children }: { children: React.ReactNode }) {
  const { lang, t } = await getT(), c = (await cookies()).get('currency')?.value;
  return (
    <html lang={lang}><body>
      <Providers lang={lang} currency={isCurrency(c) ? c : 'XAF'}>
        <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-gold focus:p-3 focus:text-black">{t('Aller au contenu', 'Skip to content')}</a>
        <Header /><main id="contenu">{children}</main><Footer /><CartDrawer />
      </Providers></body></html>
  );
}
