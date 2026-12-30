'use client';
import { useState } from 'react';
import { post } from '@/lib/client';
import { money } from '@/lib/money';
import { Alert, Field, focusOnMount, Submit, useSubmit } from './forms';
import { PayPanel } from './PayPanel';
import { useSite } from './Providers';
type Inv = { id: string; invoice_number: string; client_name: string; description: string; items: { label: string; quantity: number; unit_price: number }[]; subtotal: number; tax_amount: number; total_amount: number; amount_paid: number; currency: string; status: string; due_date: string };
export function InvoicePortal() {
  const { t, lang } = useSite(), { busy, error, run } = useSubmit(), [r, setR] = useState<{ invoice: Inv; receipt_ref: string | null } | null>(null);
  const i = r?.invoice, m = (n: number) => money(n, i!.currency, lang), balance = i ? Math.round((i.total_amount - i.amount_paid) * 100) / 100 : 0;
  const late = i && balance > 0 && i.due_date < new Date().toISOString().slice(0, 10);
  const status = { unpaid: t('À régler', 'Unpaid'), partial: t('Acompte versé', 'Partially paid'), paid: t('Soldée', 'Paid'), overdue: t('En retard', 'Overdue'), cancelled: t('Annulée', 'Cancelled') } as Record<string, string>;
  return <div className="mt-10 space-y-8">
    <form className="grid items-end gap-5 sm:grid-cols-[1fr_1fr_auto]" onSubmit={(e) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)); run(async () => { setR(null); setR(await post('/api/invoices/lookup', f, lang)); }); }}>
      <Field label={t('Numéro de facture', 'Invoice number')} name="invoice_number" placeholder="FAC-LFD-…" required maxLength={40} /><Field label={t('Votre email', 'Your email')} name="email" type="email" required autoComplete="email" /><Submit busy={busy}>{t('Rechercher', 'Search')}</Submit></form>
    {error && <Alert>{error}</Alert>}
    {i && <><div className="card p-7"><div className="flex flex-wrap justify-between gap-3"><h2 ref={focusOnMount} tabIndex={-1} className="text-[28px]">{i.invoice_number}</h2><p className="border border-accent px-4 py-1 text-strong">{late ? status.overdue : status[i.status]}</p></div><p className="mt-2 text-strong">{i.client_name}</p><p>{i.description}</p><p>{t('Échéance', 'Due')} : {new Date(i.due_date).toLocaleDateString(lang === 'en' ? 'en-GB' : 'fr-FR', { timeZone: 'UTC' })}</p>
      <div className="mt-6 overflow-x-auto"><table className="w-full min-w-[460px] text-left text-strong"><thead className="text-mute"><tr>{[t('Prestation', 'Item'), t('Qté', 'Qty'), t('Prix unitaire', 'Unit price'), 'Total'].map((h, k) => <th key={h} className={`border-b border-line py-3 font-normal ${k ? 'text-right' : ''}`}>{h}</th>)}</tr></thead><tbody>{i.items.map((x, k) => <tr key={k} className="border-b border-line tabular-nums"><td className="py-3">{x.label}</td><td className="text-right">{x.quantity}</td><td className="text-right">{m(x.unit_price)}</td><td className="text-right">{m(x.quantity * x.unit_price)}</td></tr>)}</tbody></table></div>
      <dl className="ml-auto mt-5 max-w-sm space-y-1 tabular-nums">{([[t('Sous-total', 'Subtotal'), i.subtotal], ['Taxes', i.tax_amount], ['Total', i.total_amount], [t('Déjà réglé', 'Already paid'), i.amount_paid]] as [string, number][]).map(([k, v]) => <div key={k} className="flex justify-between"><dt>{k}</dt><dd className="text-strong">{m(v)}</dd></div>)}<div className="flex justify-between pt-2 font-head text-2xl font-semibold text-accent"><dt>{t('Solde', 'Balance')}</dt><dd>{m(balance)}</dd></div></dl></div>
      {r!.receipt_ref && <a className="btn" href={`/api/receipts/${r!.receipt_ref}`}>{t('Télécharger le reçu PDF', 'Download PDF receipt')}</a>}
      {balance > 0 && i.status !== 'cancelled' && <PayPanel type="invoice" id={i.id} amount={balance} currency={i.currency} partial />}</>}
  </div>;
}
