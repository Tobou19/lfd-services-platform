-- (LFD)-SERVICES : schéma PostgreSQL / Supabase
-- 12 tables du cahier des charges + 3 tables exigées par les pages du site (tarifs, messages, newsletter).
-- À exécuter une fois dans l'éditeur SQL d'un projet Supabase vierge.

-- ───────────── 1. TABLES DU CAHIER DES CHARGES ─────────────
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  company_name TEXT,
  role TEXT NOT NULL DEFAULT 'client' CHECK (role IN ('client','student','vip_member','staff','admin')),
  preferred_currency TEXT NOT NULL DEFAULT 'XAF' CHECK (preferred_currency IN ('XAF','USD','EUR')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.consultations_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code TEXT UNIQUE NOT NULL,
  client_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  client_name TEXT NOT NULL,
  client_email TEXT NOT NULL,
  client_phone TEXT NOT NULL,
  department TEXT NOT NULL CHECK (department IN ('orientation','phytotherapie','alimentation_vivante','psychoenergetique')),
  meeting_mode TEXT NOT NULL CHECK (meeting_mode IN ('en_ligne','presentiel')),
  scheduled_at TIMESTAMPTZ NOT NULL,
  duration_minutes INT NOT NULL DEFAULT 60,
  amount NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (amount >= 0),
  currency TEXT NOT NULL DEFAULT 'XAF' CHECK (currency IN ('XAF','USD','EUR')),
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending','paid','refunded')),
  booking_status TEXT NOT NULL DEFAULT 'pending' CHECK (booking_status IN ('pending','confirmed','completed','cancelled')),
  meeting_link TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ON public.consultations_bookings (department, scheduled_at);
CREATE INDEX ON public.consultations_bookings (client_id);

CREATE TABLE public.invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number TEXT UNIQUE NOT NULL DEFAULT
    'FAC-LFD-' || to_char(now(),'YYYY') || '-' || upper(substr(md5(gen_random_uuid()::text),1,6)),
  client_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  client_name TEXT NOT NULL,
  client_email TEXT NOT NULL,
  client_phone TEXT,
  description TEXT NOT NULL,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  subtotal NUMERIC(12,2) NOT NULL CHECK (subtotal >= 0),
  tax_amount NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (tax_amount >= 0),
  total_amount NUMERIC(12,2) NOT NULL CHECK (total_amount > 0),
  amount_paid NUMERIC(12,2) NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'XAF' CHECK (currency IN ('XAF','USD','EUR')),
  status TEXT NOT NULL DEFAULT 'unpaid' CHECK (status IN ('unpaid','partial','paid','overdue','cancelled')),
  due_date DATE NOT NULL,
  pdf_url TEXT, -- chemin dans le bucket privé lfd-receipts
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ON public.invoices (lower(client_email));

CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sku TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  category TEXT NOT NULL CHECK (category IN ('plantes','alimentation','livre','guide_numerique')),
  price_xaf NUMERIC(12,2) NOT NULL CHECK (price_xaf > 0),
  price_usd NUMERIC(12,2) NOT NULL CHECK (price_usd > 0),
  stock_quantity INT NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  is_digital BOOLEAN NOT NULL DEFAULT FALSE,
  digital_file_url TEXT, -- chemin dans lfd-media-vault, jamais lisible par le public
  cover_image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT UNIQUE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  shipping_address TEXT,
  total_amount NUMERIC(12,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'XAF' CHECK (currency IN ('XAF','USD','EUR')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','processing','shipped','delivered','cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ON public.orders (user_id);

CREATE TABLE public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  quantity INT NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(12,2) NOT NULL
);
CREATE INDEX ON public.order_items (order_id);

CREATE TABLE public.academy_courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  summary TEXT,
  instructor_name TEXT NOT NULL,
  level TEXT CHECK (level IN ('niveau_1','niveau_2','niveau_3','niveau_4','niveau_5')),
  price_xaf NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (price_xaf >= 0),
  thumbnail_url TEXT,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.media_vault (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID REFERENCES public.academy_courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  media_type TEXT NOT NULL CHECK (media_type IN ('video','audio','document_pdf','replay_seminaire')),
  storage_path TEXT NOT NULL,
  duration_seconds INT,
  access_level TEXT NOT NULL DEFAULT 'student' CHECK (access_level IN ('free','student','vip_member')),
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES public.academy_courses(id) ON DELETE CASCADE,
  progress_percent INT NOT NULL DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
  completed_at TIMESTAMPTZ,
  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, course_id)
);

CREATE TABLE public.live_seminars_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('seminaire_en_ligne','conference_presentiel','sommet_hybride')),
  description TEXT,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  location_or_platform TEXT NOT NULL,
  stream_room_id TEXT, -- lien https de la salle (Zoom, LiveKit…), réservé aux billets payés
  replay_media_id UUID REFERENCES public.media_vault(id) ON DELETE SET NULL,
  ticket_price_xaf NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (ticket_price_xaf >= 0),
  max_capacity INT CHECK (max_capacity > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (end_time > start_time)
);

CREATE TABLE public.event_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.live_seminars_events(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  attendee_name TEXT NOT NULL,
  attendee_email TEXT NOT NULL,
  qr_ticket_code TEXT UNIQUE NOT NULL,
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending','paid')),
  checked_in BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ON public.event_tickets (event_id);

CREATE TABLE public.payment_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_ref TEXT UNIQUE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  source_type TEXT NOT NULL CHECK (source_type IN ('invoice','order','booking','course','event_ticket')),
  source_id UUID NOT NULL,
  provider TEXT NOT NULL CHECK (provider IN ('mtn_momo','orange_money','stripe_card','bank_transfer')),
  amount NUMERIC(12,2) NOT NULL CHECK (amount > 0),
  currency TEXT NOT NULL DEFAULT 'XAF' CHECK (currency IN ('XAF','USD','EUR')),
  status TEXT NOT NULL DEFAULT 'initiated' CHECK (status IN ('initiated','succeeded','failed','refunded')),
  raw_webhook_payload JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ON public.payment_transactions (source_type, source_id);

-- ───────────── 2. TABLES COMPLÉMENTAIRES DU SITE ─────────────
-- Tarif 0 = « sur devis » : la demande est enregistrée sans paiement en ligne.
CREATE TABLE public.booking_rates (
  department TEXT PRIMARY KEY CHECK (department IN ('orientation','phytotherapie','alimentation_vivante','psychoenergetique')),
  amount_xaf NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (amount_xaf >= 0),
  duration_minutes INT NOT NULL DEFAULT 60 CHECK (duration_minutes > 0)
);
INSERT INTO public.booking_rates (department) VALUES
  ('orientation'),('phytotherapie'),('alimentation_vivante'),('psychoenergetique');

CREATE TABLE public.site_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kind TEXT NOT NULL CHECK (kind IN ('contact','service','carriere')),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  company_name TEXT,
  subject TEXT,
  message TEXT NOT NULL,
  handled BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.newsletter_subscribers (
  email TEXT PRIMARY KEY,
  lang TEXT NOT NULL DEFAULT 'fr' CHECK (lang IN ('fr','en')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ───────────── 3. FONCTIONS ─────────────
CREATE FUNCTION public.is_staff() RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('staff','admin'));
$$;

CREATE FUNCTION public.handle_new_user_profile() RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, phone, company_name, role, preferred_currency)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'full_name',''), 'Client LFD'),
    NEW.email,
    NEW.raw_user_meta_data->>'phone',
    NEW.raw_user_meta_data->>'company_name',
    'client', -- le rôle ne vient jamais des métadonnées envoyées par le navigateur
    CASE WHEN NEW.raw_user_meta_data->>'preferred_currency' IN ('XAF','USD','EUR')
         THEN NEW.raw_user_meta_data->>'preferred_currency' ELSE 'XAF' END
  ) ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_profile();

-- Règlement atomique et idempotent. Une seule exécution produit result = 'settled'.
CREATE FUNCTION public.settle_payment(p_ref TEXT, p_amount NUMERIC, p_currency TEXT, p_payload JSONB)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE tx public.payment_transactions; n INT;
BEGIN
  SELECT * INTO tx FROM public.payment_transactions WHERE transaction_ref = p_ref FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('result','unknown'); END IF;
  IF tx.status IN ('succeeded','refunded') THEN RETURN jsonb_build_object('result','duplicate'); END IF;
  IF p_amount <> tx.amount OR upper(p_currency) <> tx.currency THEN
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

-- Création d'un billet avec contrôle de jauge sous verrou (pas de survente simultanée).
CREATE FUNCTION public.register_ticket(p_event UUID, p_user UUID, p_name TEXT, p_email TEXT, p_code TEXT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE ev public.live_seminars_events; taken INT; tid UUID;
BEGIN
  SELECT * INTO ev FROM public.live_seminars_events WHERE id = p_event FOR UPDATE;
  IF NOT FOUND OR ev.end_time < now() THEN RETURN jsonb_build_object('error','closed'); END IF;
  -- Événement gratuit : un seul billet par email (évite l'envoi répété d'emails et le blocage des places).
  IF ev.ticket_price_xaf = 0 AND EXISTS (SELECT 1 FROM public.event_tickets WHERE event_id = p_event AND lower(attendee_email) = lower(p_email)) THEN
    RETURN jsonb_build_object('error','already');
  END IF;
  IF ev.max_capacity IS NOT NULL THEN
    SELECT count(*) INTO taken FROM public.event_tickets
      WHERE event_id = p_event AND (payment_status = 'paid' OR created_at > now() - interval '60 minutes');
    IF taken >= ev.max_capacity THEN RETURN jsonb_build_object('error','full'); END IF;
  END IF;
  INSERT INTO public.event_tickets (event_id, user_id, attendee_name, attendee_email, qr_ticket_code, payment_status)
  VALUES (p_event, p_user, p_name, p_email, p_code, CASE WHEN ev.ticket_price_xaf = 0 THEN 'paid' ELSE 'pending' END)
  RETURNING id INTO tid;
  RETURN jsonb_build_object('id',tid,'amount',ev.ticket_price_xaf,'title',ev.title,'start_time',ev.start_time,'location',ev.location_or_platform);
END $$;

-- Réservation d'un créneau sous verrou : deux demandes simultanées ne peuvent pas obtenir la même heure.
-- Une demande « sur devis » bloque le créneau jusqu'à son annulation ; une demande payante, 60 minutes sans paiement.
CREATE FUNCTION public.busy_slots(p_department TEXT, p_from TIMESTAMPTZ, p_to TIMESTAMPTZ) RETURNS SETOF TIMESTAMPTZ
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT scheduled_at FROM public.consultations_bookings
  WHERE department = p_department AND scheduled_at >= p_from AND scheduled_at < p_to AND booking_status <> 'cancelled'
    AND (booking_status <> 'pending' OR amount = 0 OR created_at > now() - interval '60 minutes');
$$;
CREATE FUNCTION public.book_slot(p_ref TEXT, p_user UUID, p_name TEXT, p_email TEXT, p_phone TEXT, p_department TEXT, p_mode TEXT, p_at TIMESTAMPTZ, p_notes TEXT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE rate public.booking_rates; bid UUID;
BEGIN
  SELECT * INTO rate FROM public.booking_rates WHERE department = p_department FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('error','department'); END IF;
  IF EXISTS (SELECT 1 FROM public.busy_slots(p_department, p_at, p_at + interval '1 second')) THEN RETURN jsonb_build_object('error','taken'); END IF;
  -- Un même email ne peut pas remplir l'agenda.
  IF (SELECT count(*) FROM public.consultations_bookings WHERE lower(client_email) = lower(p_email) AND booking_status = 'pending'
      AND scheduled_at > now() AND (amount = 0 OR created_at > now() - interval '60 minutes')) >= 3 THEN RETURN jsonb_build_object('error','limit'); END IF;
  INSERT INTO public.consultations_bookings (reference_code, client_id, client_name, client_email, client_phone, department, meeting_mode, scheduled_at, duration_minutes, amount, notes)
  VALUES (p_ref, p_user, p_name, p_email, p_phone, p_department, p_mode, p_at, rate.duration_minutes, rate.amount_xaf, p_notes) RETURNING id INTO bid;
  RETURN jsonb_build_object('id',bid,'reference_code',p_ref,'amount',rate.amount_xaf,'currency','XAF');
END $$;

REVOKE EXECUTE ON FUNCTION public.settle_payment, public.register_ticket, public.book_slot, public.busy_slots, public.handle_new_user_profile FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.settle_payment, public.register_ticket, public.book_slot, public.busy_slots TO service_role;
GRANT EXECUTE ON FUNCTION public.is_staff TO anon, authenticated, service_role;

-- Droits explicites : les projets Supabase récents n'ouvrent plus les nouvelles tables à l'API.
-- La RLS ci-dessous décide ensuite, ligne par ligne.
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT INSERT, UPDATE ON public.consultations_bookings, public.invoices, public.products, public.academy_courses, public.media_vault,
  public.live_seminars_events, public.event_tickets, public.booking_rates, public.site_messages, public.orders TO authenticated;
GRANT SELECT ON public.booking_rates, public.academy_courses, public.media_vault, public.enrollments, public.profiles TO anon;

-- ───────────── 4. SÉCURITÉ (RLS sur toutes les tables) ─────────────
DO $$ DECLARE t TEXT; BEGIN
  FOREACH t IN ARRAY ARRAY['profiles','consultations_bookings','invoices','products','orders','order_items',
    'academy_courses','media_vault','enrollments','live_seminars_events','event_tickets','payment_transactions',
    'booking_rates','site_messages','newsletter_subscribers'] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY "Staff read" ON public.%I FOR SELECT TO authenticated USING ((SELECT public.is_staff()))', t);
  END LOOP;
  -- Écriture directe réservée au personnel, hors profils (rôles) et transactions (serveur uniquement).
  FOREACH t IN ARRAY ARRAY['consultations_bookings','invoices','products','academy_courses','media_vault',
    'live_seminars_events','event_tickets','booking_rates','site_messages','orders'] LOOP
    EXECUTE format('CREATE POLICY "Staff insert" ON public.%I FOR INSERT TO authenticated WITH CHECK ((SELECT public.is_staff()))', t);
    EXECUTE format('CREATE POLICY "Staff update" ON public.%I FOR UPDATE TO authenticated USING ((SELECT public.is_staff())) WITH CHECK ((SELECT public.is_staff()))', t);
  END LOOP;
END $$;

CREATE POLICY "Own profile" ON public.profiles FOR SELECT TO authenticated USING (id = (SELECT auth.uid()));
CREATE POLICY "Own bookings" ON public.consultations_bookings FOR SELECT TO authenticated
  USING (client_id = (SELECT auth.uid()) OR lower(client_email) = lower((SELECT auth.jwt()->>'email')));
CREATE POLICY "Own invoices" ON public.invoices FOR SELECT TO authenticated
  USING (client_id = (SELECT auth.uid()) OR lower(client_email) = lower((SELECT auth.jwt()->>'email')));
CREATE POLICY "Own orders" ON public.orders FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
CREATE POLICY "Own order items" ON public.order_items FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.user_id = (SELECT auth.uid())));
CREATE POLICY "Own enrollments" ON public.enrollments FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
CREATE POLICY "Own tickets" ON public.event_tickets FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR lower(attendee_email) = lower((SELECT auth.jwt()->>'email')));
CREATE POLICY "Own transactions" ON public.payment_transactions FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));

CREATE POLICY "Public catalogue" ON public.products FOR SELECT USING (is_active);
CREATE POLICY "Public courses" ON public.academy_courses FOR SELECT USING (is_published);
CREATE POLICY "Public events" ON public.live_seminars_events FOR SELECT USING (true);
CREATE POLICY "Public rates" ON public.booking_rates FOR SELECT USING (true);
-- « vip_member » reste réservé aux VIP, même quand le média est rattaché à un cours suivi.
CREATE POLICY "Protected media access" ON public.media_vault FOR SELECT USING (
  access_level = 'free'
  OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = (SELECT auth.uid()) AND p.role IN ('vip_member','staff','admin'))
  OR (access_level = 'student' AND (
    EXISTS (SELECT 1 FROM public.enrollments e WHERE e.user_id = (SELECT auth.uid()) AND e.course_id = media_vault.course_id)
    OR (course_id IS NULL AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = (SELECT auth.uid()) AND p.role = 'student'))))
);

-- Colonnes sensibles masquées même quand la ligne est publique (fichier numérique, lien de la salle live).
REVOKE SELECT ON public.products, public.live_seminars_events FROM anon, authenticated;
GRANT SELECT (id,sku,title,slug,description,category,price_xaf,price_usd,stock_quantity,is_digital,cover_image_url,is_active,created_at)
  ON public.products TO anon, authenticated;
GRANT SELECT (id,title,slug,event_type,description,start_time,end_time,location_or_platform,replay_media_id,ticket_price_xaf,max_capacity,created_at)
  ON public.live_seminars_events TO anon, authenticated;

-- ───────────── 5. STOCKAGE ─────────────
INSERT INTO storage.buckets (id, name, public) VALUES
  ('lfd-media-vault','lfd-media-vault',false), ('lfd-receipts','lfd-receipts',false)
ON CONFLICT (id) DO NOTHING;
CREATE POLICY "Staff upload media" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'lfd-media-vault' AND (SELECT public.is_staff()));
CREATE POLICY "Staff read media" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'lfd-media-vault' AND (SELECT public.is_staff()));

-- Premier administrateur, après création du compte sur /inscription :
--   UPDATE public.profiles SET role = 'admin' WHERE email = '…';
