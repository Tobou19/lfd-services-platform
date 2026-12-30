'use client';
import { Loader2 } from 'lucide-react';
import { useId, useState } from 'react';
import { post } from '@/lib/client';
import { useSite } from './Providers';

export function Field({ label, name, area, className = '', ...p }: { label: string; name: string; area?: boolean; className?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="lab">{label}{p.required && <span className="text-accent"> *</span>}</label>
      {area ? <textarea id={id} name={name} required={p.required} defaultValue={p.defaultValue} maxLength={p.maxLength ?? 5000} rows={6} className="field" /> : <input id={id} name={name} className="field" {...p} />}
    </div>
  );
}
/** Référence stable : place le focus une seule fois, quand un résultat remplace le formulaire. */
export const focusOnMount = (n: HTMLElement | null) => { n?.focus(); };
export const Alert = ({ children, ok, focus }: { children: React.ReactNode; ok?: boolean; focus?: boolean }) =>
  <p ref={focus ? focusOnMount : undefined} tabIndex={focus ? -1 : undefined} role={ok ? 'status' : 'alert'} className={`rounded-lg border-2 px-4 py-3 text-base text-strong ${ok ? 'border-accent bg-panel' : 'border-danger bg-ink'}`}>{children}</p>;
export const Submit = ({ busy, children, className = 'btn-gold' }: { busy: boolean; children: React.ReactNode; className?: string }) =>
  <button type="submit" disabled={busy} className={className}>{busy && <Loader2 size={18} className="animate-spin" aria-hidden />}{children}</button>;

/** Gère envoi, attente et erreur ; onDone reçoit la réponse. */
export function useSubmit() {
  const { lang } = useSite(), [busy, setBusy] = useState(false), [error, setError] = useState('');
  return { busy, error, setError, run: async (fn: (lang: string) => Promise<void>) => { setBusy(true); setError(''); try { await fn(lang); } catch (e) { setError((e as Error).message); } finally { setBusy(false); } } };
}

export function MessageForm({ kind }: { kind: 'contact' | 'service' | 'carriere' }) {
  const { t } = useSite(), { busy, error, run } = useSubmit(), [done, setDone] = useState(false);
  if (done) return <Alert ok focus>{t('Votre message est bien enregistré. Notre équipe vous répondra par email.', 'Your message has been received. Our team will reply by email.')}</Alert>;
  return (
    <form className="grid gap-5 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); const data = Object.fromEntries(new FormData(e.currentTarget)); run(async (lang) => { await post('/api/messages', { ...data, kind }, lang); setDone(true); }); }}>
      <Field label={t('Nom complet', 'Full name')} name="name" required maxLength={80} autoComplete="name" />
      <Field label="Email" name="email" type="email" required maxLength={254} autoComplete="email" />
      <Field label={t('Téléphone', 'Phone')} name="phone" type="tel" maxLength={30} autoComplete="tel" className={kind === 'carriere' ? '' : 'sm:col-span-2'} />
      {kind === 'carriere' ? <Field label={t('Poste souhaité', 'Desired position')} name="subject" required maxLength={200} /> : null}
      <Field className="sm:col-span-2" area label={kind === 'carriere' ? t('Votre parcours et vos motivations (ajoutez un lien vers votre CV)', 'Your background and motivation (add a link to your CV)') : t('Votre message (n’indiquez pas d’information médicale ici)', 'Your message (please leave out medical information)')} name="message" required />
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      {error && <div className="sm:col-span-2"><Alert>{error}</Alert></div>}
      <div className="sm:col-span-2"><Submit busy={busy}>{t('Envoyer', 'Send')}</Submit></div>
    </form>
  );
}
export function NewsletterForm() {
  const { t, lang } = useSite(), { busy, error, run } = useSubmit(), [done, setDone] = useState(false);
  if (done) return <Alert ok focus>{t('Inscription enregistrée. Merci !', 'You are subscribed. Thank you!')}</Alert>;
  return (
    <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); const email = new FormData(e.currentTarget).get('email'); run(async () => { await post('/api/messages', { kind: 'newsletter', email, lang }, lang); setDone(true); }); }}>
      <div className="flex flex-col gap-3 sm:flex-row"><input type="email" name="email" required aria-label={t('Votre adresse email', 'Your email address')} placeholder={t('Votre adresse email', 'Your email address')} autoComplete="email" className="field" /><Submit busy={busy}>{t('S’inscrire', 'Subscribe')}</Submit></div>
      <p className="text-[15px]">{t('En vous inscrivant, vous acceptez de recevoir La Lettre. Désinscription sur simple demande.', 'By subscribing you agree to receive the Letter. Unsubscribe at any time by asking us.')}</p>
      {error && <Alert>{error}</Alert>}
    </form>
  );
}
