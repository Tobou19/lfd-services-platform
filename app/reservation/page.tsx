import { BookingFlow, type Rates } from '@/components/BookingFlow';
import { Figures, Head, HowWeHelp, PageTitle, Unavailable } from '@/components/sections';
import { getT } from '@/lib/lang-server';
import { admin, dbReady } from '@/lib/supabase/server';
export const generateMetadata = async () => ({ title: (await getT()).t('Réservation', 'Booking') });
export default async function Page({ searchParams }: { searchParams: Promise<{ pole?: string; canceled?: string }> }) {
  const { t } = await getT(), q = await searchParams;
  const { data } = dbReady() ? await admin().from('booking_rates').select('*') : { data: null };
  return <><PageTitle title={t('Réservation', 'Booking')} photo="tisane" />
    <section className="pt-20"><div className="wrap"><Head kick={t('Rendez-vous', 'Appointments')} title={t('Réservez un échange avec notre équipe', 'Book time with our team')}><p className="text-lg">{t('Trois étapes : la séance, la date et le format, puis vos coordonnées.', 'Three steps: session, date and format, then your details.')}</p></Head></div></section>
    <section className="py-14"><div className="wrap">{q.canceled && <p role="status" className="card mb-8 p-4 text-strong">{t('Paiement annulé : rien n’a été débité.', 'Payment cancelled: you have not been charged.')}</p>}{data?.length ? <BookingFlow rates={data as Rates} initial={q.pole} /> : <Unavailable>{t('La réservation en ligne est momentanément indisponible. Écrivez-nous depuis la page Contact.', 'Online booking is temporarily unavailable. Please write to us from the Contact page.')}</Unavailable>}</div></section><HowWeHelp /><Figures /></>;
}
