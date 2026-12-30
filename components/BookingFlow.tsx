'use client';
import { useEffect, useRef, useState } from 'react';
import { post } from '@/lib/client';
import { money } from '@/lib/money';
import { departments, healthNotice } from '@/lib/site';
import { Alert, Field, Submit, useSubmit } from './forms';
import { PayPanel } from './PayPanel';
import { useSite } from './Providers';
export type Rates = { department: keyof typeof departments; amount_xaf: number; duration_minutes: number }[];
const HOURS = Array.from({ length: 9 }, (_, i) => `${String(9 + i).padStart(2, '0')}:00`);
export function BookingFlow({ rates, initial }: { rates: Rates; initial?: string }) {
  const { t, tr, lang } = useSite(), { busy, error, setError, run } = useSubmit();
  const [step, setStep] = useState(0), [dep, setDep] = useState(rates.some((r) => r.department === initial) ? initial! : ''), [date, setDate] = useState(''), [time, setTime] = useState(''), [mode, setMode] = useState('en_ligne');
  const [done, setDone] = useState<{ id: string; reference_code: string; amount: number; currency: string } | null>(null);
  const [busyHours, setBusyHours] = useState<string[]>([]), [info, setInfo] = useState<Record<string, string>>({}), head = useRef<HTMLOListElement>(null), moved = useRef(false);
  const go = (n: number) => { moved.current = true; setError(''); setStep(n); };
  useEffect(() => { if (moved.current) head.current?.querySelector<HTMLElement>('[aria-current]')?.focus(); }, [step]);
  useEffect(() => {
    setBusyHours([]); if (!dep || !date) return;
    const c = new AbortController();
    fetch(`/api/bookings?department=${dep}&date=${date}`, { signal: c.signal }).then((r) => (r.ok ? r.json() : { busy: [] })).then((j) => { setBusyHours(j.busy); setTime((x) => (j.busy.includes(x) ? '' : x)); }).catch(() => { /* le serveur revérifie à l'envoi */ });
    return () => c.abort();
  }, [dep, date, step]);
  const steps = [t('Séance', 'Session'), t('Date et format', 'Date and format'), t('Coordonnées', 'Your details')];
  const opt = (on: boolean) => `min-h-12 border px-5 py-3 text-left text-strong ${on ? 'border-accent bg-accent/10 ring-2 ring-inset ring-accent' : 'border-edge hover:border-accent'}`;
  // L'API refuse au-delà de 366 jours : la limite est annoncée dès le choix de la date.
  const min = new Date(Date.now() + 864e5).toISOString().slice(0, 10), max = new Date(Date.now() + 365 * 864e5).toISOString().slice(0, 10), sunday = date && new Date(`${date}T12:00:00Z`).getUTCDay() === 0;
  if (done) return <div className="mx-auto max-w-2xl space-y-6"><Alert ok focus>{t('Demande enregistrée. Référence :', 'Request received. Reference:')} <strong className="text-accent">{done.reference_code}</strong>. {Number(done.amount) ? t('Le créneau vous est réservé : lancez le paiement dans les 25 minutes pour le confirmer.', 'The slot is held for you: start payment within 25 minutes to confirm it.') : t('Notre équipe vous répond par email avec la confirmation et le tarif.', 'Our team will email you a confirmation and the price.')}</Alert>{Number(done.amount) > 0 && <PayPanel type="booking" id={done.id} amount={Number(done.amount)} currency={done.currency} />}</div>;
  return <div className="mx-auto max-w-4xl">
    <ol ref={head} className="mb-10 grid grid-cols-3 gap-3">{steps.map((s, i) => <li key={s} tabIndex={-1} aria-current={i === step ? 'step' : undefined} className={`border-t-2 pt-3 font-head text-sm font-semibold hyphens-auto wrap-anywhere sm:text-lg ${i <= step ? 'border-accent text-strong' : 'border-line'}`}>{i + 1}. {s}</li>)}</ol>
    {step === 0 && <div className="grid gap-4 sm:grid-cols-2" role="group" aria-label={steps[0]}>{rates.map((r) => <button key={r.department} aria-pressed={dep === r.department} onClick={() => { setDep(r.department); go(1); }} className={opt(dep === r.department)}><span className="block font-head text-2xl font-semibold">{tr(departments[r.department])}</span><span className="text-mute">{r.duration_minutes} min · {Number(r.amount_xaf) ? money(r.amount_xaf, 'XAF', lang) : t('Sur devis', 'On quotation')}</span></button>)}</div>}
    {step === 1 && <form className="space-y-8" onSubmit={(e) => { e.preventDefault(); if (sunday || !time) return setError(sunday ? t('Nous recevons du lundi au samedi.', 'We are open Monday to Saturday.') : t('Choisissez une heure.', 'Choose a time.')); go(2); }}>
      <Field label={t('Date (lundi à samedi)', 'Date (Monday to Saturday)')} name="date" type="date" min={min} max={max} value={date} onChange={(e) => setDate(e.target.value)} required />
      <fieldset><legend className="lab">{t('Heure de Yaoundé (UTC+1)', 'Yaoundé time (UTC+1)')}</legend><div className="flex flex-wrap gap-3">{HOURS.map((h) => <button type="button" key={h} aria-pressed={time === h} disabled={busyHours.includes(h)} onClick={() => setTime(h)} className={`${opt(time === h)} ${busyHours.includes(h) ? 'line-through' : ''}`}>{h}{busyHours.includes(h) && <span className="sr-only"> {t('déjà pris', 'already taken')}</span>}</button>)}</div></fieldset>
      <fieldset><legend className="lab">Format</legend><div className="grid gap-3 sm:grid-cols-2">{[['en_ligne', t('Visioconférence', 'Video call')], ['presentiel', t('Au centre', 'At the centre')]].map(([v, n]) => <button type="button" key={v} aria-pressed={mode === v} onClick={() => setMode(v)} className={opt(mode === v)}>{n}</button>)}</div></fieldset>
      {error && <Alert>{error}</Alert>}<div className="flex flex-wrap gap-4"><button type="button" className="btn" onClick={() => go(0)}>{t('Retour', 'Back')}</button><button className="btn-gold">{t('Continuer', 'Continue')}</button></div></form>}
    {step === 2 && <form className="grid gap-5 sm:grid-cols-2" onChange={(e) => setInfo(Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>)} onSubmit={(e) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)); run(async () => setDone(await post('/api/bookings', { ...f, department: dep, date, time, meeting_mode: mode }, lang))); }}>
      <p className="text-strong sm:col-span-2">{tr(departments[dep as keyof typeof departments])} · {new Date(`${date}T12:00:00Z`).toLocaleDateString(lang === 'en' ? 'en-GB' : 'fr-FR', { dateStyle: 'full', timeZone: 'UTC' })} · {time}</p>
      <Field label={t('Nom complet', 'Full name')} name="name" defaultValue={info.name} required autoComplete="name" /><Field label="Email" name="email" type="email" defaultValue={info.email} required autoComplete="email" /><Field label={t('Téléphone', 'Phone')} name="phone" type="tel" defaultValue={info.phone} required autoComplete="tel" className="sm:col-span-2" /><Field area label={t('Objet du rendez-vous (n’indiquez pas d’information médicale ici)', 'Purpose of the appointment (please leave out medical information)')} name="notes" defaultValue={info.notes} maxLength={2000} className="sm:col-span-2" />
      <p className="border-l-2 border-accent pl-4 sm:col-span-2">{tr(healthNotice)}</p>
      {error && <div className="sm:col-span-2"><Alert>{error}</Alert></div>}<div className="flex flex-wrap gap-4 sm:col-span-2"><button type="button" className="btn" onClick={() => go(1)}>{t('Retour', 'Back')}</button><Submit busy={busy}>{t('Réserver', 'Book')}</Submit></div></form>}
  </div>;
}
