-- Commande atomique avec retenue de stock. Exécuter après schema.sql , admin-controls.sql et protections.sql, une seule fois,
-- AVANT de publier le code qui appelle lfd_reserve_order.
BEGIN;

CREATE INDEX IF NOT EXISTS order_items_product_id_idx ON public.order_items (product_id);
CREATE INDEX orders_pending_created_idx ON public.orders (created_at) WHERE status = 'pending';

-- Commande et lignes dans la même transaction. Un article reste retenu 60 minutes par une commande non payée.
-- Ordre des verrous : email, commande reprise, puis produits par id (même sens que settle_payment : commande puis produits).
CREATE FUNCTION public.lfd_reserve_order(p_number TEXT, p_user UUID, p_name TEXT, p_email TEXT, p_phone TEXT, p_address TEXT, p_currency TEXT, p_items JSONB, p_previous UUID DEFAULT NULL)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_email TEXT := lower(btrim(p_email));
  v_address TEXT := nullif(btrim(p_address), '');
  v_ids UUID[]; v_qty JSONB; v_max INT; v_lines JSONB; v_total NUMERIC; v_bad BOOLEAN; v_title TEXT;
  ord public.orders;
BEGIN
  -- Chaque code de refus est traduit en message par app/api/orders/route.ts.
  IF p_currency IS NULL OR p_currency NOT IN ('XAF','USD','EUR') THEN RETURN jsonb_build_object('error','currency'); END IF;
  -- Tests séparés : jsonb_array_length échoue sur autre chose qu'un tableau.
  IF jsonb_typeof(p_items) IS DISTINCT FROM 'array' THEN RETURN jsonb_build_object('error','items'); END IF;
  IF jsonb_array_length(p_items) NOT BETWEEN 1 AND 50 THEN RETURN jsonb_build_object('error','items'); END IF;
  IF EXISTS (SELECT 1 FROM jsonb_array_elements(p_items) e WHERE NOT coalesce(
      CASE WHEN jsonb_typeof(e->'product_id') = 'string' AND jsonb_typeof(e->'quantity') = 'number' THEN
        (e->>'product_id') ~* '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
        AND (e->>'quantity')::numeric BETWEEN 1 AND 999 AND (e->>'quantity')::numeric % 1 = 0
      END, false)) THEN
    RETURN jsonb_build_object('error','items');
  END IF;
  SELECT array_agg(g.id ORDER BY g.id), jsonb_object_agg(g.id, g.q), max(g.q) INTO v_ids, v_qty, v_max
  FROM (SELECT (e->>'product_id')::uuid AS id, sum((e->>'quantity')::numeric)::int AS q FROM jsonb_array_elements(p_items) e GROUP BY 1) g;
  IF v_max > 999 THEN RETURN jsonb_build_object('error','items'); END IF;

  -- Les demandes d'un même email passent une par une : la limite ci-dessous reste fiable.
  PERFORM pg_advisory_xact_lock(hashtextextended('lfd_order:' || v_email, 0));

  -- Commande à reprendre : verrouillée avant les produits pour ne pas croiser settle_payment.
  IF p_previous IS NOT NULL THEN
    SELECT * INTO ord FROM public.orders WHERE id = p_previous AND status = 'pending' AND created_at > now() - interval '25 minutes'
      AND lower(customer_email) = v_email AND currency = p_currency FOR UPDATE;
  END IF;

  PERFORM 1 FROM public.products WHERE id = ANY(v_ids) ORDER BY id FOR UPDATE;
  -- Instructions distinctes du verrou : elles voient ce qui a été validé pendant l'attente (READ COMMITTED).
  IF (SELECT count(*) FROM public.products WHERE id = ANY(v_ids) AND is_active) <> cardinality(v_ids) THEN
    RETURN jsonb_build_object('error','unavailable');
  END IF;
  IF v_address IS NULL AND EXISTS (SELECT 1 FROM public.products WHERE id = ANY(v_ids) AND NOT is_digital) THEN
    RETURN jsonb_build_object('error','address');
  END IF;

  -- Prix lus dans la base ; l'euro suit productPrice (lib/money.ts).
  SELECT jsonb_agg(jsonb_build_object('product_id', p.id, 'quantity', (v_qty->>p.id::text)::int, 'unit_price',
      CASE p_currency WHEN 'XAF' THEN p.price_xaf WHEN 'USD' THEN p.price_usd ELSE round(ceil(p.price_xaf / 655.957 * 100) / 100, 2) END))
    INTO v_lines FROM public.products p WHERE p.id = ANY(v_ids);
  SELECT sum(l.unit_price * l.quantity), bool_or(l.unit_price <= 0 OR l.unit_price <> round(l.unit_price, CASE WHEN p_currency = 'XAF' THEN 0 ELSE 2 END))
    INTO v_total, v_bad FROM jsonb_to_recordset(v_lines) AS l(product_id uuid, quantity int, unit_price numeric);
  IF v_bad OR v_total >= 1e10 THEN RETURN jsonb_build_object('error','amount'); END IF;

  -- Reprise après un paiement abandonné : mêmes produits, quantités et prix, donc aucune nouvelle retenue.
  IF ord.id IS NOT NULL AND NOT EXISTS (
    (SELECT product_id, quantity, unit_price FROM public.order_items WHERE order_id = ord.id
     EXCEPT ALL SELECT l.product_id, l.quantity, l.unit_price FROM jsonb_to_recordset(v_lines) AS l(product_id uuid, quantity int, unit_price numeric))
    UNION ALL
    (SELECT l.product_id, l.quantity, l.unit_price FROM jsonb_to_recordset(v_lines) AS l(product_id uuid, quantity int, unit_price numeric)
     EXCEPT ALL SELECT product_id, quantity, unit_price FROM public.order_items WHERE order_id = ord.id)
  ) THEN
    UPDATE public.orders SET customer_name = p_name, customer_phone = p_phone, shipping_address = v_address WHERE id = ord.id;
    RETURN jsonb_build_object('id',ord.id,'reference_code',ord.order_number,'amount',ord.total_amount,'currency',ord.currency);
  END IF;

  IF (SELECT count(*) FROM public.orders WHERE status = 'pending' AND created_at > now() - interval '60 minutes'
      AND lower(customer_email) = v_email) >= 3 THEN RETURN jsonb_build_object('error','limit'); END IF;

  SELECT p.title INTO v_title FROM public.products p
  WHERE p.id = ANY(v_ids) AND NOT p.is_digital
    AND p.stock_quantity - coalesce((SELECT sum(i.quantity) FROM public.order_items i JOIN public.orders c ON c.id = i.order_id
          WHERE i.product_id = p.id AND c.status = 'pending' AND c.created_at > now() - interval '60 minutes'), 0) < (v_qty->>p.id::text)::int
  ORDER BY p.id LIMIT 1;
  IF FOUND THEN RETURN jsonb_build_object('error','stock','title',v_title); END IF;

  INSERT INTO public.orders (order_number, user_id, customer_name, customer_email, customer_phone, shipping_address, total_amount, currency)
  VALUES (p_number, p_user, p_name, p_email, p_phone, v_address, v_total, p_currency) RETURNING * INTO ord;
  INSERT INTO public.order_items (order_id, product_id, quantity, unit_price)
  SELECT ord.id, l.product_id, l.quantity, l.unit_price FROM jsonb_to_recordset(v_lines) AS l(product_id uuid, quantity int, unit_price numeric);
  RETURN jsonb_build_object('id',ord.id,'reference_code',ord.order_number,'amount',ord.total_amount,'currency',ord.currency);
END $$;

-- Deux différences avec schema.sql : un montant ou une devise NULL est refusé (IS DISTINCT FROM), et les produits
-- sont verrouillés dans l'ordre des id (évite un interblocage avec lfd_reserve_order).
CREATE OR REPLACE FUNCTION public.settle_payment(p_ref TEXT, p_amount NUMERIC, p_currency TEXT, p_payload JSONB)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE tx public.payment_transactions; n INT;
BEGIN
  SELECT * INTO tx FROM public.payment_transactions WHERE transaction_ref = p_ref FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('result','unknown'); END IF;
  IF tx.status IN ('succeeded','refunded') THEN RETURN jsonb_build_object('result','duplicate'); END IF;
  IF p_amount IS DISTINCT FROM tx.amount OR upper(p_currency) IS DISTINCT FROM tx.currency THEN
    UPDATE public.payment_transactions SET raw_webhook_payload = p_payload WHERE id = tx.id;
    RETURN jsonb_build_object('result','mismatch');
  END IF;

  UPDATE public.payment_transactions SET status = 'succeeded', raw_webhook_payload = p_payload WHERE id = tx.id;

  IF tx.source_type = 'invoice' THEN
    UPDATE public.invoices SET amount_paid = amount_paid + tx.amount,
      status = CASE WHEN amount_paid + tx.amount >= total_amount THEN 'paid' ELSE 'partial' END,
      pdf_url = NULL
    WHERE id = tx.source_id;
  ELSIF tx.source_type = 'order' THEN
    -- Un second paiement de la même commande ne redécompte pas le stock.
    UPDATE public.orders SET status = 'paid' WHERE id = tx.source_id AND status = 'pending';
    GET DIAGNOSTICS n = ROW_COUNT;
    IF n > 0 THEN
      PERFORM 1 FROM public.products WHERE id IN (SELECT product_id FROM public.order_items WHERE order_id = tx.source_id) ORDER BY id FOR UPDATE;
      UPDATE public.products p SET stock_quantity = greatest(0, p.stock_quantity - i.q)
      FROM (SELECT product_id, sum(quantity)::int q FROM public.order_items WHERE order_id = tx.source_id GROUP BY 1) i
      WHERE p.id = i.product_id AND NOT p.is_digital;
    END IF;
  ELSIF tx.source_type = 'booking' THEN
    UPDATE public.consultations_bookings SET payment_status = 'paid', booking_status = 'confirmed' WHERE id = tx.source_id;
  ELSIF tx.source_type = 'course' THEN
    IF tx.user_id IS NULL THEN RAISE EXCEPTION 'Inscription à un cours sans utilisateur'; END IF;
    INSERT INTO public.enrollments (user_id, course_id) VALUES (tx.user_id, tx.source_id) ON CONFLICT DO NOTHING;
    UPDATE public.profiles SET role = 'student' WHERE id = tx.user_id AND role = 'client';
  ELSIF tx.source_type = 'event_ticket' THEN
    UPDATE public.event_tickets SET payment_status = 'paid' WHERE id = tx.source_id;
  END IF;

  RETURN jsonb_build_object('result','settled','source_type',tx.source_type,'source_id',tx.source_id,'amount',tx.amount,'currency',tx.currency);
END $$;

-- CREATE OR REPLACE conserve les droits de settle_payment (service_role seulement).
REVOKE EXECUTE ON FUNCTION public.lfd_reserve_order FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lfd_reserve_order TO service_role;
COMMIT;
