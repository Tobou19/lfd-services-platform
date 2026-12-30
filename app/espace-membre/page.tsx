import Link from 'next/link';
import { redirect } from 'next/navigation';
import { LiveRoom, MediaList, SignOut } from '@/components/member';
import { Head, Unavailable } from '@/components/sections';
import { when } from '@/lib/events';
import { getT } from '@/lib/lang-server';
import { money } from '@/lib/money';
import { departments } from '@/lib/site';
import { asUser, currentUser } from '@/lib/supabase/server';
export const generateMetadata = async () => ({ title: (await getT()).t('Espace membre', 'Member area'), robots: { index: false } });
export default async function Page() {
  const { t, tr, lang } = await getT(), user = await currentUser(); if (!user) redirect('/connexion');
  const db = await asUser(), mail = user.email!;
  // Filtres explicites : le personnel verrait sinon les données de tous les clients.
  const [p, ev, tk, en, md, inv, bk] = await Promise.all([
    db.from('profiles').select('full_name, role').eq('id', user.id).single(),
    db.from('live_seminars_events').select('id, title, start_time, end_time').gte('end_time', new Date().toISOString()).order('start_time').limit(10),
    db.from('event_tickets').select('event_id, qr_ticket_code').eq('payment_status', 'paid').ilike('attendee_email', mail.replace(/[%_\\]/g, '\\$&')),
    db.from('enrollments').select('course_id, progress_percent, academy_courses(title, instructor_name)').eq('user_id', user.id),
    db.from('media_vault').select('id, title, media_type, course_id').order('sort_order').limit(200),
    db.from('invoices').select('id, invoice_number, total_amount, amount_paid, currency, status').ilike('client_email', mail.replace(/[%_\\]/g, '\\$&')).order('created_at', { ascending: false }).limit(20),
    db.from('consultations_bookings').select('id, department, scheduled_at, booking_status, meeting_link').or(`client_id.eq.${user.id},client_email.eq."${mail.toLowerCase().replace(/["\\]/g, '')}"`).order('scheduled_at', { ascending: false }).limit(20),
  ]);
  // Une panne ne doit pas se lire comme « Aucune facture ».
  const failed = [p, ev, tk, en, md, inv, bk].some((r) => r.error);
  const vip =['vip_member', 'staff', 'admin'].includes(p.data?.role ?? ''), staff = ['staff', 'admin'].includes(p.data?.role ?? '');
  const rooms = (ev.data ?? []).flatMap((e) => { const ticket = tk.data?.find((x) => x.event_id === e.id); return ticket || vip ? [{ ...e, code: ticket?.qr_ticket_code }] : []; });
  const bs = { pending: t('En attente', 'Pending'), confirmed: t('Confirmée', 'Confirmed'), completed: t('Terminée', 'Completed'), cancelled: t('Annulée', 'Cancelled') } as Record<string, string>;
  return <div className="wrap space-y-20 py-16">{failed && <p role="alert" className="card p-4 text-strong">{t('Certaines informations n’ont pas pu être chargées. Actualisez la page.', 'Some information could not be loaded. Please refresh the page.')}</p>}<div className="flex flex-wrap items-end justify-between gap-6"><div className="max-w-3xl"><span className="kick">{t('Espace membre', 'Member area')}</span><h1 className="h2">{`${t('Bonjour', 'Hello')}, ${p.data?.full_name ?? ''}`}</h1></div><div className="flex flex-wrap gap-3">{staff && <Link href="/admin" className="btn-gold">Administration</Link>}<SignOut /></div></div>
    <section><Head title={t('Salle de séminaire en direct', 'Live seminar room')} /><div className="mt-8">{rooms.length ? <ul className="space-y-6">{rooms.map((r) => <li key={r.id} className="card p-7"><h3 className="text-2xl">{r.title}</h3><p>{when(r.start_time, lang)}</p>{r.code && <p>{t('Billet', 'Ticket')} : <span className="text-strong">{r.code}</span></p>}<LiveRoom id={r.id} /></li>)}</ul> : <Unavailable>{t('Aucun billet actif.', 'No active ticket.')} <Link className="text-accent underline" href="/seminaires">{t('Voir les séminaires', 'See the seminars')}</Link></Unavailable>}</div></section>
    <section><Head title={t('Mes cours', 'My courses')} /><div className="mt-8">{en.data?.length ? <ul className="grid gap-6 md:grid-cols-2">{en.data.map((e) => { const c = e.academy_courses as unknown as { title: string; instructor_name: string } | null, m = (md.data ?? []).filter((x) => x.course_id === e.course_id); return <li key={e.course_id} className="card p-7"><h3 className="text-2xl">{c?.title}</h3><p>{c?.instructor_name}</p><MediaList items={m} empty={t('Les leçons seront ajoutées prochainement.', 'Lessons will be added soon.')} /></li>; })}</ul> : <Unavailable>{t('Aucun cours pour le moment.', 'No courses yet.')} <Link className="text-accent underline" href="/academie#cours">{t('Voir le catalogue', 'See the catalogue')}</Link></Unavailable>}</div></section>
    <section><Head title={t('Médiathèque', 'Media library')} /><MediaList items={(md.data ?? []).filter((m) => !m.course_id)} empty={t('Aucun média disponible pour votre profil.', 'No media available for your profile.')} /></section>
    <section className="grid gap-12 md:grid-cols-2"><div><Head title={t('Mes factures', 'My invoices')} /><ul className="mt-6 divide-y divide-line">{inv.data?.length ? inv.data.map((i) => <li key={i.id} className="flex justify-between gap-4 py-4"><span className="text-strong">{i.invoice_number}</span><span>{i.status === 'paid' ? t('Soldée', 'Paid') : <Link className="text-accent underline" href="/payer-facture">{money(i.total_amount - i.amount_paid, i.currency, lang)}</Link>}</span></li>) : <li>{t('Aucune facture.', 'No invoices.')}</li>}</ul></div>
      <div><Head title={t('Mes réservations', 'My bookings')} /><ul className="mt-6 divide-y divide-line">{bk.data?.length ? bk.data.map((b) => <li key={b.id} className="py-4"><span className="text-strong">{tr(departments[b.department as keyof typeof departments])}</span> · {bs[b.booking_status]}<br />{when(b.scheduled_at, lang)}{b.meeting_link?.startsWith('https://') && <> · <a className="text-accent underline" href={b.meeting_link}>{t('Rejoindre', 'Join')}</a></>}</li>) : <li>{t('Aucune réservation.', 'No bookings.')}</li>}</ul></div></section></div>;
}
