import { getT } from '@/lib/lang-server';
import { about } from '@/lib/site';
import { ProjectFilm } from './ProjectFilm';
import { AfricaMap } from './AfricaMap';
import { Backdrop } from './Photo';
import { Figures, Head, HowWeHelp, Shortcuts } from './sections';

type Slug = keyof typeof about;
const hero = { 'la-mission': 'rosee', 'notre-travail': 'menthe', 'nos-convictions': 'arbre', 'la-direction': 'herbes' } as const;
export const aboutMeta = async (s: Slug) => ({ title: (await getT()).tr(about[s].title) });
export async function AboutPage({ slug }: { slug: Slug }) {
  const { t, tr } = await getT(), a = about[slug];
  return (
    <>
      <section className="deep relative overflow-hidden bg-forest"><Backdrop k={hero[slug]} /><div className="wrap relative flex min-h-[520px] items-center"><h1 className="max-w-[90%] text-[clamp(2.5rem,13vw,4rem)] leading-none md:max-w-1/2 md:text-[92px]">{tr(a.title)}</h1></div></section>
      <section className="sec"><div className="wrap grid gap-12 lg:grid-cols-2"><Head kick={t('À propos de (LFD)-Services', 'About (LFD)-Services')} title={tr(a.title)} /><div className="space-y-5 text-lg">{a.paragraphs.map((p, i) => <p key={i} className={i ? '' : 'text-strong'}>{tr(p)}</p>)}</div></div></section>
      {slug === 'la-mission' && <AfricaMap />}
      {slug === 'notre-travail' && <ProjectFilm />}
      <Shortcuts /><HowWeHelp /><Figures />
    </>
  );
}
