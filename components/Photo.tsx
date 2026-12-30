import Image from 'next/image';
import { getT } from '@/lib/lang-server';
import { photos, type PhotoKey } from '@/lib/photos';

/** Photo locale (public/images). Sans `alt`, elle est décorative. */
export async function Photo({ k, className = '', priority, sizes = '(min-width: 1024px) 50vw, 100vw', decorative }: { k: PhotoKey; className?: string; priority?: boolean; sizes?: string; decorative?: boolean }) {
  const { tr } = await getT(), p = photos[k];
  return <span className={`pic relative block ${className}`}><Image src={`/images/${p.file}.jpg`} alt={decorative ? '' : tr(p.alt)} fill priority={priority} sizes={sizes} className="object-cover" /></span>;
}
/** Bandeau photo plein cadre avec voile vert : texte blanc toujours lisible. */
export function Backdrop({ k }: { k: PhotoKey }) {
  return <><Image src={`/images/${photos[k].file}.jpg`} alt="" fill priority fetchPriority="high" sizes="100vw" className="hero-pic object-cover" /><span className="absolute inset-0 bg-forest/85 md:bg-transparent md:bg-linear-to-r md:from-forest md:from-25% md:via-forest/85 md:via-60% md:to-forest/25" aria-hidden /></>;
}
