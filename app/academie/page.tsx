import Link from 'next/link';
import { Backdrop, Photo } from '@/components/Photo';
import { coursePhotos } from '@/lib/photos';
import { EnrollButton } from '@/components/EnrollButton';
import { Head, nn, Unavailable } from '@/components/sections';
import { getT } from '@/lib/lang-server';
import { money } from '@/lib/money';
import { academy, levels } from '@/lib/site';
import { admin, currentUser, dbReady } from '@/lib/supabase/server';

export const generateMetadata = async () => { const { tr } = await getT(); return { title: tr(academy.title), description: tr(academy.intro) }; };
export default async function Page() {
  const { t, tr, lang } = await getT();
  const { data: courses } = dbReady() ? await admin().from('academy_courses').select('id, title, slug, summary, instructor_name, level, price_xaf').eq('is_published', true).order('created_at') : { data: null };
  const user = dbReady() ? await currentUser() : null;
  const cta = <Link href="#cours" className="btn-gold mt-10">{t('Voir les cours', 'See the courses')}</Link>;
  return <>
    <section className="deep relative overflow-hidden bg-forest"><Backdrop k="menthe" /><div className="wrap relative flex min-h-[620px] flex-col items-start justify-center"><h1 className="text-[46px] md:max-w-1/2 md:text-[72px]">{tr(academy.title)}</h1><p className="mt-6 max-w-lg text-xl text-strong md:max-w-[45%]">{tr(academy.quote)}</p>{cta}</div></section>
    <section className="sec bg-panel"><div className="wrap grid gap-14 lg:grid-cols-2"><Head kick={t('Le programme', 'The programme')} title={t('Apprendre pas à pas', 'Learning step by step')}><p className="text-lg">{tr(academy.intro)}</p></Head>
      <ol className="divide-y divide-line border-y border-line">{academy.promises.map((p, i) => <li key={i} className="flex gap-6 py-6"><span className="font-head text-3xl font-semibold text-accent">{nn(i)}.</span><h3 className="text-2xl">{tr(p)}</h3></li>)}</ol></div></section>
    <section className="sec"><div className="wrap grid items-center gap-14 lg:grid-cols-2"><Photo k="meditation" className="aspect-[4/5] w-full" /><div><Head kick={t('Pour qui', 'Who it is for')} title={t('Vous voulez prendre soin de vous et des vôtres', 'You want to care for yourself and your family')} /><ul className="mt-6 space-y-4 text-lg text-strong">{academy.audience.map((a, i) => <li key={i} className="border-l-2 border-accent pl-5">{tr(a)}</li>)}</ul>{cta}</div></div></section>
    <section className="sec bg-panel"><div className="wrap"><Head kick={t('Contenu', 'Content')} title={t('Cinq axes de travail', 'Five areas of work')} /><ol className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-5">{academy.axes.map((a, i) => <li key={i} className="border-t border-accent pt-5"><span className="font-head text-[44px] font-semibold leading-none text-accent">{nn(i)}</span><h3 className="mt-4 text-2xl">{tr(a.title)}</h3><p className="mt-2">{tr(a.text)}</p></li>)}</ol></div></section>
    <section id="cours" className="sec scroll-mt-24"><div className="wrap"><Head kick={t('Catalogue', 'Catalogue')} title={t('Les cours ouverts', 'Open courses')} /><div className="mt-12">
      {!courses?.length ? <Unavailable>{t('Les prochains cours seront annoncés ici. Écrivez-nous pour connaître le calendrier.', 'Upcoming courses will be announced here. Contact us for the schedule.')}</Unavailable>
        : <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">{courses.map((c, i) => <article key={c.id} className="card flex flex-col"><Photo k={coursePhotos[i % coursePhotos.length]} decorative sizes="(min-width: 1024px) 33vw, 100vw" className="aspect-video w-full !rounded-none" /><div className="flex flex-1 flex-col p-7">{c.level && <span className="kick">{tr(levels[c.level as keyof typeof levels])}</span>}<h3 className="text-[26px]">{c.title}</h3><p className="mt-3 flex-1">{c.summary}</p><p className="mt-4 text-strong">{c.instructor_name}</p><p className="my-4 font-head text-2xl font-semibold text-accent">{Number(c.price_xaf) ? money(c.price_xaf, 'XAF', lang) : t('Gratuit', 'Free')}</p><EnrollButton id={c.id} price={Number(c.price_xaf)} signedIn={Boolean(user)} /></div></article>)}</div>}
    </div></div></section></>;
}
