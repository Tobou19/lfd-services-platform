import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';

export const dbReady = () => Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

/** Client service_role : contourne la RLS, réservé aux routes serveur. */
export const admin = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });

/** Client agissant au nom du visiteur connecté (RLS active). */
export async function asUser() {
  const jar = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll(list) { try { list.forEach((c) => jar.set(c.name, c.value, c.options)); } catch { /* rendu serveur : proxy.ts rafraîchit */ } },
    },
  });
}
export async function currentUser() {
  return (await (await asUser()).auth.getUser()).data.user;
}
