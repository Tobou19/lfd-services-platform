// Verrouillage RBAC de /admin et /espace-membre (« middleware.ts » du cahier, renommé proxy.ts depuis Next.js 16).
import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

/** Seuls nos scripts, marqués d'un jeton unique par page, peuvent s'exécuter. */
function policy(nonce: string) {
  const db = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '', dev = process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : '';
  return [`default-src 'self'`, `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev}`, `style-src 'self' 'unsafe-inline'`, `img-src 'self' data: blob: https:`,
    `media-src 'self' blob: ${db}`, `connect-src 'self' ${db} ${db.replace(/^http/, 'ws')}`, `font-src 'self'`, `object-src 'none'`, `base-uri 'none'`, `form-action 'self'`, `frame-ancestors 'none'`].join('; ');
}

export async function proxy(req: NextRequest) {
  const csp = policy(btoa(crypto.randomUUID()));
  req.headers.set('Content-Security-Policy', csp); // Next.js y lit le jeton pour ses propres scripts
  const res = await route(req);
  res.headers.set('Content-Security-Policy', csp);
  return res;
}

async function route(req: NextRequest) {
  let res = NextResponse.next({ request: req });
  const path = req.nextUrl.pathname;
  // Certaines passerelles ramènent le client en POST : on repasse en GET.
  if (path === '/paiement-confirme') return req.method === 'POST' ? NextResponse.redirect(req.nextUrl, 303) : res;
  if (!/^\/(admin|espace-membre)(\/|$)/.test(path)) return res;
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

// Toutes les pages, sauf l'API et les fichiers.
export const config = { matcher: ['/((?!api/|_next/|.*\\.[a-z0-9]+$).*)'] };
