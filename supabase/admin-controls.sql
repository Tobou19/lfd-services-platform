-- Exécuter après schema.sql, une seule fois. Les indicateurs ne dépendent pas de cette migration.
BEGIN;
CREATE TABLE public.admin_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  actor uuid,
  resource text NOT NULL,
  record_id text NOT NULL,
  operation text NOT NULL,
  previous_role text,
  new_role text
);
ALTER TABLE public.admin_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.admin_events FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT ON public.admin_events TO authenticated;
CREATE POLICY admin_history ON public.admin_events FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE INDEX admin_events_time ON public.admin_events(created_at DESC);

-- Journal transactionnel minimal, sans contenu des messages ni coordonnées.
CREATE FUNCTION public.lfd_record_change() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF TG_TABLE_NAME = 'profiles' THEN
    IF OLD.role IS DISTINCT FROM NEW.role THEN
      INSERT INTO public.admin_events(actor, resource, record_id, operation, previous_role, new_role)
      VALUES(auth.uid(), TG_TABLE_NAME, NEW.id::text, TG_OP, OLD.role, NEW.role);
    END IF;
  ELSE
    INSERT INTO public.admin_events(actor, resource, record_id, operation)
    VALUES(auth.uid(), TG_TABLE_NAME, coalesce(to_jsonb(NEW)->>'id',to_jsonb(NEW)->>'department'), TG_OP);
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.lfd_record_change() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER log_roles AFTER UPDATE OF role ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.lfd_record_change();
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['invoices','products','booking_rates','media_vault','academy_courses',
    'live_seminars_events','consultations_bookings','orders','payment_transactions','site_messages']
  LOOP
    EXECUTE format('CREATE TRIGGER log_change AFTER INSERT OR UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.lfd_record_change()',t);
  END LOOP;
END $$;

-- Une modification concurrente ne doit pas écraser une décision plus récente.
CREATE FUNCTION public.lfd_change_role(target_id uuid, expected_role text, requested_role text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  PERFORM 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin' FOR UPDATE;
  IF NOT FOUND OR target_id = auth.uid() THEN
    RAISE EXCEPTION 'Opération refusée' USING ERRCODE = '42501';
  END IF;
  IF requested_role IS NULL OR requested_role NOT IN ('client','student','vip_member','staff','admin') THEN
    RAISE EXCEPTION 'Rôle inconnu';
  END IF;
  UPDATE public.profiles SET role = requested_role, updated_at = now()
    WHERE id = target_id AND role = expected_role AND role <> requested_role
      AND (requested_role NOT IN ('staff','admin')
        OR EXISTS (SELECT 1 FROM auth.users WHERE id = target_id AND email_confirmed_at IS NOT NULL));
  IF NOT FOUND THEN RAISE EXCEPTION 'Profil modifié, rôle inchangé ou adresse non confirmée'; END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.lfd_change_role(uuid,text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.lfd_change_role(uuid,text,text) TO authenticated;
COMMIT;
