import '@fontsource/marcellus/latin-ext-400.css';
import '@fontsource/source-sans-3/400.css';
import '@fontsource/source-sans-3/600.css';
import '@fontsource/source-sans-3/700.css';
import './globals.css';
import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { cookies } from 'next/headers';
import { CartDrawer } from '@/components/CartDrawer';
import { Header } from '@/components/Header';
import { Providers } from '@/components/Providers';
import { Footer } from '@/components/sections';
import { getT } from '@/lib/lang-server';
import { isCurrency } from '@/lib/money';
import { site } from '@/lib/site';

// Police des titres préchargée : le titre d'accueil ne saute pas à son arrivée.
const marcellus = localFont({ src: '../node_modules/@fontsource/marcellus/files/marcellus-latin-400-normal.woff2', weight: '400', display: 'swap', variable: '--font-marcellus' });

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t, tr } = await getT();
  const description = t(
    'Découvrez les consultations, les ateliers et les formations de LFD au Cameroun. Réservez une séance au centre ou en visioconférence.',
    'Explore LFD consultations, workshops and courses in Cameroon. Book a session at the centre or by video call.',
  );
  return {
    metadataBase: new URL(site.url),
    title: { default: `${site.name} | ${tr(site.baseline)}`, template: `%s | ${site.name}` },
    description,
    openGraph: { siteName: site.name, type: 'website', locale: lang === 'en' ? 'en_CM' : 'fr_CM' },
    twitter: { card: 'summary_large_image' },
  };
}

export default async function Layout({ children }: { children: React.ReactNode }) {
  const { lang, t } = await getT(), c = (await cookies()).get('currency')?.value;
  const organization = {
    '@context': 'https://schema.org', '@type': 'Organization',
    name: site.name, url: site.url, logo: new URL('/images/logo-lfd.png', site.url).href,
    sameAs: site.socials.map(([, url]) => url),
    email: site.email || undefined, telephone: site.phones[0],
  };
  return (
    <html lang={lang} className={marcellus.variable}><body>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization).replace(/</g, '\\u003c') }} />
      <Providers lang={lang} currency={isCurrency(c) ? c : 'XAF'}>
        <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-gold focus:p-3 focus:text-black">{t('Aller au contenu', 'Skip to content')}</a>
        <Header /><main id="contenu" tabIndex={-1} className="scroll-mt-20 xl:scroll-mt-32">{children}</main><Footer /><CartDrawer />
      </Providers></body></html>
  );
}
