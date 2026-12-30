import { NextRequest, NextResponse } from 'next/server';
import { check, limit, code, email, fail, handler, text, personName, uuid } from '@/lib/api';
import { isCurrency } from '@/lib/money';
import { quantities } from '@/lib/order-validation.mjs';
import { admin, currentUser } from '@/lib/supabase/server';

/** Refus renvoyés par lfd_reserve_order (supabase/order-reservation.sql) ; « stock » porte en plus le titre de l'article. */
const REFUSED: Record<string, [number, string]> = {
  currency: [400, 'Devise invalide.'],
  items: [400, 'Panier ou quantités invalides. / Invalid cart or quantities.'],
  unavailable: [409, 'Un article du panier n’est plus disponible.'],
  amount: [409, 'Montant indisponible. / Amount unavailable.'],
  address: [400, 'Champ obligatoire : adresse de livraison.'],
  limit: [429, 'Vous avez déjà trois commandes en attente. Réessayez dans une heure.'],
};

export const POST = handler(async (req: NextRequest) => {
  await limit(req, 'commande');
  const b = await req.json(), db = admin(), currency = isCurrency(b?.currency) ? b.currency : fail(400, 'Devise invalide.');
  const qty = quantities(b.items) ?? fail(400, 'Panier ou quantités invalides. / Invalid cart or quantities.');
  // Prix, stock et adresse obligatoire sont contrôlés par la base, dans la transaction qui crée la commande.
  const r = check(await db.rpc('lfd_reserve_order', {
    p_number: code('CMD-LFD', 4), p_user: (await currentUser())?.id ?? null, p_name: personName(b.name), p_email: email(b.email), p_phone: text(b.phone, 'téléphone', 30),
    p_address: text(b.address, 'adresse de livraison', 500, false) || null, p_currency: currency,
    p_items: [...qty].map(([product_id, quantity]) => ({ product_id, quantity })),
    p_previous: b.previous_order_id ? uuid(b.previous_order_id) : null,
  }));
  if (r.error === 'stock') fail(409, `Stock insuffisant : ${r.title}.`);
  if (r.error) fail(...REFUSED[r.error]);
  return NextResponse.json({ id: r.id, reference_code: r.reference_code, amount: r.amount, currency: r.currency });
});
