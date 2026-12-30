'use client';
import { useState } from 'react';
import { post } from '@/lib/client';
import { Alert, Field, Submit, useSubmit } from './forms';
import { PayPanel } from './PayPanel';
import { useSite } from './Providers';
export function TicketForm({ id }: { id: string }) {
  const { t } = useSite(), { busy, error, run } = useSubmit(), [r, setR] = useState<{ id: string; reference_code: string; amount: number } | null>(null);
  if (r && Number(r.amount)) return <PayPanel type="event_ticket" id={r.id} amount={Number(r.amount)} currency="XAF" focus />;
  if (r) return <Alert ok focus>{t('Inscription confirmée. Votre code billet :', 'Registration confirmed. Your ticket code:')} <strong className="text-accent">{r.reference_code}</strong>. {t('Conservez-le pour l’entrée.', 'Keep it for entry.')}</Alert>;
  return <form className="card space-y-5 p-7" onSubmit={(e) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)); run(async (lang) => setR(await post('/api/tickets', { ...f, event_id: id }, lang))); }}>
    <h2 className="text-[28px]">{t('Réserver ma place', 'Get my ticket')}</h2><Field label={t('Nom complet', 'Full name')} name="name" required autoComplete="name" /><Field label="Email" name="email" type="email" required autoComplete="email" />{error && <Alert>{error}</Alert>}<Submit busy={busy}>{t('Réserver', 'Register')}</Submit></form>;
}
