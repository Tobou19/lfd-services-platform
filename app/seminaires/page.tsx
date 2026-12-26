import Link from 'next/link';
import { Photo } from '@/components/Photo';
import { eventPhotos } from '@/lib/photos';
import { Head, HowWeHelp, PageTitle, Unavailable } from '@/components/sections';
import { listEvents, when, type Event } from '@/lib/events';
import { getT } from '@/lib/lang-server';
import { money } from '@/lib/money';
import { eventTypes } from '@/lib/site';
export const generateMetadata = async () => ({ title: (await getT()).t('Séminaires et événements', 'Seminars and events') });
export default async function Page({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { t, tr, lang } = await getT(), { type } = await searchParams;
  const all = (await listEvents()).filter((e) => !type || e.event_type === type), now = Date.now();
  const next = all.filter((e) => +new Date(e.end_time) >= now), past = all.filter((e) => +new Date(e.end_time) < now).reverse();
  const grid = (list: Event[]) => <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">{list.map((e, i) => <Link key={e.id} href={`/seminaires/${e.slug}`} className="card group flex flex-col hover:border-accent"><Photo k={eventPhotos[i % eventPhotos.length]} decorative sizes="(min-width: 1024px) 33vw, 100vw" className="aspect-video w-full !rounded-none" /><div className="flex flex-1 flex-col p-7"><span className="kick">{tr(eventTypes[e.event_type])}</span><h3 className="text-[26px] group-hover:text-accent">{e.title}</h3><p className="mt-3 text-strong">{when(e.start_time, lang)}</p><p className="flex-1">{e.location_or_platform}</p><p className="mt-4 font-head text-2xl font-semibold text-accent">{Number(e.ticket_price_xaf) ? money(e.ticket_price_xaf, 'XAF', lang) : t('Gratuit', 'Free')}</p></div></Link>)}</div>;
  const tabs = [['', t('Tous', 'All')], ...Object.entries(eventTypes).map(([k, v]) => [k, tr(v)])];
  return <><PageTitle title={t('Expériences live', 'Live experiences')} photo="casques" />
    <section className="sec"><div className="wrap"><nav aria-label={t('Type d’événement', 'Event type')} className="mb-14 flex flex-wrap gap-3">{tabs.map(([k, v]) => <Link key={k} href={k ? `/seminaires?type=${k}` : '/seminaires'} aria-current={(type ?? '') === k ? 'page' : undefined} className={(type ?? '') === k ? 'btn-gold !min-h-11 !px-5' : 'btn !min-h-11 !px-5'}>{v}</Link>)}</nav>
      <Head kick={t('Calendrier', 'Calendar')} title={t('Prochains rendez-vous', 'Upcoming events')} />{next.length ? grid(next) : <div className="mt-10"><Unavailable>{t('Les prochaines dates sont en préparation. Inscrivez-vous à La Lettre pour être prévenu.', 'New dates are being prepared. Subscribe to the newsletter to be notified.')}</Unavailable></div>}
      {past.length > 0 && <div className="mt-20"><Head kick="Archives" title={t('Événements passés', 'Past events')} />{grid(past)}</div>}</div></section><HowWeHelp /></>;
}
