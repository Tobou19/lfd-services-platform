import Image from 'next/image';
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
        <figcaption id="film-caption" className="mt-3 text-sm">{t('Avant-projet, illustration non contractuelle · 18 s sans son. Une serre et des rangées de légumes laissent place aux arbres fruitiers, aux bananiers et aux ananas.', 'Preliminary design, for illustration only · 18 seconds, no audio. A greenhouse and vegetable beds give way to fruit trees, banana plants and pineapples.')}</figcaption>
      </figure>
    </div>
    <div className="wrap mt-10">
      <h3 className="text-2xl">{t('De la culture à la conservation', 'From growing to storage')}</h3>
      <div className="mt-5 grid gap-6 md:grid-cols-3">
        {[
          [t('Le jardin et la pépinière','Garden and nursery'),t('Les plans prévoient des parcelles de légumes, de haricots et de soja, ainsi qu’un espace pour les jeunes plants.', 'The plans include vegetable plots, beans and soybeans, as well as space for seedlings.')],
          [t('Le verger pilote','Pilot orchard'),t('Le projet envisage des bananiers et d’autres arbres fruitiers. Le choix des espèces et le nombre de plants restent à préciser.', 'The project envisions banana plants and other fruit trees. The species and number of plants have yet to be confirmed.')],
          [t('Après la récolte','After harvest'),t('L’avant-projet prévoit un atelier pour préparer et emballer les récoltes et une chambre froide pour les conserver.', 'The preliminary design includes a workshop to prepare and pack harvested produce and a cold room for storage.')]
        ].map(([title,text])=><div key={title} className="border-t-2 border-leaf pt-4">
          <h4 className="text-xl">{title}</h4><p className="mt-2">{text}</p>
        </div>)}
      </div>
      <h3 className="mt-12 text-2xl">{t('Les espaces imaginés', 'The planned spaces')}</h3>
      <p className="mt-2">{t('Images de synthèse d’un avant-projet : ces espaces ne sont pas construits et peuvent évoluer.', 'Computer-generated images of a preliminary design: these spaces are not built and may change.')}</p>
      <ul className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
        {[
          ['reception', t('Réception centrale', 'Central reception')],
          ['cabinet', t('Cabinet médical', 'Medical office')],
          ['pharmacie', t('Pharmacie et boutique', 'Pharmacy and shop')],
          ['jardin', t('Jardin thérapeutique', 'Therapeutic garden')],
          ['cuisine', t('Cuisine professionnelle', 'Professional kitchen')],
          ['auditorium', t('Auditorium', 'Auditorium')],
        ].map(([file, label]) => <li key={file}><figure>
          <Image className="aspect-[4/3] w-full rounded-2xl object-cover" src={`/medias-lfd/aba-${file}.webp`} width={1200} height={900} sizes="(min-width: 1220px) 380px, (min-width: 768px) 33vw, 50vw" alt="" />
          <figcaption className="mt-2 text-strong">{label}</figcaption></figure></li>)}
      </ul>
    </div>
  </section>;
}
