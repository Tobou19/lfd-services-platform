import { notFound } from 'next/navigation';
import { Photo } from '@/components/Photo';
import { TicketForm } from '@/components/TicketForm';
import { getEvent, when } from '@/lib/events';
import { getT } from '@/lib/lang-server';
import { money } from '@/lib/money';
import { eventTypes } from '@/lib/site';
type P = { params: Promise<{ slug: string }> };
export const generateMetadata = async ({ params }: P) => { const e = await getEvent((await params).slug); return { title: e?.title, description: e?.description }; };
export default async function Page({ params }: P) {
  const { t, tr, lang } = await getT(), e = await getEvent((await params).slug);
  if (!e) notFound();
  const over = +new Date(e.end_time) < Date.now();
  return <section className="sec"><div className="wrap grid gap-14 lg:grid-cols-[1.2fr_1fr]"><div><Photo k="casques" decorative priority className="mb-10 aspect-video w-full" /><span className="kick">{tr(eventTypes[e.event_type])}</span><h1 className="text-[42px]">{e.title}</h1><p className="mt-6 whitespace-pre-line text-lg">{e.description}</p></div>
    <div className="space-y-6"><dl className="card space-y-5 p-7">{[[t('Début', 'Starts'), `${when(e.start_time, lang)} (${t('heure de Yaoundé', 'Yaoundé time')})`], [t('Lieu', 'Location'), e.location_or_platform], [t('Tarif', 'Price'), Number(e.ticket_price_xaf) ? money(e.ticket_price_xaf, 'XAF', lang) : t('Gratuit', 'Free')]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd className="font-head text-xl font-semibold text-strong">{v}</dd></div>)}</dl>
      {over ? <p className="card p-7 text-strong">{t('Cet événement est terminé. Un replay, lorsqu’il est disponible, figure dans l’espace membre.', 'This event has ended. A replay, when available, appears in the member area.')}</p> : <TicketForm id={e.id} />}</div></div></section>;
}
