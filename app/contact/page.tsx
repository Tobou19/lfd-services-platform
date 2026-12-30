import { MessageForm } from '@/components/forms';
import { Figures, Head, HowWeHelp, PageTitle } from '@/components/sections';
import { getT } from '@/lib/lang-server';
import { site, whatsappLink } from '@/lib/site';
export const generateMetadata = () => ({ title: 'Contact' });
export default async function Page() {
  const { t } = await getT();
  return <><PageTitle title="Contact" photo="basilic" />
    <section className="pt-20"><div className="wrap grid gap-8 md:grid-cols-2">
      <div className="card p-10"><span className="kick">{site.email ? t('Écrivez-nous', 'Email us') : t('Nous rencontrer', 'Meet us')}</span><h2 className="text-[32px]">{t('Une question sur nos services ?', 'A question about our services?')}</h2><p className="my-5">{site.address}</p><p className="mb-5">{t('Privilégiez un message écrit par WhatsApp ou SMS. Indiquez votre ville et le service recherché.', 'Please contact us in writing by WhatsApp or text message. Include your city and the service you need.')}</p>{site.email && <a className="btn break-all !normal-case" href={`mailto:${site.email}`}>{site.email}</a>}</div>
      <div className="card p-10"><span className="kick">{site.whatsapp ? 'WhatsApp' : t('Rendez-vous', 'Appointments')}</span><h2 className="text-[32px]">{t('Besoin d’une réponse rapide ?', 'Need a quick answer?')}</h2><p className="my-5">{site.whatsapp ? t('Discutez directement avec notre équipe.', 'Chat directly with our team.') : t('Choisissez un créneau avec notre équipe.', 'Pick a time slot with our team.')}</p>{site.whatsapp ? <a className="btn" href={whatsappLink()}>{site.whatsapp}</a> : <a className="btn" href="/reservation">{t('Réserver', 'Book')}</a>}</div></div></section>
    <section className="wrap mt-14">
      <h2 className="text-3xl">{t('Repères pour votre visite', 'Finding your way')}</h2>
      <p className="mt-3">{t('Confirmez le lieu et l’heure de votre rendez-vous avant de vous déplacer.', 'Confirm your appointment time and location before travelling.')}</p>
      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <div className="border-l-2 border-gold pl-5"><h3 className="text-2xl">Yaoundé</h3>
          <p className="mt-2">{t('Après le carrefour Anguissa, derrière le stade Malien, sur la route goudronnée vers le marché des poulets.', 'Past Anguissa junction, behind Stade Malien, on the paved road towards the poultry market.')}</p></div>
        <div className="border-l-2 border-gold pl-5"><h3 className="text-2xl">Bafoussam</h3>
          <p className="mt-2">{t('Au Pessi Hôtel, derrière Avenir Voyage, sur la route de Bandjoun.', 'At Pessi Hôtel, behind Avenir Voyage, on the road to Bandjoun.')}</p></div>
      </div>
    </section>
    <section className="sec"><div className="wrap grid gap-12 lg:grid-cols-2"><Head kick="Contact" title={t('Envoyez-nous un message', 'Send us a message')} /><MessageForm kind="contact" /></div></section>
    <HowWeHelp /><Figures /></>;
}
