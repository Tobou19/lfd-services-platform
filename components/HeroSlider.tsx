'use client';
import { Pause, Play } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { hero } from '@/lib/site';
import { Leaves3D } from './Leaves3D';
import { useSite } from './Providers';

export function HeroSlider({ photos }: { photos: string[] }) {
  const { t, tr } = useSite(), [i, setI] = useState(0), [stop, setStop] = useState(false), [hover, setHover] = useState(false);
  // Les photos suivantes attendent la fin du chargement ; sur téléphone, la première suffit sous le voile.
  const [all, setAll] = useState(false);
  useEffect(() => {
    if (!matchMedia('(min-width: 768px)').matches) return;
    const go = () => setAll(true);
    if (document.readyState === 'complete') { go(); return; }
    addEventListener('load', go, { once: true });
    return () => removeEventListener('load', go);
  }, []);
  useEffect(() => {
    if (stop || hover || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => {
      if (!document.hidden) setI(x => (x + 1) % hero.length);
    }, 7000);
    return () => clearInterval(id);
  }, [stop, hover]);
  return (
    <section aria-label={t('À la une', 'Highlights')} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onFocus={e => { if (e.target.matches("a")) setStop(true); }} className="deep relative min-h-[620px] overflow-hidden bg-forest xl:min-h-[724px]">
      {(all ? photos : photos.slice(0, 1)).map((f, k) => <Image key={f} src={`/images/${f}.jpg`} alt="" fill priority={k === 0} fetchPriority={k === 0 ? 'high' : 'low'} sizes="100vw" className={`object-cover transition-[opacity,scale] duration-[1400ms] ease-out ${k === (all ? i : 0) ? 'scale-100 opacity-100' : 'scale-110 opacity-0'}`} />)}
      <span className="absolute inset-0 bg-forest/85 md:bg-transparent md:bg-linear-to-r md:from-forest md:from-20% md:via-forest/85 md:via-60% md:to-forest/25" aria-hidden />
      <Leaves3D />
      <div className="wrap relative flex min-h-[620px] flex-col justify-center py-20 xl:min-h-[724px]">
        <div className="grid">{hero.map((h, k) => {
          const Tag = k === 0 ? 'h1' : 'h2';
          return <div key={k} inert={k !== i} className={`col-start-1 row-start-1 max-w-2xl transition-opacity duration-500 md:max-w-[52%] ${k === i ? 'opacity-100' : 'opacity-0'}`}>
            <Tag className="text-[clamp(1.8rem,8.5vw,2.25rem)] md:text-[52px]">{tr(h.text)}</Tag><Link href={h.href} className="btn-gold mt-10">{tr(h.cta)}</Link></div>;
        })}</div>
        <div className="mt-12 flex">{hero.map((_, k) => <button key={k} onClick={() => { setI(k); setStop(true); }} aria-label={`${t('Message', 'Slide')} ${k + 1}`} aria-current={k === i} className="flex h-11 w-14 items-center"><span className={`h-1 w-12 ${k === i ? 'bg-gold' : 'bg-white/60'}`} /></button>)}<button onClick={() => setStop(!stop)} onFocus={(e) => e.stopPropagation()} aria-label={stop ? t('Relancer le défilement', 'Resume slideshow') : t('Arrêter le défilement', 'Pause slideshow')} className="flex h-11 w-11 items-center justify-center text-strong motion-reduce:hidden">{stop ? <Play size={18} /> : <Pause size={18} />}</button></div>
      </div>
    </section>
  );
}
