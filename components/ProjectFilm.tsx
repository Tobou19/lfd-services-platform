import Link from 'next/link';
import { getT } from '@/lib/lang-server';

export async function ProjectFilm() {
  const { lang, t } = await getT();
  const base = '/medias-lfd/cultures-' + lang;
  return <section className="bg-panel py-14">
    <div className="wrap grid items-center gap-8 lg:grid-cols-[2fr_3fr]">
      <div>
        <span className="kick">{t('Projet ABA Mega Center 2','ABA Mega Center 2 project')}</span>
        <h2 className="h2">{t('Du potager au verger','From garden to orchard')}</h2>
        <p className="my-5">{t('À Boapaki, dans la commune de Bonaléa, le projet prévoit une zone de maraîchage, une pépinière et un verger pilote. Cet extrait de la visite virtuelle illustre les cultures envisagées.', 'In Boapaki, in the municipality of Bonaléa, the plans include a market garden, a nursery and a pilot orchard. This virtual tour excerpt illustrates the proposed crops.')}</p>
        <Link className="btn" href="/menu-vivant">{t('Découvrir le menu vivant','Explore the living food menu')}</Link>
      </div>
      <figure>
        <video key={lang} className="aspect-video w-full rounded-2xl bg-forest" controls playsInline preload="none" width="960" height="540" poster={base+'.webp'} aria-describedby="film-caption" aria-label={t('Cultures prévues à Boapaki','Proposed crops in Boapaki')}>
          <source src={base+'.mp4'} type="video/mp4"/>
        </video>
        <figcaption id="film-caption" className="mt-3 text-sm">{t('Simulation du projet · 18 s sans son. Une serre et des rangées de légumes laissent place aux arbres fruitiers, aux bananiers et aux ananas.', 'Project visualisation · 18 seconds, no audio. A greenhouse and vegetable beds give way to fruit trees, banana plants and pineapples.')}</figcaption>
      </figure>
    </div>
  </section>;
}
