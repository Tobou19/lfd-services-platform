import Image from 'next/image';
import Link from 'next/link';
import { Photo } from '@/components/Photo';
import { HeroSlider } from '@/components/HeroSlider';
import { Brands, ContactStrip, Figures, Head, HowWeHelp, Newsletter, nn, ServicesGrid } from '@/components/sections';
import { getT } from '@/lib/lang-server';
import { photos } from '@/lib/photos';
import { academy, mission, portals } from '@/lib/site';

const heroPhotos = [photos.herbes.file, photos.arbre.file, photos.thes.file];
// Ordre des sections identique au site d'origine.
export default async function Home({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { t, tr } = await getT(), { error } = await searchParams;
  return (
    <>
      {error === 'unauthorized_admin' && <p role="alert" className="bg-gold py-3 text-center text-black">{t('Cette page est réservée au personnel (LFD)-Services.', 'This page is restricted to (LFD)-Services staff.')}</p>}
      <HeroSlider photos={heroPhotos} />
      <section className="bg-panel py-12"><div className="wrap grid gap-10 md:grid-cols-2">
        {[['8', t('services, de la phytothérapie à la formation.', 'services, from herbal care to training.')], ['4', t('portails en ligne pour payer, réserver, acheter et apprendre.', 'online portals to pay, book, shop and learn.')]].map(([n, x]) => <p key={n} className="flex items-center gap-6"><span className="font-head text-[84px] font-semibold leading-none text-accent">{n}</span><span className="max-w-xs text-lg text-strong">{x}</span></p>)}</div></section>

      <section className="sec"><div className="wrap"><div className="flex flex-wrap items-end justify-between gap-8"><Head kick={t('Nos portails', 'Our portals')} title={t('Accédez directement au service dont vous avez besoin.', 'Go straight to the service you need.')} /><Link href="/services" className="btn">{t('Tous les services', 'All services')}</Link></div>
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{portals.map((p, i) => <Link key={p.href} href={p.href} className="card portal group p-8 transition-colors hover:border-accent"><span className="font-head text-[44px] font-semibold leading-none text-accent">{nn(i)}</span><h3 className="mt-6 text-2xl group-hover:text-accent">{tr(p.title)}</h3><p className="mt-3">{tr(p.text)}</p></Link>)}</div></div></section>

      <section className="pb-24"><div className="wrap grid items-center gap-12 lg:grid-cols-[505px_1fr] lg:gap-24"><Photo k="basilic" className="aspect-square w-full" />
        <div><Head kick={t('Se former', 'Learn')} title={tr(academy.title)}><p>{tr(academy.intro)}</p><p className="border-l-2 border-accent pl-6 font-head text-2xl leading-snug text-strong">{tr(academy.quote)}</p></Head>
          <div className="mt-9 flex flex-wrap gap-4"><Link href="/academie" className="btn-gold">{t('En savoir plus', 'Learn more')}</Link><Link href="/academie#cours" className="btn">{t('Voir les cours', 'See the courses')}</Link></div></div></div></section>

      <section className="sec bg-panel"><div className="wrap grid items-center gap-12 lg:grid-cols-2"><Head kick={tr(mission.kicker)} title={tr(mission.title)}><p>{tr(mission.text)}</p></Head><Photo k="sauge" className="aspect-[4/5] w-full lg:aspect-square" /></div>
        <div className="wrap mt-16 grid gap-10 border-t border-line pt-12 md:grid-cols-3">{mission.values.map((v) => <div key={v.word.fr}><h3 className="text-[40px] text-violet">{tr(v.word)}</h3><p className="mt-2 text-strong">{tr(v.text)}</p></div>)}</div></section>

      <HowWeHelp /><Brands />
      <section className="sec"><div className="wrap"><Head kick={t('Nos services', 'Our services')} title={t('Un bon point de départ', 'A good place to start')}><p>{t('Huit façons de prendre soin de vous.', 'Eight ways to take care of yourself.')}</p></Head><ServicesGrid /><div className="mt-14 text-center"><Link href="/contact" className="btn-gold">{t('Nous contacter', 'Contact us')}</Link></div></div></section>
      <Figures /><section className="sec wrap grid gap-10 lg:grid-cols-[2fr_3fr]">
        <div><Head kick={t('Questions fréquentes','FAQ')} title={t('Avant de commencer','Before you start')} />
          <Link href="/contact" className="btn mt-6">{t('Poser une question','Ask a question')}</Link><div className="pic relative mt-8 hidden aspect-[3/2] lg:block"><Image fill sizes="450px" className="object-cover" src="/images/poivrons.webp" alt={t("Poivrons sur pied","Peppers growing on the plant")}/></div></div>
        <div>{[
          [t('Puis-je réserver à distance ?', 'Can I book remotely?'), t('Oui. Sélectionnez une séance, puis la visioconférence et une date disponible.', 'Yes. Choose a session, select video and pick an available date.'), '/reservation', t('Réserver','Book')],
          [t('Comment payer sans compte ?', 'How do I pay without an account?'), t('Munissez-vous du numéro de facture et de l’adresse e-mail associée.', 'Have your invoice number and the associated email address ready.'), '/payer-facture', t('Retrouver ma facture','Find my invoice')],
          [t('Où retrouver mes cours ?', 'Where are my courses?'), t('Connectez-vous à votre espace membre avec l’adresse utilisée lors de votre inscription.', 'Sign into the member area using the email you registered with.'), '/espace-membre', t('Espace membre','Member area')]
        ].map(([q,a,url,label])=><details key={url} className="border-t border-line py-4"><summary className="cursor-pointer py-2 font-head text-xl text-strong">{q}</summary><p className="py-3">{a}</p><Link href={url} className="font-semibold text-accent underline">{label} ↗</Link></details>)}</div>
      </section>
      <Newsletter /><ContactStrip />
    </>
  );
}
