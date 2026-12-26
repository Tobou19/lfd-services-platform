import { MessageForm } from '@/components/forms';
import { Figures, Head, HowWeHelp, PageTitle } from '@/components/sections';
import { getT } from '@/lib/lang-server';
import { site, whatsappLink } from '@/lib/site';
export const generateMetadata = () => ({ title: 'Contact' });
export default async function Page() {
  const { t } = await getT();
  return <><PageTitle title="Contact" photo="basilic" />
    <section className="pt-20"><div className="wrap grid gap-8 md:grid-cols-2">
      <div className="card p-10"><span className="kick">{site.email ? t('Écrivez-nous', 'Email us') : t('Nous rencontrer', 'Meet us')}</span><h2 className="text-[32px]">{t('Une question sur nos services ?', 'A question about our services?')}</h2><p className="my-5">{site.address}</p>{site.email && <a className="btn break-all !normal-case" href={`mailto:${site.email}`}>{site.email}</a>}</div>
      <div className="card p-10"><span className="kick">{site.whatsapp ? 'WhatsApp' : t('Rendez-vous', 'Appointments')}</span><h2 className="text-[32px]">{t('Besoin d’une réponse rapide ?', 'Need a quick answer?')}</h2><p className="my-5">{site.whatsapp ? t('Discutez directement avec notre équipe.', 'Chat directly with our team.') : t('Choisissez un créneau avec notre équipe.', 'Pick a time slot with our team.')}</p>{site.whatsapp ? <a className="btn" href={whatsappLink()}>{site.whatsapp}</a> : <a className="btn" href="/reservation">{t('Réserver', 'Book')}</a>}</div></div></section>
    <section className="sec"><div className="wrap grid gap-12 lg:grid-cols-2"><Head kick="Contact" title={t('Envoyez-nous un message', 'Send us a message')} /><MessageForm kind="contact" /></div></section>
    <HowWeHelp /><Figures /></>;
}
