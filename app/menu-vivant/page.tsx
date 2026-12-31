import { MenuRequest } from '@/components/MenuRequest';
import Image from 'next/image';
import Link from 'next/link';
import { getT } from '@/lib/lang-server';
import { site, whatsappLink } from '@/lib/site';

const dishes = [
  ['tomate', 'Sauce tomate', 'Tomato sauce', 'Tomates fraîches, légumes et épices mijotés à l’huile d’olive.', 'Fresh tomatoes, vegetables and spices simmered in olive oil.'],
  ['chou', 'Chou', 'Cabbage', 'Chou blanc, poivron et épices.', 'White cabbage, bell pepper and spices.'],
  ['eru', 'Eru', 'Eru', 'Feuilles d’eru, crevettes séchées et poisson fumé à l’huile de palme.', 'Eru leaves, dried shrimp and smoked fish in palm oil.'],
  ['okong-obong', 'Okong-Obong', 'Okong-Obong', 'Jeunes feuilles de courge mijotées au poisson et aux crevettes.', 'Tender squash leaves simmered with fish and shrimp.'],
  ['ndole', 'Ndolé', 'Ndolé', 'Feuilles de ndolé, arachides pilées et poisson fumé.', 'Bitter leaves, ground peanuts and smoked fish.'],
  ['njama', 'Njama Njama', 'Njama Njama', 'Feuilles de morelle, poisson séché et germes de haricot.', 'Garden huckleberry leaves, dried fish and bean sprouts.'],
  ['ekwang', 'Ekwang', 'Ekwang', 'Macabo râpé, enveloppé puis mijoté à l’huile de palme.', 'Grated cocoyam wrapped and simmered in palm oil.'],
  ['condre', 'Condrè', 'Condrè', 'Feuilles de manioc pilées, ndolé et huile de palme.', 'Pounded cassava leaves, bitter leaves and palm oil.'],
  ['fohlong', 'Fohlong', 'Fohlong', 'Feuilles d’amarante légèrement épicées.', 'Lightly spiced amaranth leaves.'],
  ['haricots', 'Haricots rouges', 'Red beans', 'Haricots rouges mijotés à l’oignon et à la tomate.', 'Red beans simmered with onion and tomato.'],
  ['gombo', 'Gombos', 'Okra', 'Gombos frais mijotés au poisson et à l’huile de palme.', 'Fresh okra simmered with fish and palm oil.'],
  ['egusi', 'Egusi', 'Egusi', 'Graines de courge moulues et façonnées en rouleau, servies avec une sauce tomate.', 'Ground squash seeds shaped into a roll and served with tomato sauce.'],
  ['baies', 'Baies Njapchēh', 'Njapchēh berries', 'Baies locales fraîches, légèrement assaisonnées.', 'Fresh local berries with a light seasoning.'],
];

/** Boissons du menu 2027 : composition uniquement. */
const drinks = [
  ['Living Cucunas', 'Concombre et ananas.', 'Cucumber and pineapple.'],
  ['Vital Lemonade', 'VITAF et citron.', 'VITAF and lemon.'],
  ['Living Pastequenas', 'Concombre, ananas et pastèque.', 'Cucumber, pineapple and watermelon.'],
  ['Exotic Natural Drinks', 'Mélange de plusieurs plantes.', 'A blend of several plants.'],
  ['YaCaNa', 'Yaourt, cacao nature et plantes.', 'Yoghurt, natural cacao and plants.'],
  ['Don Cream', 'Lait de coco et VITAF.', 'Coconut milk and VITAF.'],
];

export async function generateMetadata() {
  return { title: (await getT()).t('Le menu vivant', 'Living food menu') };
}

export default async function Menu() {
  const { t, lang } = await getT();
  const groups = [
    { title:t('Sauce et mets traditionnels','Sauce and traditional dishes'), items:dishes.slice(0,9) },
    { title:t('Haricots, gombos, graines et fruits','Beans, okra, seeds and fruit'), items:dishes.slice(9) },
  ];
  return <div className="wrap py-14">
    <Link className="text-accent underline underline-offset-4" href="/services#alimentation">← {t('Nos services','Our services')}</Link>
    <div className="mt-8 grid items-center gap-8 lg:grid-cols-2">
      <div><span className="kick">{t('Alimentation vivante','Living food')}</span>
        <h1 className="text-5xl md:text-7xl">{t('Le menu vivant','Living food menu')}</h1>
        <p className="mt-5 max-w-lg text-lg">{t('Du ndolé à l’ekwang, découvrez les ingrédients de treize préparations du menu LFD. Les illustrations représentent les ingrédients. Vérifiez auprès du centre les prix, les plats du jour et les possibilités de vente à emporter.', 'From ndolé to ekwang, explore the ingredients of thirteen dishes from the LFD menu. Illustrations show ingredients. Ask your centre about prices, today’s dishes and takeaway options.')}</p>
      </div>
      <aside className="card p-6"><h2 className="text-2xl">{t('Avant de commander','Before ordering')}</h2>
        <p className="my-4">{t('Les ingrédients indiqués ne sont pas exhaustifs. En cas d’allergie, vérifiez la composition et les conditions de préparation auprès du centre.', 'Ingredients shown are not exhaustive. If you have an allergy, check ingredients and preparation with the centre.')}</p>
        <a className="btn-gold" href={site.whatsapp ? whatsappLink() : '/contact'}>{t('Demander le menu du jour','Ask for today’s menu')}</a>
        {site.whatsapp && <MenuRequest key={lang} url={whatsappLink()} names={dishes.map(([,fr,en])=>t(fr,en))} />}
      </aside>
    </div>
    <details className="mt-8 border-y border-line py-4">
      <summary className="cursor-pointer py-2 text-lg font-semibold text-accent">{t('Quels plats mentionnent du poisson, des crevettes ou des arachides ?', 'Which dishes list fish, shrimp or peanuts?')}</summary>
      <dl className="mt-3 space-y-3">
        {([
          [t('Poisson', 'Fish'), /poisson/i],
          [t('Crevettes', 'Shrimp'), /crevettes/i],
          [t('Arachides', 'Peanuts'), /arachides/i],
        ] as const).map(([label,pattern])=><div key={label}>
          <dt className="font-semibold text-strong">{label}</dt>
          <dd>{dishes.filter(d => pattern.test(d[3])).map(d => t(d[1],d[2])).join(', ')}</dd>
        </div>)}
      </dl>
      <p className="mt-4">{t('Ces listes reprennent uniquement les descriptions du menu. L’absence de mention ne garantit pas l’absence d’un ingrédient.', 'These lists only reflect the menu descriptions. An ingredient may be present even when it is not listed.')}</p>
    </details>
    {groups.map(g=><section key={g.title} className="mt-14 border-t border-line pt-10">
      <h2 className="text-3xl">{g.title}</h2>
      <div className="mt-8 grid gap-x-8 gap-y-10 md:grid-cols-2 xl:grid-cols-3">
        {g.items.map(([id,fr,en,desc,detail])=><article key={id} className="flex items-center gap-4">
          <Image className="size-24 shrink-0 lg:size-28" src={'/illustrations-lfd/'+id+'.webp'} width={112} height={112} alt=""/>
          <div><h3 className="mb-2 text-2xl">{t(fr,en)}</h3><p>{t(desc,detail)}</p></div>
        </article>)}
      </div>
    </section>)}
    <section className="mt-14 border-t border-line pt-10">
      <h2 className="text-3xl">{t('Boissons vivantes','Living drinks')}</h2>
      <p className="mt-3 max-w-3xl">{t('Prix indicatif du menu 2027 : 3 $ US la prise. Demandez au centre la composition complète en cas d’allergie.', 'Indicative price from the 2027 menu: US$3 per serving. Ask the centre for the full ingredients if you have an allergy.')}</p>
      <dl className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 xl:grid-cols-3">
        {drinks.map(([name,desc,detail])=><div key={name} className="border-l-2 border-gold pl-5"><dt className="font-head text-2xl text-strong">{name}</dt><dd className="mt-1">{t(desc,detail)}</dd></div>)}
      </dl>
      <div className="card mt-10 p-6"><h3 className="text-2xl">{t('Service premium : gambas et sauce vivante','Premium service: king prawns and living sauce')}</h3>
        <p className="mt-2">{t('Des gambas servies avec des légumes et de l’igname. Le service premium comprend 2 verres de boisson vivante pour 5 000 F ou 4 verres pour 10 000 F.', 'King prawns served with vegetables and yam. Premium service includes 2 glasses of living drinks for 5,000 F or 4 glasses for 10,000 F.')}</p></div>
    </section>
    <aside className="card mt-12 p-6 md:p-9">
      <h2 className="text-3xl">{t('Les mots de la cuisine LFD', 'LFD kitchen glossary')}</h2>
      <dl className="mt-5 grid gap-5 sm:grid-cols-3">
        <div><dt className="font-semibold text-accent">Djindja</dt><dd>{t('Gingembre', 'Ginger')}</dd></div>
        <div><dt className="font-semibold text-accent">Saka-saka</dt><dd>{t('Feuilles de manioc', 'Cassava leaves')}</dd></div>
        <div><dt className="font-semibold text-accent">Bounga</dt><dd>{t('Poisson fumé', 'Smoked fish')}</dd></div>
        <div><dt className="font-semibold text-accent">Ndolé</dt><dd>{t('Feuilles amères', 'Bitter leaves')}</dd></div>
        <div><dt className="font-semibold text-accent">Macabo</dt><dd>{t('Tubercule râpé pour l’ekwang', 'Cocoyam grated for ekwang')}</dd></div>
        <div><dt className="font-semibold text-accent">Egusi</dt><dd>{t('Graines de courge moulues', 'Ground squash seeds')}</dd></div>
      </dl>
    </aside>
    <Link href="/reservation?pole=alimentation_vivante" className="btn mt-14">{t('Réserver une séance en alimentation vivante','Book a living food session')}</Link>
  </div>;
}
