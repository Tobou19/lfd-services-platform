import 'server-only';
import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { admin, dbReady } from './supabase/server';

export class ApiError extends Error { constructor(public status: number, message: string) { super(message); } }
export const fail = (status: number, message: string): never => { throw new ApiError(status, message); };

/** Enveloppe commune : base absente, erreurs attendues (message lisible) et inattendues (journalisées). */
export const handler = <A extends unknown[]>(fn: (...a: A) => Promise<Response>) => async (...a: A): Promise<Response> => {
  try {
    if (!dbReady()) fail(503, 'Service momentanément indisponible. / Service temporarily unavailable.');
    return await fn(...a);
  } catch (e) {
    if (e instanceof ApiError) return NextResponse.json({ error: e.message }, { status: e.status });
    if (e instanceof SyntaxError) return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 });
    console.error(e);
    return NextResponse.json({ error: 'Erreur interne du serveur. / Internal server error.' }, { status: 500 });
  }
};
/** Limite par visiteur et par formulaire. Large, car les opérateurs mobiles partagent une adresse entre de nombreux abonnés. */
export async function limit(req: Request, form: string, max = 30, seconds = 600) {
  const ip = req.headers.get('x-real-ip') ?? req.headers.get('x-forwarded-for')?.split(',')[0].trim();
  if (!ip) return;
  const key = crypto.createHmac('sha256', process.env.SUPABASE_SERVICE_ROLE_KEY!).update(`${form}|${ip}`).digest('hex');
  const { data, error } = await admin().rpc('hit_rate', { p_key: key, p_max: max, p_seconds: seconds });
  // Une panne du compteur ne doit pas fermer les formulaires.
  if (error) console.error('Limite de fréquence', error.message);
  else if (data === false) fail(429, 'Trop de demandes. Réessayez dans quelques minutes.');
}
export const text = (v: unknown, label: string, max = 200, required = true) => {
  const s = typeof v === 'string' ? v.trim() : '';
  if (required && !s) fail(400, `Champ obligatoire : ${label}.`);
  if (s.length > max) fail(400, `Champ trop long : ${label}.`);
  return s;
};
/** Nom repris dans nos emails : pas de lien, pour ne pas servir à envoyer de l'hameçonnage à un tiers. */
export const personName = (v: unknown) => {
  const s = text(v, 'nom', 80);
  if (/:\/\/|www\.|[\r\n]|[\p{L}\d-]\.\p{L}{2,}(\/|\s|$)/iu.test(s)) fail(400, 'Nom invalide.');
  return s;
};
export const email = (v: unknown) => {
  const s = text(v, 'email', 254).toLowerCase();
  if (!/^[^\s@<>"?&%]+@[^\s@<>"?&%]+\.[^\s@<>"?&%]+$/.test(s)) fail(400, 'Adresse email invalide.');
  return s;
};
export const uuid = (v: unknown) => {
  const s = String(v ?? '');
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(s)) fail(400, 'Identifiant invalide.');
  return s.toLowerCase();
};
export const code = (prefix: string, bytes = 5) => `${prefix}-${crypto.randomBytes(bytes).toString('hex').toUpperCase()}`;
export const check = <T,>(r: { data: T; error: { message: string } | null }) => { if (r.error) throw new Error(r.error.message); return r.data; };
