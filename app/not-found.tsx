import Link from 'next/link';
import { getT } from '@/lib/lang-server';
export default async function NotFound() {
  const { t } = await getT();
  return <section className="wrap py-32 text-center"><p className="font-head text-[120px] font-semibold leading-none text-accent">404</p><h1 className="mt-4 text-3xl">{t('Cette page n’existe pas ou a été déplacée.', 'This page does not exist or has moved.')}</h1><Link href="/" className="btn-gold mt-10">{t('Retour à l’accueil', 'Back to home')}</Link></section>;
}
