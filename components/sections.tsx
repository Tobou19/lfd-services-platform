import Link from 'next/link';
import type { ReactNode } from 'react';
import { getT } from '@/lib/lang-server';
import { brands, figures, healthNotice, help, services, site, whatsappLink } from '@/lib/site';
import { servicePhotos, type PhotoKey } from '@/lib/photos';
import { Backdrop, Photo } from './Photo';
import { NewsletterForm } from './forms';

export const nn = (i: number) => String(i + 1).padStart(2, '0');

export function Head({ kick, title, children, center }: { kick?: string; title: string; children?: ReactNode; center?: boolean }) {
  return <div className={center ? 'mx-auto max-w-4xl text-center' : 'max-w-3xl'}>{kick && <span className="kick">{kick}</span>}<h2 className="h2">{title}</h2>{children && <div className="mt-5 space-y-4">{children}</div>}</div>;
}
/** Bandeau de titre avec fil d'Ariane des pages intérieures. */
export async function PageTitle({ title, photo = 'rosee' }: { title: string; photo?: PhotoKey }) {
  const { t } = await getT();
  return (
    <section className="deep relative overflow-hidden bg-forest"><Backdrop k={photo} />
      <div className="wrap relative flex min-h-[420px] flex-col justify-end pb-14 pt-24"><h1 className="text-[38px] md:text-[46px]">{title}</h1>
        <nav aria-label={t('Fil d’Ariane', 'Breadcrumb')} className="mt-3 text-strong"><Link href="/" className="hover:text-accent">{site.name}</Link><span className="px-2" aria-hidden>&gt;</span><span aria-current="page">{title}</span></nav></div></section>
  );
}
export async function HowWeHelp() {
  const { t, tr } = await getT();
  return (
    <section className="sec"><div className="wrap"><Head center kick={t('Comment nous vous aidons', 'How we help')} title={t('Trois façons de prendre soin de vous', 'Three ways to care for yourself')} />
      <div className="mt-12 grid gap-8 md:grid-cols-3">{help.map((h, i) => (
        <Link key={h.href} href={h.href} className="rise group block"><Photo k={(['meditation', 'infusions', 'huile'] as const)[i]} decorative sizes="(min-width: 768px) 33vw, 100vw" className="aspect-square w-full" />
          <div className="lift relative mx-3 -mt-14 rounded-2xl bg-ink px-3 py-6 text-center shadow-lg shadow-forest/10 transition-colors group-hover:bg-panel lg:mx-8"><h3 className="text-[28px] text-accent">{tr(h.title)}</h3><p className="mt-1 text-strong">{tr(h.text)}</p></div></Link>))}</div></div></section>
  );
}
export async function ServicesGrid() {
  const { tr } = await getT();
  return <div className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">{services.map((s, i) => (
    <article key={i} className="rise group"><Photo k={servicePhotos[i]} decorative sizes="(min-width: 1220px) 305px, (min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="mb-6 aspect-[4/3] w-full" /><p className="font-head text-[44px] font-semibold leading-none text-accent">{nn(i)}</p><h3 className="mt-4 text-2xl"><Link href={s.href} className="hover:text-accent">{tr(s.title)}</Link></h3><p className="mt-3">{tr(s.text)}</p>{s.href.includes("pole=alimentation_vivante") && <Link className="mt-2 inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4" href="/menu-vivant">{tr({fr:"Voir le menu vivant",en:"View the living food menu"})} ↗</Link>}</article>))}</div>;
}
export async function Figures() {
  const { t, tr } = await getT();
  const row = (hidden?: boolean) => <ul aria-hidden={hidden || undefined} className="flex shrink-0 gap-5 pr-5 max-md:grid max-md:grid-cols-2 max-md:w-full max-md:pr-0 motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:pr-0">{figures.map((f, i) => <li key={i} className="flex h-56 w-56 shrink-0 flex-col justify-between rounded-2xl max-md:p-4 max-md:h-auto max-md:w-full max-md:gap-4 bg-white/10 p-6 text-strong"><span className="font-head text-[64px] max-md:text-[42px] font-semibold leading-none text-accent">{f.n}</span><span className="font-head text-[19px] max-md:text-base leading-tight">{tr(f.label)}</span></li>)}</ul>;
  return (
    <section className="deep bg-violet py-20 md:py-24"><div className="mx-auto grid max-w-[1220px] items-center gap-10 px-5 lg:grid-cols-[320px_minmax(0,1fr)]">
      <div><span className="font-head text-[15px] text-accent">{t('La plateforme', 'The platform')}</span><h2 className="mt-2 text-[36px] md:text-[42px]">{t('(LFD)-Services en chiffres', '(LFD)-Services in numbers')}</h2>
        <p className="mt-4">{t('Un seul endroit pour réserver, apprendre, participer et payer.', 'One place to book, learn, attend and pay.')}</p><Link href="/la-mission" className="btn-gold mt-7">{t('Le centre', 'About us')}</Link></div>
      <div className="marquee-zone min-w-0"><label className="mb-3 inline-flex min-h-11 items-center gap-3 max-md:hidden motion-reduce:hidden"><input type="checkbox" className="size-5 accent-gold" />{t('Arrêter le défilement', 'Pause scrolling')}</label>
        <div className="overflow-hidden"><div className="marquee flex">{row()}{row(true)}</div></div></div></div></section>
  );
}
export async function Brands() {
  const { t } = await getT();
  return <section className="border-y border-line py-14"><div className="wrap"><h2 className="kick text-center">{t('Nos enseignes et moyens de paiement', 'Our brands and payment methods')}</h2><ul className="mt-6 flex flex-wrap items-center justify-center gap-x-14 gap-y-6">{brands.map((b) => <li key={b} className="font-head text-2xl font-semibold text-strong">{b}</li>)}</ul></div></section>;
}
export async function Newsletter() {
  const { t } = await getT();
  return <section className="deep bg-forest py-16 md:py-20"><div className="wrap grid items-center gap-8 lg:grid-cols-2"><Head kick={t('Chaque édition, une idée utile', 'One useful idea per issue')} title={t('Recevez La Lettre (LFD)', 'Get The (LFD) Letter')} /><NewsletterForm /></div></section>;
}
export async function ContactStrip() {
  const { t } = await getT();
  const items = [[t('Adresse', 'Address'), site.address, ''], ['Email', site.email, `mailto:${site.email}`], ['WhatsApp', site.whatsapp, whatsappLink()], ...site.phones.map((p) => [t('Téléphone', 'Phone'), p, `tel:${p.replace(/[^+\d]/g, '')}`])].filter((x) => x[1]);
  return <section className="wrap flex flex-wrap justify-between gap-8 py-14">{items.map(([k, v, h]) => <div key={k + v}><p className="kick !mb-1">{k}</p><p className="break-words font-head text-2xl font-semibold text-strong">{h ? <a href={h} className="hover:text-accent">{v}</a> : v}</p></div>)}</section>;
}
export async function Shortcuts() {
  const { t } = await getT();
  const s = [[t('Rencontrer notre équipe', 'Meet our team'), t('Réservation', 'Booking'), '/reservation'], [t('Trouver ce qui vous convient', 'Find what suits you'), t('Nos 8 services', 'Our 8 services'), '/services'], [t('Progresser avec l’académie', 'Progress with the academy'), t('Formation', 'Training'), '/academie']];
  return <section className="pb-10"><div className="wrap grid gap-6 md:grid-cols-3">{s.map(([a, b, h], i) => <Link key={h} href={h} className="card group p-8 transition-colors hover:border-accent"><span className="font-head text-[44px] font-semibold leading-none text-accent">{nn(i)}</span><span className="mt-6 block font-head text-xl font-semibold text-strong">{a}</span><span className="block font-head text-2xl text-strong group-hover:text-accent">{b}</span></Link>)}</div></section>;
}
export async function Unavailable({ children }: { children: ReactNode }) { return <p className="card p-8 text-center text-strong">{children}</p>; }

export async function Footer() {
  const { t, tr } = await getT();
  const col = (title: string, links: [string, string][]) => <div><h2 className="mb-5 text-2xl">{title}</h2><ul>{links.map(([n, h]) => <li key={h}><Link href={h} className="inline-flex min-h-11 items-center hover:text-accent">{n}</Link></li>)}</ul></div>;
  return (
    <footer className="deep bg-ink pt-14">
      <div className="wrap mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-8">
        <Link href="/" className="font-head text-3xl text-strong">{site.name}</Link>
        <Link href="/contact" className="inline-flex min-h-11 items-center hover:text-accent">{site.address}</Link>
      </div><div className="wrap grid gap-10 lg:grid-cols-[1fr_2fr_1fr]">
      {col(t('Liens rapides', 'Quick links'), [[t('Accueil', 'Home'), '/'], [t('Espace membre', 'Members'), '/espace-membre'], [t('Séminaires', 'Seminars'), '/seminaires'], [t('Académie', 'Academy'), '/academie'], [t('Payer une facture', 'Pay an invoice'), '/payer-facture'], [t('Carrières', 'Careers'), '/carrieres']])}
      <div className="rounded-2xl border border-line bg-panel p-6 lg:text-center"><h2 className="mb-5 text-2xl">{t('S’inscrire à La Lettre (LFD)', 'Sign up to The (LFD) Letter')}</h2><Link href="/la-lettre" className="btn-gold">{t('Découvrir et s’inscrire', 'Discover and subscribe')}</Link>
        {(site.socials.length > 0 || site.whatsapp) && <><h2 className="mb-4 mt-10 text-2xl">{t('Suivez-nous', 'Follow us')}</h2><ul className="flex flex-wrap gap-x-6 gap-y-2 lg:justify-center">{[...site.socials, ...(site.whatsapp ? [['WhatsApp', whatsappLink()]] : [])].map(([n, h]) => <li key={n}><a href={h} className="inline-flex min-h-11 items-center hover:text-accent">{n}</a></li>)}</ul></>}</div>
      {col('Menu', [[t('Réservation', 'Booking'), '/reservation'], [t('Notre travail', 'The Work'), '/notre-travail'], [t('Nos convictions', 'The Belief'), '/nos-convictions'], [t('Notre charte', 'The Charter'), '/notre-charte'], [t('La direction', 'Leadership'), '/la-direction'], [t('Contact', 'Contact'), '/contact']])}
    </div><p className="wrap mt-14 max-w-4xl text-center text-[15px]">{tr(healthNotice)}</p><p className="mt-8 border-t border-line py-6 text-center text-[15px]">© {new Date().getFullYear()} (LFD)-Services. {t('Tous droits réservés.', 'All rights reserved.')}<span className="mt-1 flex justify-center gap-6"><Link href="/mentions-legales" className="inline-flex min-h-11 items-center underline hover:text-accent">{t('Mentions légales', 'Legal notice')}</Link><Link href="/confidentialite" className="inline-flex min-h-11 items-center underline hover:text-accent">{t('Confidentialité', 'Privacy')}</Link></span></p></footer>
  );
}
