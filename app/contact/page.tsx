import Link from 'next/link';
import { MessageForm } from '@/components/forms';
import { Photo } from '@/components/Photo';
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
      <Photo k="centre" className="mt-8 aspect-[1008/522] w-full overflow-hidden rounded-2xl" sizes="(min-width: 1220px) 1180px, 100vw" />
      <div className="mt-8 grid gap-8 md:grid-cols-2">
        <div className="border-l-2 border-gold pl-5"><h3 className="text-2xl">Yaoundé</h3>
          <p className="mt-2">{t('Après le carrefour Anguissa, derrière le stade Malien, sur la route goudronnée vers le marché des poulets.', 'Past Anguissa junction, behind Stade Malien, on the paved road towards the poultry market.')}</p></div>
        <div className="border-l-2 border-gold pl-5"><h3 className="text-2xl">Bafoussam</h3>
          <p className="mt-2">{t('Au Pessi Hôtel, derrière Avenir Voyage, sur la route de Bandjoun.', 'At Pessi Hôtel, behind Avenir Voyage, on the road to Bandjoun.')}</p></div>
        <div className="border-l-2 border-gold pl-5"><h3 className="text-2xl">Douala</h3>
          <p className="mt-2">{t('Vers Lendi, après la fin du goudron de Mbangue.', 'Towards Lendi, past the end of the paved road at Mbangue.')}</p></div>
        <div className="border-l-2 border-gold pl-5"><h3 className="text-2xl">Abakaliki, Nigeria</h3>
          <p className="mt-2">{t('Actuellement au 187 Ogoja Road.', 'Currently at 187 Ogoja Road.')} <a className="whitespace-nowrap text-accent underline underline-offset-4" href="tel:+2348156498194">+234 815 649 8194</a></p></div>
        <div className="border-l-2 border-gold pl-5"><h3 className="text-2xl">Libreville, Gabon</h3>
          <p className="mt-2">{t('Cité Damas, sur la route du stade de basket-ball.', 'Cité Damas, on the basketball stadium road.')} <a className="whitespace-nowrap text-accent underline underline-offset-4" href="tel:+24165310171">+241 65 31 01 71</a></p></div>
      </div>
      <details className="mt-8 border-y border-line py-4">
        <summary className="cursor-pointer py-2 font-head text-xl text-strong">{t('Comment préparer ma première visite ?', 'How should I prepare for my first visit?')}</summary>
        <p className="mt-3 max-w-3xl">{t('Écrivez au centre par WhatsApp ou SMS en précisant votre ville, le service souhaité et vos disponibilités. Demandez quels documents apporter et faites confirmer votre créneau avant de partir.', 'Message the centre on WhatsApp or by text with your city, the service you need and your availability. Ask what to bring and confirm your appointment before travelling.')}</p>
        <p className="my-3 max-w-3xl">{t('Si votre appel est interrompu, complétez votre demande par écrit. Gardez vos documents médicaux pour la consultation.', 'If your call is cut short, follow up in writing. Keep your medical documents for your consultation.')}</p>
        <Link className="btn mt-2" href="/reservation">{t('Choisir une séance', 'Choose a session')}</Link>
      </details>
    </section>
    <section className="sec"><div className="wrap grid gap-12 lg:grid-cols-2"><Head kick="Contact" title={t('Envoyez-nous un message', 'Send us a message')} /><MessageForm kind="contact" /></div></section>
    <HowWeHelp /><Figures /></>;
}
