'use client';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { useSite } from './Providers';

export function HeroSlider({ photos }: { photos: string[] }) {
  const { t } = useSite();
  const [index, show] = useState(0);
  const slides = [
    [t('Les plantes', 'Herbal care'), '/services'],
    [t('L’alimentation vivante', 'Living food'), '/boutique'],
    [t('La formation', 'Training'), '/academie'],
  ];
  return <section className="deep bg-forest overflow-hidden">
    <div className="wrap grid items-center gap-9 py-10 lg:grid-cols-2 lg:gap-16 lg:py-20">
      <div>
        <p className="kick">{t('Centre de santé naturelle', 'Natural health centre')}</p>
        <h1 className="text-[clamp(2.65rem,5.2vw,5rem)] leading-[1.06] tracking-[-.035em]">
          {t('Les plantes et l’alimentation,', 'Plants and nutrition,')} <span className="text-gold">{t('au quotidien.', 'every day.')}</span>
        </h1>
        <p className="mt-6 max-w-md text-lg md:text-xl">{t('Rencontrez un praticien au centre ou en vidéo, explorez notre boutique et apprenez à votre rythme.', 'Meet a practitioner at our centre or online, explore our shop and learn at your own pace.')}</p>
        <div className="mt-8 flex flex-wrap items-center gap-5">
          <Link href="/reservation" className="btn-gold">{t('Prendre rendez-vous','Book a session')} <ArrowUpRight size={19}/></Link>
          <Link className="py-3 text-white underline underline-offset-8" href="/boutique">{t('La boutique','Shop')}</Link>
        </div>
      </div>
      <div style={{perspective:1100}}>
        <div className="botanical relative isolate aspect-[5/4] overflow-hidden rounded-[2rem] rounded-tr-[42%] lg:aspect-square"
          onPointerMove={e=>{
            if(e.pointerType!=='mouse' || !matchMedia('(prefers-reduced-motion: no-preference) and (min-width:1024px)').matches) return;
            const r=e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.transform='rotateY('+ ((e.clientX-r.left)/r.width-.5)*9 +'deg) rotateX('+ (.5-(e.clientY-r.top)/r.height)*9 +'deg)';
          }} onPointerLeave={e=>e.currentTarget.style.transform=''}>
          <Image key={index} src={'/images/'+photos[index]+'.jpg'} alt="" fill priority={index===0} sizes="(min-width:1024px) 560px, 95vw" className="hero-pic object-cover"/>
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-linear-to-t from-black/90 to-transparent p-5 pt-20 text-white">
            <div aria-live="polite"><small>0{index+1} / 03</small><Link className="block font-head text-xl underline-offset-4 hover:underline" href={slides[index][1]}>{slides[index][0]} ↗</Link></div>
            <div className="flex gap-2">{[ChevronLeft,ChevronRight].map((Icon,i)=><button key={i} className="grid size-11 place-items-center rounded-full border border-white/70 bg-black/25 backdrop-blur-sm hover:bg-forest" aria-label={i?t('Suivant','Next'):t('Précédent','Previous')} onClick={()=>show(x=>(x+(i?1:2))%3)}><Icon size={20}/></button>)}</div>
          </div>
        </div>
      </div>
    </div>
  </section>;
}
