-- Exécuter après schema.sql puis admin-controls.sql, une seule fois.
BEGIN;

-- 1. Commande et lignes dans une seule transaction, stock contrôlé sous verrou.
-- Une commande en attente retient son stock une heure, le temps du paiement.
CREATE FUNCTION public.place_order(p_order jsonb, p_lines jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE o public.orders; l record; held int;
BEGIN
  IF jsonb_array_length(p_lines) = 0 THEN RETURN jsonb_build_object('error','gone'); END IF;
  -- Verrou dans un ordre stable : deux paniers croisés ne se bloquent pas mutuellement.
  PERFORM 1 FROM public.products WHERE id IN (SELECT (x->>'product_id')::uuid FROM jsonb_array_elements(p_lines) x) ORDER BY id FOR UPDATE;
  FOR l IN SELECT x.product_id, x.quantity, p.id, p.title, p.is_active, p.is_digital, p.stock_quantity
    FROM jsonb_to_recordset(p_lines) AS x(product_id uuid, quantity int) LEFT JOIN public.products p ON p.id = x.product_id
  LOOP
    IF l.id IS NULL OR NOT l.is_active THEN RETURN jsonb_build_object('error','gone'); END IF;
    IF NOT l.is_digital THEN
      SELECT coalesce(sum(i.quantity),0) INTO held FROM public.order_items i JOIN public.orders w ON w.id = i.order_id
        WHERE i.product_id = l.id AND w.status = 'pending' AND w.created_at > now() - interval '60 minutes'
          AND lower(w.customer_email) <> lower(p_order->>'customer_email'); -- un panier repris ne se bloque pas lui-même
      IF l.stock_quantity - held < l.quantity THEN RETURN jsonb_build_object('error','stock','title',l.title); END IF;
    END IF;
  END LOOP;
  INSERT INTO public.orders (order_number, user_id, customer_name, customer_email, customer_phone, shipping_address, total_amount, currency)
  SELECT p_order->>'order_number', (p_order->>'user_id')::uuid, p_order->>'customer_name', p_order->>'customer_email', p_order->>'customer_phone',
    p_order->>'shipping_address', sum(x.quantity * x.unit_price), p_order->>'currency'
  FROM jsonb_to_recordset(p_lines) AS x(quantity int, unit_price numeric) RETURNING * INTO o;
  INSERT INTO public.order_items (order_id, product_id, quantity, unit_price)
  SELECT o.id, x.product_id, x.quantity, x.unit_price FROM jsonb_to_recordset(p_lines) AS x(product_id uuid, quantity int, unit_price numeric);
  RETURN jsonb_build_object('id',o.id,'reference_code',o.order_number,'amount',o.total_amount,'currency',o.currency);
END $$;
CREATE INDEX ON public.order_items (product_id);

-- Un seul paiement ouvert à la fois pour un même achat : deux onglets reçoivent la même page de paiement.
ALTER TABLE public.payment_transactions ADD COLUMN checkout_url text;
CREATE FUNCTION public.open_payment(p_tx jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE n public.payment_transactions := jsonb_populate_record(NULL::public.payment_transactions, p_tx); old public.payment_transactions;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended(n.source_type || n.source_id::text || coalesce(n.user_id::text, ''), 0));
  SELECT * INTO old FROM public.payment_transactions t
    WHERE t.source_type = n.source_type AND t.source_id = n.source_id AND t.user_id IS NOT DISTINCT FROM n.user_id
      AND t.provider = n.provider AND t.amount = n.amount AND t.currency = n.currency
      AND t.status = 'initiated' AND t.created_at > now() - interval '25 minutes'
      AND (t.checkout_url IS NOT NULL OR t.created_at > now() - interval '30 seconds')
    ORDER BY t.created_at DESC LIMIT 1;
  IF FOUND THEN RETURN jsonb_build_object('transaction_ref', old.transaction_ref, 'checkout_url', old.checkout_url); END IF;
  INSERT INTO public.payment_transactions (transaction_ref, user_id, source_type, source_id, provider, amount, currency)
  VALUES (n.transaction_ref, n.user_id, n.source_type, n.source_id, n.provider, n.amount, n.currency);
  RETURN '{}'::jsonb;
END $$;

-- 2. Limite de fréquence. La clé est une empreinte : aucune adresse IP n'est conservée.
CREATE TABLE public.rate_hits (key text NOT NULL, slot timestamptz NOT NULL, hits int NOT NULL DEFAULT 1, PRIMARY KEY (key, slot));
ALTER TABLE public.rate_hits ENABLE ROW LEVEL SECURITY;
CREATE INDEX ON public.rate_hits (slot);
CREATE FUNCTION public.hit_rate(p_key text, p_max int, p_seconds int) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE n int;
BEGIN
  INSERT INTO public.rate_hits AS r (key, slot) VALUES (p_key, to_timestamp(floor(extract(epoch FROM now()) / p_seconds) * p_seconds))
    ON CONFLICT (key, slot) DO UPDATE SET hits = r.hits + 1 RETURNING hits INTO n;
  IF n = 1 THEN DELETE FROM public.rate_hits WHERE slot < now() - interval '1 day'; END IF;
  RETURN n <= p_max;
END $$;

-- 3. Journal en ajout seul, chaque ligne scellée par l'empreinte de la précédente ; suppressions tracées.
ALTER TABLE public.admin_events ADD COLUMN seal text;
CREATE FUNCTION public.lfd_event_digest(e public.admin_events, p_prev text) RETURNS text
LANGUAGE sql STABLE SET search_path = '' AS $$
  SELECT encode(sha256(convert_to(jsonb_build_array(p_prev, extract(epoch FROM e.created_at), e.actor, e.resource, e.record_id, e.operation, e.previous_role, e.new_role)::text, 'UTF8')), 'hex')
$$;
DO $$ DECLARE e public.admin_events; prev text := ''; BEGIN
  FOR e IN SELECT * FROM public.admin_events ORDER BY id LOOP
    prev := public.lfd_event_digest(e, prev);
    UPDATE public.admin_events SET seal = prev WHERE id = e.id;
  END LOOP;
END $$;
ALTER TABLE public.admin_events ALTER COLUMN seal SET NOT NULL;
CREATE FUNCTION public.lfd_seal_event() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM pg_advisory_xact_lock(54054);
  -- Numéro repris sous verrou : l'ordre des numéros est celui des scellés.
  NEW.id := nextval(pg_get_serial_sequence('public.admin_events','id'));
  NEW.seal := public.lfd_event_digest(NEW, coalesce((SELECT seal FROM public.admin_events ORDER BY id DESC LIMIT 1), ''));
  RETURN NEW;
END $$;
CREATE TRIGGER seal_event BEFORE INSERT ON public.admin_events FOR EACH ROW EXECUTE FUNCTION public.lfd_seal_event();
CREATE FUNCTION public.lfd_refuse_change() RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN RAISE EXCEPTION 'Journal en ajout seul' USING ERRCODE = '42501'; END $$;
CREATE TRIGGER append_only BEFORE UPDATE OR DELETE OR TRUNCATE ON public.admin_events FOR EACH STATEMENT EXECUTE FUNCTION public.lfd_refuse_change();

-- Première ligne dont le scellé ne correspond plus ; NULL si le journal est intact.
CREATE FUNCTION public.lfd_check_events() RETURNS bigint LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE e public.admin_events; prev text := '';
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin') THEN RAISE EXCEPTION 'Opération refusée' USING ERRCODE = '42501'; END IF;
  FOR e IN SELECT * FROM public.admin_events ORDER BY id LOOP
    prev := public.lfd_event_digest(e, prev);
    IF prev <> e.seal THEN RETURN e.id; END IF;
  END LOOP;
  RETURN NULL;
END $$;

CREATE FUNCTION public.lfd_record_delete() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  INSERT INTO public.admin_events(actor, resource, record_id, operation, previous_role)
  VALUES (auth.uid(), TG_TABLE_NAME, coalesce(to_jsonb(OLD)->>'id', to_jsonb(OLD)->>'department'), TG_OP, to_jsonb(OLD)->>'role');
  RETURN NULL;
END $$;
DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY['profiles','invoices','products','booking_rates','media_vault','academy_courses',
    'live_seminars_events','consultations_bookings','orders','payment_transactions','site_messages'] LOOP
    EXECUTE format('CREATE TRIGGER log_delete AFTER DELETE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.lfd_record_delete()', t);
  END LOOP;
END $$;

CREATE TRIGGER log_change AFTER INSERT OR UPDATE ON public.event_tickets FOR EACH ROW EXECUTE FUNCTION public.lfd_record_change();
CREATE TRIGGER log_delete AFTER DELETE ON public.event_tickets FOR EACH ROW EXECUTE FUNCTION public.lfd_record_delete();

REVOKE ALL ON public.rate_hits FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.place_order, public.open_payment, public.hit_rate, public.lfd_event_digest, public.lfd_seal_event, public.lfd_refuse_change, public.lfd_record_delete, public.lfd_check_events FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.place_order, public.open_payment, public.hit_rate TO service_role;
GRANT EXECUTE ON FUNCTION public.lfd_check_events TO authenticated;
COMMIT;
