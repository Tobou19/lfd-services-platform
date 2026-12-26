import { NextRequest, NextResponse } from 'next/server';
import { check, code, email, fail, handler, text, uuid, personName } from '@/lib/api';
import { isCurrency, productPrice } from '@/lib/money';
import { admin, currentUser } from '@/lib/supabase/server';

export const POST = handler(async (req: NextRequest) => {
  const b = await req.json(), db = admin(), currency = isCurrency(b.currency) ? b.currency : fail(400, 'Devise invalide.');
  const qty = new Map<string, number>();
  for (const i of Array.isArray(b.items) ? b.items.slice(0, 50) : []) {
    const n = Number(i.quantity);
    if (!Number.isInteger(n) || n < 1 || n > 999) fail(400, 'Quantité invalide.');
    const id = uuid(i.product_id);
    qty.set(id, (qty.get(id) ?? 0) + n);
  }
  if (!qty.size) fail(400, 'Votre panier est vide.');
  const products = check(await db.from('products').select('*').in('id', [...qty.keys()]).eq('is_active', true))!;
  if (products.length !== qty.size) fail(409, 'Un article du panier n’est plus disponible.');
  for (const p of products) if (!p.is_digital && p.stock_quantity < qty.get(p.id)!) fail(409, `Stock insuffisant : ${p.title}.`);
  const physical = products.some((p) => !p.is_digital);
  const total = products.reduce((s, p) => s + productPrice(p, currency) * qty.get(p.id)!, 0);
  const order = check(await db.from('orders').insert({
    order_number: code('CMD-LFD', 4), user_id: (await currentUser())?.id ?? null, customer_name: personName(b.name), customer_email: email(b.email), customer_phone: text(b.phone, 'téléphone', 30),
    shipping_address: text(b.address, 'adresse de livraison', 500, physical) || null, total_amount: Math.round(total * 100) / 100, currency,
  }).select('id, order_number, total_amount, currency').single())!;
  const items = await db.from('order_items').insert(products.map((p) => ({ order_id: order.id, product_id: p.id, quantity: qty.get(p.id), unit_price: productPrice(p, currency) })));
  if (items.error) { await db.from('orders').delete().eq('id', order.id); throw new Error(items.error.message); }
  return NextResponse.json({ id: order.id, reference_code: order.order_number, amount: order.total_amount, currency: order.currency });
});
