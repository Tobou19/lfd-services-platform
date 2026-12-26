// Verrouillage RBAC de /admin et /espace-membre (« middleware.ts » du cahier, renommé proxy.ts depuis Next.js 16).
import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function proxy(req: NextRequest) {
  let res = NextResponse.next({ request: req });
  const path = req.nextUrl.pathname;
  // Certaines passerelles ramènent le client en POST : on repasse en GET.
  if (path === '/paiement-confirme') return req.method === 'POST' ? NextResponse.redirect(req.nextUrl, 303) : res;
  const go = (to: string) => {
    const r = NextResponse.redirect(new URL(to, req.url));
    res.cookies.getAll().forEach((c) => r.cookies.set(c));
    return r;
  };
  const login = `/connexion?redirect=${encodeURIComponent(path)}`;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return go(login);

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll(list) {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  // getUser() valide le jeton auprès de Supabase ; getSession() se fierait au cookie.
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return go(login);
  if (path.startsWith('/admin')) {
    const { data } = await supabase.from('profiles').select('role').eq('id', user.id).single();
    if (!data || !['admin', 'staff'].includes(data.role)) return go('/?error=unauthorized_admin');
  }
  return res;
}

export const config = { matcher: ['/admin/:path*', '/espace-membre/:path*', '/paiement-confirme'] };
