import { LegalPage } from '@/components/LegalPage';
import { getT } from '@/lib/lang-server';
import { healthNotice, site } from '@/lib/site';
export const generateMetadata = async () => ({ title: (await getT()).t('Mentions légales', 'Legal notice') });
export default async function Page() {
  const { t, tr } = await getT();
  return <LegalPage title={t('Mentions légales', 'Legal notice')} intro={t('Qui publie ce site, qui l’héberge et ce que vous pouvez en réutiliser.', 'Who publishes this site, who hosts it and what you may reuse.')} parts={[
    // À compléter par la direction avant l'ouverture commerciale : forme juridique, immatriculation, responsable de la publication.
    [t('Éditeur', 'Publisher'), <p key="e">{site.name}, {tr(site.baseline).toLowerCase()}<br />{site.address}{site.email && <><br /><a className="text-accent underline" href={`mailto:${site.email}`}>{site.email}</a></>}{site.phones.map((p) => <span key={p}><br />{p}</span>)}</p>],
    [t('Hébergement', 'Hosting'), <p key="h">{t('Site : Vercel Inc., États-Unis. Base de données : Supabase, serveurs situés à Paris.', 'Site: Vercel Inc., United States. Database: Supabase, servers located in Paris.')}</p>],
    [t('Santé', 'Health'), <p key="s">{tr(healthNotice)}</p>],
    [t('Contenus', 'Content'), <p key="c">{t('Les textes, le logo et les images de (LFD)-Services ne peuvent pas être reproduits sans accord écrit. Certaines photos proviennent de Burst, et la carte de l’Afrique de Natural Earth.', 'The texts, logo and images of (LFD)-Services may not be reproduced without written permission. Some photos come from Burst, and the map of Africa from Natural Earth.')}</p>],
  ]} />;
}
