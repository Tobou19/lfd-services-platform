'use client';
import { useState } from 'react';
import { localError } from '@/lib/errors-en';
import { browserDb } from '@/lib/supabase/browser';
import { Alert } from './forms';
import { useSite } from './Providers';
export const SignOut = () => { const { t } = useSite(); return <button className="btn" onClick={async () => { await browserDb().auth.signOut(); location.assign('/'); }}>{t('Se déconnecter', 'Sign out')}</button>; };
const getUrl = async (u: string, lang: string) => {
  const r = await fetch(u).catch(() => null), j = await r?.json().catch(() => null);
  if (!r?.ok || !j?.url) throw new Error(j?.error ? localError(j.error, lang) : lang === 'en' ? 'Connection lost. Check your network and try again.' : 'Connexion interrompue. Vérifiez votre réseau et réessayez.');
  return j.url as string;
};
export function LiveRoom({ id }: { id: string }) {
  const { t, lang } = useSite(), [err, setErr] = useState('');
  return <div className="mt-5 space-y-3"><button className="btn-gold" onClick={async () => { setErr(''); try { location.assign(await getUrl(`/api/live/${id}`, lang)); } catch (e) { setErr((e as Error).message); } }}>{t('Rejoindre la salle', 'Join the room')}</button>{err && <Alert>{err}</Alert>}</div>;
}
export function MediaList({ items, empty }: { items: { id: string; title: string; media_type: string }[]; empty: string }) {
  const { t, lang } = useSite(), [open, setOpen] = useState<{ id: string; url: string } | null>(null), [err, setErr] = useState('');
  if (!items.length) return <p className="mt-6">{empty}</p>;
  return <><ul className="mt-6 divide-y divide-line border-y border-line">{items.map((m) => <li key={m.id} className="py-4"><div className="flex items-center justify-between gap-4"><span className="text-strong">{m.title}</span>
    {m.media_type === 'document_pdf' ? <a className="btn !min-h-11 !px-4" href={`/api/media/${m.id}`}>{t('Ouvrir', 'Open')}</a> : <button className="btn !min-h-11 !px-4" onClick={async () => { setErr(''); try { setOpen({ id: m.id, url: await getUrl(`/api/media/${m.id}?json`, lang) }); } catch (e) { setErr((e as Error).message); } }}>{t('Lire', 'Play')}<span className="sr-only"> : {m.title}</span></button>}</div>
    {open?.id === m.id && (m.media_type === 'audio' ? <audio aria-label={m.title} src={open.url} controls autoPlay controlsList="nodownload" className="mt-4 w-full" /> : <video aria-label={m.title} src={open.url} controls autoPlay controlsList="nodownload" className="mt-4 aspect-video w-full bg-black" />)}</li>)}</ul>{err && <Alert>{err}</Alert>}</>;
}
