'use client';
import Link from 'next/link';
import { useState } from 'react';
import { CURRENCIES } from '@/lib/money';
import { browserDb } from '@/lib/supabase/browser';
import { Alert, Field, Submit, useSubmit } from './forms';
import { useSite } from './Providers';
export function AuthForm({ signup, redirect }: { signup?: boolean; redirect?: string }) {
  const { t, currency } = useSite(), { busy, error, run } = useSubmit(), [sent, setSent] = useState(false);
  const target = redirect && /^\/(?![/\\])/.test(redirect) ? redirect : ''; // chemin interne uniquement
  const submit = (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>; run(async () => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) throw new Error(t('La connexion est momentanément indisponible.', 'Sign-in is temporarily unavailable.'));
    const db = browserDb();
    if (signup) {
      const { data, error: e1 } = await db.auth.signUp({ email: f.email, password: f.password, options: { emailRedirectTo: `${location.origin}/connexion`, data: { full_name: f.full_name, phone: f.phone, company_name: f.company_name, preferred_currency: f.preferred_currency } } });
      if (e1) throw new Error(t('Création impossible. Vérifiez l’email et utilisez un mot de passe d’au moins 8 caractères.', 'Could not create the account. Check the email and use a password of at least 8 characters.'));
      if (!data.session) return setSent(true);
      return location.assign(target || '/espace-membre');
    }
    const { data, error: e2 } = await db.auth.signInWithPassword({ email: f.email, password: f.password });
    if (e2 || !data.user) throw new Error(t('Connexion refusée. Vérifiez l’email et le mot de passe, et confirmez votre compte par email.', 'Sign-in failed. Check your email and password, and confirm your account by email.'));
    const { data: p } = await db.from('profiles').select('role').eq('id', data.user.id).single();
    location.assign(target || (['admin', 'staff'].includes(p?.role) ? '/admin' : '/espace-membre'));
  }); };
  if (sent) return <Alert ok>{t('Compte créé. Ouvrez le lien envoyé par email pour l’activer.', 'Account created. Open the link we emailed you to activate it.')}</Alert>;
  const q = target ? `?redirect=${encodeURIComponent(target)}` : '';
  return <form className="space-y-5" onSubmit={submit}>
    {signup && <><Field label={t('Nom complet', 'Full name')} name="full_name" required maxLength={200} autoComplete="name" /><Field label={t('Téléphone', 'Phone')} name="phone" type="tel" maxLength={30} autoComplete="tel" /><Field label={t('Entreprise', 'Company')} name="company_name" maxLength={200} autoComplete="organization" /></>}
    <Field label="Email" name="email" type="email" required autoComplete="email" /><Field label={signup ? t('Mot de passe (8 caractères minimum)', 'Password (at least 8 characters)') : t('Mot de passe', 'Password')} name="password" type="password" required minLength={signup ? 8 : 1} autoComplete={signup ? 'new-password' : 'current-password'} />
    {signup && <label className="block"><span className="lab">{t('Devise préférée', 'Preferred currency')}</span><select name="preferred_currency" defaultValue={currency} className="field">{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select></label>}
    {error && <Alert>{error}</Alert>}<Submit busy={busy} className="btn-gold w-full">{signup ? t('Créer mon compte', 'Create my account') : t('Se connecter', 'Sign in')}</Submit>
    <p className="text-center">{signup ? t('Déjà inscrit ?', 'Already registered?') : t('Pas encore de compte ?', 'No account yet?')} <Link className="text-accent underline" href={(signup ? '/connexion' : '/inscription') + q}>{signup ? t('Se connecter', 'Sign in') : t('Créer un compte', 'Create an account')}</Link></p></form>;
}
