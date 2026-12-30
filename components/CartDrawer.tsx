'use client';
import { Minus, Plus, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { MAX_QUANTITY } from '@/lib/order-validation.mjs';
import { post } from '@/lib/client';
import { money, productPrice } from '@/lib/money';
import { Alert, Field, Submit, useSubmit } from './forms';
import { PayPanel } from './PayPanel';
import { useSite } from './Providers';

type Order = { id: string; reference_code: string; amount: number; currency: string };
/** Dernière commande de l'onglet : le serveur la reprend si le panier est identique, au lieu de retenir le stock deux fois. */
const LAST_ORDER = 'lfd-last-order';

export function CartDrawer() {
  const { t, lang, currency, cart, setQty, cartOpen, setCartOpen } = useSite(), ref = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState<'cart' | 'form'>('cart'), [order, setOrder] = useState<Order | null>(null), { busy, error, run } = useSubmit();
  useEffect(() => { const d = ref.current!; if (cartOpen && !d.open) d.showModal(); if (!cartOpen && d.open) d.close(); }, [cartOpen]);
  const close = () => { setCartOpen(false); setStep('cart'); setOrder(null); };
  const total = cart.reduce((s, l) => s + productPrice(l.product, currency) * l.quantity, 0), physical = cart.some((l) => !l.product.is_digital);
  const checkout = async (fields: Record<string, FormDataEntryValue>) => {
    let previous_order_id: string | undefined;
    try { previous_order_id = sessionStorage.getItem(LAST_ORDER) ?? undefined; } catch { /* stockage bloqué */ }
    const created = await post<Order>('/api/orders', { ...fields, currency, items: cart.map((l) => ({ product_id: l.product.id, quantity: l.quantity })), previous_order_id }, lang);
    try { sessionStorage.setItem(LAST_ORDER, created.id); } catch { /* stockage bloqué */ }
    setOrder(created);
  };
  return (
    <dialog ref={ref} onClose={close} onClick={(e) => { if (e.target === ref.current) close(); }} aria-label={t('Panier', 'Cart')} className="ml-auto mr-0 h-dvh max-h-none w-full max-w-md border-l border-line bg-ink text-mute backdrop:bg-black/70">
      <div className="flex min-h-full flex-col gap-6 p-6">
        <div className="flex items-center justify-between"><h2 className="text-3xl">{order ? t('Paiement', 'Payment') : t('Votre panier', 'Your cart')}</h2><button onClick={close} aria-label={t('Fermer', 'Close')} className="flex h-11 w-11 items-center justify-center text-strong hover:text-accent"><X /></button></div>
        {order ? <><p>{t('Commande', 'Order')} <strong className="text-strong">{order.reference_code}</strong></p><PayPanel type="order" id={order.id} amount={order.amount} currency={order.currency} focus /></>
          : !cart.length ? <p>{t('Votre panier est vide. Ajoutez un article depuis la boutique.', 'Your cart is empty. Add an item from the store.')}</p>
          : <>
            <ul className="divide-y divide-line">{cart.map(({ product: p, quantity: q }) => (
              <li key={p.id} className="flex items-center flex-wrap justify-between gap-2 py-4"><div className="min-w-0 flex-1 basis-36 wrap-anywhere"><p className="text-strong">{p.title}</p><p>{money(productPrice(p, currency) * q, currency, lang)}</p>
                <button type="button" disabled={busy} className="min-h-11 text-sm underline underline-offset-4" onClick={() => setQty(p, 0)}>{t('Supprimer', 'Remove')}</button></div>
                <div className="flex items-center text-strong"><button className="flex h-11 w-11 items-center justify-center hover:text-accent" disabled={busy} onClick={() => setQty(p, q - 1)} aria-label={`${t('Retirer un', 'Remove one')} ${p.title}`}><Minus size={16} /></button><span className="w-7 text-center tabular-nums">{q}</span><button className="flex h-11 w-11 items-center justify-center hover:text-accent" disabled={busy || q >= MAX_QUANTITY || (!p.is_digital && q >= p.stock_quantity)} onClick={() => setQty(p, q + 1)} aria-label={`${t('Ajouter un', 'Add one')} ${p.title}`}><Plus size={16} /></button></div></li>))}</ul>
            <p className="flex flex-wrap justify-between font-head text-2xl font-semibold text-strong"><span>Total</span><span className="text-accent">{money(total, currency, lang)}</span></p>
            {step === 'cart' ? <button className="btn-gold" onClick={() => setStep('form')}>{t('Valider la commande', 'Check out')}</button> : (
              <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)); run(() => checkout(f)); }}>
                <button type="button" disabled={busy} className="min-h-11 text-accent underline underline-offset-4" onClick={() => setStep('cart')}>{t('Retour au panier', 'Back to cart')}</button>
                <Field label={t('Nom complet', 'Full name')} name="name" required autoComplete="name" /><Field label="Email" name="email" type="email" required autoComplete="email" /><Field label={t('Téléphone', 'Phone')} name="phone" type="tel" required autoComplete="tel" />
                {physical && <Field label={t('Adresse de livraison', 'Delivery address')} name="address" required autoComplete="street-address" />}
                {error && <Alert>{error}</Alert>}<Submit busy={busy}>{t('Passer au paiement', 'Proceed to payment')}</Submit>
              </form>)}
          </>}
      </div>
    </dialog>
  );
}
