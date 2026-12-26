import { localError } from './errors-en';
/** Appel JSON à une route interne ; lève un message lisible par le visiteur. */
export async function post<T = Record<string, unknown>>(url: string, body: unknown, lang = 'fr'): Promise<T> {
  let r: Response;
  try { r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); }
  catch { throw new Error(lang === 'en' ? 'Connection lost. Check your network and try again.' : 'Connexion interrompue. Vérifiez votre réseau et réessayez.'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(localError(j.error || (lang === 'en' ? 'Something went wrong. Please try again.' : 'Une erreur est survenue. Réessayez.'), lang));
  return j as T;
}
