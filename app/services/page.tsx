import Link from 'next/link';
import { Photo } from '@/components/Photo';
import { MessageForm } from '@/components/forms';
import { Figures, Head, HowWeHelp, PageTitle, ServicesGrid } from '@/components/sections';
import { getT } from '@/lib/lang-server';
export const generateMetadata = async () => ({ title: 'Services', description: (await getT()).t('Les huit services de santé naturelle de (LFD)-Services.', 'The eight natural health services of (LFD)-Services.') });
export default async function Page() {
  const { t } = await getT();
  return <><PageTitle title={t('Nos services', 'Our services')} photo="herbes" />
    <section className="sec"><div className="wrap"><div className="grid gap-10 lg:grid-cols-2"><Head kick="Services" title={t('Huit services, une même équipe', 'Eight services, one team')} /><p className="text-lg">{t('Vous ne savez pas par où commencer ? La consultation d’orientation vous aide à choisir. Les services peuvent ensuite se suivre seuls ou ensemble.', 'Not sure where to start? The guidance consultation helps you choose. Services can then be followed alone or together.')}</p></div><ServicesGrid /></div></section>
    <div id="alimentation" className="wrap pb-20 md:pb-28">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-6">
        <div><span className="kick">{t('Alimentation vivante','Living food')}</span>
          <h2 className="text-4xl">{t('À la table de LFD','At the LFD table')}</h2>
          <p className="mt-3">{t('Découvrez treize préparations illustrées par leurs ingrédients principaux.', 'Explore thirteen dishes with illustrations of their main ingredients.')}</p>
        </div>
        <Link className="btn-gold" href="/menu-vivant">{t('Voir le menu illustré','View the illustrated menu')}</Link>
      </div><Photo k="legumes" sizes="100vw" className="aspect-[4/3] w-full md:aspect-[1200/473]" /></div>
    <section className="sec bg-panel"><div className="wrap"><Head center kick={t('Commencer', 'Get started')} title={t('Dites-nous ce que vous recherchez', 'Tell us what you are looking for')} /><div className="mx-auto mt-12 max-w-4xl"><MessageForm kind="service" /></div></div></section>
    <HowWeHelp /><Figures /></>;
}
