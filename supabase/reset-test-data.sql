-- Purge des données de test avant ouverture au public. IRRÉVERSIBLE.
-- Conserve les comptes admin et staff, les tarifs, cours, événements, médias et produits réels.
BEGIN;
TRUNCATE TABLE public.payment_transactions, public.order_items, public.orders, public.invoices,
  public.consultations_bookings, public.event_tickets, public.enrollments,
  public.site_messages, public.newsletter_subscribers;
DELETE FROM public.products WHERE sku LIKE 'DEMO-%';
DELETE FROM public.live_seminars_events WHERE slug LIKE 'demo-%';
DELETE FROM public.academy_courses WHERE slug LIKE 'demo-%';
DELETE FROM auth.users u WHERE NOT EXISTS (
  SELECT 1 FROM public.profiles p WHERE p.id = u.id AND p.role IN ('admin','staff'));
COMMIT;
SELECT id, full_name, email, role, created_at FROM public.profiles;
