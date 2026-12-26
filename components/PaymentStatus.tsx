'use client';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { money } from '@/lib/money';
import { useSite } from './Providers';
type S = { status: string; amount: number; currency: string; source_type: string; downloads: { id: string; title: string }[] };
export function PaymentStatus({ refCode }: { refCode: string }) {
  const { t, lang, clearCart } = useSite(), [s, setS] = useState<S | null>(null), [missing, setMissing] = useState(!refCode), [tries, setTries] = useState(0);
  const load = useCallback(async () => {
    try { const r = await fetch(`/api/payments/status?ref=${encodeURIComponent(refCode)}`, { cache: 'no-store' }); if (r.status === 404) return setMissing(true); if (r.ok) setS(await r.json()); } catch { /* réseau : nouvel essai au prochain tour */ }
    setTries((n) => n + 1);
  }, [refCode]);
  const waiting = !missing && (!s || s.status === 'initiated'), slow = tries >= 40;
  useEffect(() => { if (!waiting || slow) return; const id = setTimeout(load, tries ? 3000 : 0); return () => clearTimeout(id); }, [waiting, slow, tries, load]);
  const ok = s?.status === 'succeeded', orderPaid = ok && s.source_type === 'order';
  useEffect(() => { if (orderPaid) clearCart(); /* une seule fois, au passage à payé */ }, [orderPaid]);
  return <div className="card space-y-6 p-8 text-center md:p-14" aria-live="polite">
    {waiting ? <Loader2 size={56} className={`mx-auto text-accent ${slow ? '' : 'animate-spin'}`} /> : ok ? <CheckCircle2 size={56} className="mx-auto text-accent" /> : <XCircle size={56} className="mx-auto text-danger" />}
    <h1 className="text-[36px]">{missing ? t('Transaction introuvable', 'Transaction not found') : waiting ? t('Vérification du paiement', 'Checking your payment') : ok ? t('Paiement confirmé', 'Payment confirmed') : s?.status === 'refunded' ? t('Paiement remboursé', 'Payment refunded') : t('Paiement non abouti', 'Payment unsuccessful')}</h1>
    <p>{missing ? t('Vérifiez le lien reçu ou contactez-nous.', 'Check your link or contact us.') : waiting ? (slow ? t('La confirmation prend plus de temps que prévu. Ne payez pas une seconde fois : gardez votre référence et revenez plus tard.', 'Confirmation is taking longer than expected. Do not pay again: keep your reference and check back later.') : t('Validez la demande sur votre téléphone si nécessaire. Cette page s’actualise toute seule.', 'Approve the request on your phone if needed. This page updates automatically.')) : ok ? <strong className="text-2xl text-strong">{money(s.amount, s.currency, lang)}</strong> : t('Aucun montant n’a été enregistré. Vous pouvez réessayer.', 'No payment was recorded. You can try again.')}</p>
    {refCode && !missing && <p className="break-all">{t('Référence', 'Reference')} : <span className="text-strong">{refCode}</span></p>}
    <div className="flex flex-wrap justify-center gap-4">
      {slow && waiting && <button className="btn-gold" onClick={load}>{t('Vérifier maintenant', 'Check now')}</button>}
      {ok && s.source_type === 'invoice' && <a className="btn-gold" href={`/api/receipts/${refCode}`}>{t('Télécharger le reçu PDF', 'Download PDF receipt')}</a>}
      {ok && s.downloads.map((d) => <a key={d.id} className="btn-gold" href={`/api/downloads?ref=${refCode}&product=${d.id}`}>{t('Télécharger', 'Download')} {d.title}</a>)}
      {ok && s.source_type === 'course' && <Link className="btn-gold" href="/espace-membre">{t('Accéder au cours', 'Go to the course')}</Link>}
      <Link className="btn" href="/">{t('Retour à l’accueil', 'Back to home')}</Link></div></div>;
}
