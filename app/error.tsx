'use client';
import { useSite } from '@/components/Providers';

/** Écran de secours bilingue : l'en-tête et le pied de page restent affichés. */
export default function ErrorPage() {
  const { t } = useSite();
  return <section className="wrap py-32 text-center"><div role="alert"><h1 className="text-3xl">{t('Une erreur est survenue.', 'Something went wrong.')}</h1></div><button className="btn-gold mt-10" onClick={() => location.reload()}>{t('Réessayer', 'Try again')}</button></section>;
}
