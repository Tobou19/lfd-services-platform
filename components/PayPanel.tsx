'use client';
import { useState } from 'react';
import { post } from '@/lib/client';
import { money } from '@/lib/money';
import { Alert, Field, focusOnMount, Submit, useSubmit } from './forms';
import { useSite } from './Providers';

/** Choix du moyen de paiement puis redirection vers la passerelle. `partial` autorise un acompte, `focus` annonce le panneau quand il remplace un formulaire. */
export function PayPanel({ type, id, amount, currency, partial, focus }: { type: string; id: string; amount: number; currency: string; partial?: boolean; focus?: boolean }) {
  const { t, lang } = useSite(), { busy, error, run } = useSubmit();
  const momo = currency === 'XAF', [provider, setProvider] = useState(momo ? 'mtn_momo' : 'stripe_card');
  const options = [...(momo ? [['mtn_momo', 'MTN MoMo'], ['orange_money', 'Orange Money']] : []), ['stripe_card', t('Carte bancaire', 'Bank card')]];
  return (
    <form className="card space-y-5 p-6" onSubmit={(e) => {
      e.preventDefault(); const f = new FormData(e.currentTarget);
      run(async () => { const r = await post<{ checkout_url: string }>('/api/payments/initiate', { source_type: type, source_id: id, provider, customer_phone: f.get('phone'), amount: partial ? f.get('amount') : undefined }, lang); location.assign(r.checkout_url); });
    }}>
      <p ref={focus ? focusOnMount : undefined} tabIndex={focus ? -1 : undefined} className="font-head text-2xl font-semibold text-strong">{t('À régler', 'Amount due')} : <span className="text-accent">{money(amount, currency, lang)}</span></p>
      <fieldset><legend className="lab">{t('Moyen de paiement', 'Payment method')}</legend>
        <div className="grid gap-3 sm:grid-cols-3">{options.map(([v, n]) => <label key={v} className={`flex min-h-12 cursor-pointer items-center gap-3 border px-4 text-strong ${provider === v ? 'border-accent' : 'border-edge'}`}><input type="radio" name="provider" value={v} checked={provider === v} onChange={() => setProvider(v)} className="accent-accent" />{n}</label>)}</div></fieldset>
      {provider !== 'stripe_card' && <Field label={t('Numéro Mobile Money', 'Mobile Money number')} name="phone" type="tel" required minLength={9} placeholder="+237…" autoComplete="tel" />}
      {partial && <Field label={t(`Montant à verser (${currency}), acompte possible`, `Amount to pay (${currency}), partial payment allowed`)} name="amount" type="number" min={currency === 'XAF' ? 5 : 1} max={amount} step={currency === 'XAF' ? 1 : 0.01} defaultValue={amount} required />}
      {error && <Alert>{error}</Alert>}
      <Submit busy={busy}>{t('Continuer vers le paiement', 'Continue to payment')}</Submit>
    </form>
  );
}
