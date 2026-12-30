import { NextRequest, NextResponse } from 'next/server';
import { check, code, email, fail, handler, limit, personName, text } from '@/lib/api';
import { isCurrency, productPrice } from '@/lib/money';
import { quantities, orderTotal } from '@/lib/order-validation.mjs';
import { admin, currentUser } from '@/lib/supabase/server';

export const POST = handler(async (req: NextRequest) => {
  await limit(req, 'commande');
  const b = await req.json(), db = admin(), currency = isCurrency(b?.currency) ? b.currency : fail(400, 'Devise invalide.');
  const qty = quantities(b.items) ?? fail(400, 'Panier ou quantités invalides. / Invalid cart or quantities.');
  const products = check(await db.from('products').select('*').in('id', [...qty.keys()]).eq('is_active', true))!;
  if (products.length !== qty.size) fail(409, 'Un article du panier n’est plus disponible.');
  const physical = products.some((p) => !p.is_digital);
  const total = orderTotal(products.map(p => ({
    price: productPrice(p, currency), quantity: qty.get(p.id)!,
  })), currency) ?? fail(409, 'Montant indisponible. / Amount unavailable.');
  // Stock et disponibilité sont contrôlés sous verrou, commande et lignes écrites ensemble.
  const order = check(await db.rpc('place_order', {
    p_order: { order_number: code('CMD-LFD', 4), user_id: (await currentUser())?.id ?? null, customer_name: personName(b.name), customer_email: email(b.email), customer_phone: text(b.phone, 'téléphone', 30), shipping_address: text(b.address, 'adresse de livraison', 500, physical) || null, currency },
    p_lines: products.map((p) => ({ product_id: p.id, quantity: qty.get(p.id), unit_price: productPrice(p, currency) })),
  }));
  if (order.error === 'stock') fail(409, `Stock insuffisant : ${order.title}.`);
  if (order.error) fail(409, 'Un article du panier n’est plus disponible.');
  if (Number(order.amount) !== total) throw new Error(`Total incohérent ${order.reference_code}`);
  return NextResponse.json(order);
});
