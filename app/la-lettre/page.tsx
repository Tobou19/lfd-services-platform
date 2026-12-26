import { Art } from '@/components/Art';
import { Photo } from '@/components/Photo';
import { NewsletterForm } from '@/components/forms';
import { Head } from '@/components/sections';
import { getT } from '@/lib/lang-server';
import { letter } from '@/lib/site';
import { asUser, dbReady } from '@/lib/supabase/server';
export const generateMetadata = async () => { const { tr } = await getT(); return { title: tr(letter.title), description: tr(letter.lead) }; };
export default async function Page() {
  const { t, tr } = await getT();
  const { data } = dbReady() ? await (await asUser()).from('media_vault').select('id, title, created_at').eq('media_type', 'document_pdf').eq('access_level', 'free').is('course_id', null).order('created_at', { ascending: false }).limit(24) : { data: null };
  return <>
    <section className="sec"><div className="wrap grid items-center gap-14 lg:grid-cols-[1.35fr_1fr]"><div><span className="kick">Newsletter</span><h1 className="text-[46px] md:text-[62px]">{tr(letter.title)}</h1><p className="mb-9 mt-6 max-w-xl text-xl text-strong">{tr(letter.lead)}</p><NewsletterForm /></div><Photo k="huile" priority className="aspect-[4/5] w-full" /></div></section>
    <section className="sec bg-panel"><div className="wrap"><Head kick={t('Dans chaque édition', 'In every issue')} title={t('Une idée, sept angles', 'One idea, seven angles')} /><ol className="mt-12">{letter.segments.map(([a, b], i) => <li key={i} className="grid grid-cols-[64px_1fr] border-t border-line py-7"><span className="font-head text-3xl font-semibold text-accent">{i + 1}.</span><div><h3 className="text-[28px]">{tr(a)}</h3><p className="mt-1">{tr(b)}</p></div></li>)}</ol></div></section>
    <section className="sec"><div className="wrap"><Head kick="Archives" title={t('Les éditions', 'Issues')} />{data?.length ? <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{data.map((m, i) => <li key={m.id}><a href={`/api/media/${m.id}`} className="group block"><Art n={i} className="aspect-[3/4] w-full border border-line group-hover:border-accent" /><span className="mt-4 block font-head text-xl font-semibold text-strong group-hover:text-accent">{m.title}</span></a></li>)}</ul> : <p className="mt-8">{t('La première édition sera publiée ici. Inscrivez-vous pour la recevoir.', 'The first issue will be published here. Subscribe to receive it.')}</p>}</div></section></>;
}
