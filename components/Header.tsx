'use client';
import { ArrowUpRight, ChevronDown, Menu, Search, ShoppingBag, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { CURRENCIES, type Currency } from '@/lib/money';
import { nav, services } from '@/lib/site';
import { useSite } from './Providers';

const keywords: Record<string, string> = {
  '/reservation?pole=orientation': 'rdv premier rendez-vous échanger appointment booking guidance',
  '/reservation?pole=phytotherapie': 'plantes herbs phyto',
  '/reservation?pole=alimentation_vivante': 'nutrition manger repas diet meals',
  '/reservation?pole=psychoenergetique': 'relax détente',
  '/academie': 'étudier cours apprendre learn course',
  '/seminaires': 'live conférence événement event conference',
  '/boutique': 'achat acheter commander shop buy order',
  '/payer-facture': 'régler payer facture bill pay momo orange',
};
const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function ServiceFinder({ close }: { close: () => void }) {
  const { t, tr } = useSite();
  const [query, setQuery] = useState('');
  const words = normalize(query).split(/[^a-z0-9]+/).filter(Boolean);
  const results = services.filter(({ title, text, href }) => {
    const content = normalize([title.fr, title.en, text.fr, text.en, keywords[href]].join(' '));
    return words.every(word => content.includes(word));
  });
  return (
    <section aria-label={t('Orientation', 'Service finder')}>
      <label className="relative block">
        <Search aria-hidden size={19} className="absolute left-4 top-4 text-accent" />
        <span className="sr-only">{t('Rechercher un service', 'Find a service')}</span>
        <input type="search" autoComplete="off" maxLength={90} className="field min-h-13 pl-12"
          placeholder={t('Un service, un cours, une facture…', 'Service, course, invoice…')}
          value={query} onChange={e => setQuery(e.target.value)} />
      </label>
      <div className="mt-3 flex flex-wrap gap-2">
        {['orientation', t('Acheter', 'Buy'), t('Apprendre', 'Learn'), t('Payer', 'Pay')].map(term =>
          <button key={term} aria-pressed={query === term} onClick={() => setQuery(query === term ? '' : term)}
            className="min-h-11 rounded-full border border-line px-3 text-[15px] font-semibold capitalize text-accent hover:bg-panel aria-pressed:bg-leaf aria-pressed:text-white">{term}</button>)}
      </div>
      <p role="status" className="mt-3 text-sm">{query.trim() && (results.length
        ? t(`${results.length} résultat(s)`, `${results.length} result(s)`)
        : t('Aucun résultat. Essayez un autre mot ou contactez le centre.', 'No results. Try another word or contact the centre.'))}</p>
      {query.trim() && <ul>
        {results.map(s => <li key={s.href}>
          <Link href={s.href} onClick={close} className="my-2 block rounded-xl bg-panel p-4 hover:underline">
            <span className="flex items-center justify-between font-semibold text-strong">{tr(s.title)}<ArrowUpRight aria-hidden size={18} /></span>
            <span className="text-base">{tr(s.text)}</span>
          </Link>
        </li>)}
        {!results.length && <li><Link href="/contact" onClick={close} className="inline-flex min-h-11 items-center text-accent underline">Contact</Link></li>}
      </ul>}
    </section>
  );
}

export function Header() {
  const { lang, setLang, t, tr, currency, setCurrency, cart, setCartOpen } = useSite();
  const path = usePathname();
  const [sub, setSub] = useState('');
  const active = (href: string) => path === href.split('?')[0];
  const panel = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const close = () => panel.current?.close();
  useEffect(() => { setSub(''); close(); }, [path]);
  useEffect(() => {
    if (!open) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = old; };
  }, [open]);
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const button = 'flex size-11 shrink-0 items-center justify-center rounded-full text-strong hover:bg-panel hover:text-accent';
  const money = <select aria-label={t('Devise', 'Currency')} value={currency} onChange={e => setCurrency(e.target.value as Currency)} className="h-11 bg-ink px-1 text-base text-strong">
    {CURRENCIES.map(c => <option key={c}>{c}</option>)}
  </select>;
  const linkClass = 'flex min-h-12 items-center font-semibold text-strong hover:text-accent aria-[current=page]:text-accent aria-[current=page]:underline underline-offset-8';
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink/95 backdrop-blur-md">
      <div className="wrap flex min-h-[72px] max-w-[1440px] items-center gap-0 px-3 sm:gap-2 sm:px-5">
        <Link href="/" className="mr-auto flex items-center gap-1 whitespace-nowrap font-head text-base text-strong sm:gap-3 sm:text-2xl">
          <Image src="/images/logo-lfd.png" alt="" width={48} height={48} className="size-9 sm:size-12" priority />
          <span>(LFD)<span className="text-accent">-Services</span></span>
        </Link>
        <div className="hidden sm:block">{money}</div>
        <button onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')} className={button + ' text-base font-semibold'} lang={lang === 'fr' ? 'en' : 'fr'} aria-label={t('Switch to English', 'Passer en français')}>{lang === 'fr' ? 'EN' : 'FR'}</button>
        <button onClick={() => setCartOpen(true)} className={button + ' relative'} aria-label={`${t('Ouvrir le panier', 'Open cart')} (${count})`}>
          <ShoppingBag size={21} />{count > 0 && <span className="absolute right-0 top-0 min-w-5 rounded-full bg-leaf px-1 text-xs leading-5 text-white">{count > 99 ? '99+' : count}</span>}
        </button>
        <Link href="/payer-facture" className="btn-gold !hidden !min-h-11 !px-5 md:!inline-flex">{t('Payer une facture', 'Pay an invoice')}</Link>
        <Link href="/reservation" className="btn-gold !hidden !min-h-11 !px-5 lg:!inline-flex">{t('Prendre rendez-vous', 'Book a session')}</Link>
        <button onClick={() => { panel.current?.showModal(); setOpen(true); }} className={button + ' bg-panel'} aria-haspopup="dialog" aria-expanded={open} aria-controls="menu" aria-label={t('Menu et recherche', 'Menu and search')}><Menu size={22} /></button>
      </div>
      <nav aria-label={t('Navigation principale', 'Main navigation')} className="hidden border-t border-line xl:block" onKeyDown={e => { if (e.key === 'Escape') { setSub(''); (e.target as HTMLElement).closest('li.group')?.querySelector('button')?.focus(); } }}>
        <ul className="wrap flex max-w-[1400px] flex-col py-2 xl:flex-row xl:justify-between xl:py-0">
          {nav.map((n) => (
            <li key={n.href + n.label.fr} className="group relative" onPointerEnter={e => { if (e.pointerType === 'mouse' && n.children) setSub(n.label.fr); }} onMouseLeave={() => setSub('')} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setSub(''); }}>
              {n.children ? (
                <button onClick={e => setSub((e.detail === 0 || !window.matchMedia('(hover: hover)').matches) && sub === n.label.fr ? '' : n.label.fr)} aria-expanded={sub === n.label.fr} className={`flex min-h-12 w-full items-center gap-1 whitespace-nowrap text-base font-semibold hover:text-accent ${n.children.some((c) => active(c.href)) ? 'text-accent' : 'text-strong'}`}>{tr(n.label)}<ChevronDown size={15} /></button>
              ) : <Link href={n.href} aria-current={active(n.href) ? 'page' : undefined} className={`flex min-h-12 items-center whitespace-nowrap text-base font-semibold hover:text-accent ${active(n.href) ? 'text-accent' : 'text-strong'}`}>{tr(n.label)}</Link>}
              {n.children && (
                <ul className={`${sub === n.label.fr ? 'block' : 'hidden'} pl-4 xl:absolute xl:left-0 xl:top-full xl:min-w-64 xl:rounded-xl xl:shadow-lg xl:border xl:border-line xl:bg-panel xl:p-2 `}>
                  {n.children.map((c) => <li key={c.href}><Link href={c.href} onClick={() => { setOpen(false); setSub(''); }} className="flex min-h-11 items-center px-3 text-strong hover:text-accent">{tr(c.label)}</Link></li>)}
                </ul>)}
            </li>))}
        </ul>
      </nav>
      <dialog id="menu" ref={panel} aria-labelledby="menu-heading" onClose={() => setOpen(false)}
        onClick={e => { if (e.target === e.currentTarget) close(); }}
        className="fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-full max-w-md overscroll-contain bg-ink text-mute shadow-xl backdrop:bg-black/45">
        <div className="min-h-full px-5 pb-10 sm:px-7">
          <div className="sticky top-0 z-10 mb-4 flex min-h-[72px] items-center justify-between border-b border-line bg-ink">
            <h2 id="menu-heading" className="text-2xl">Menu</h2>
            <div className="ml-auto mr-2 sm:hidden">{money}</div>
            <button onClick={close} className={button + ' bg-panel'} aria-label={t('Fermer', 'Close')}><X size={21} /></button>
          </div>
          {open && <ServiceFinder close={close} />}
          <div className="my-5 grid gap-2 sm:grid-cols-2">
            <Link onClick={close} className="btn-gold !px-2" href="/reservation">{t('Réserver', 'Book a session')}</Link>
            <Link onClick={close} className="btn !px-2" href="/payer-facture">{t('Payer une facture', 'Pay an invoice')}</Link>
          </div>
          <nav aria-label={t('Navigation principale', 'Main navigation')}>
            {nav.map(n => n.children ?
              <details key={n.href} className="border-t border-line">
                <summary className="cursor-pointer py-3 font-semibold text-strong hover:text-accent">{tr(n.label)}</summary>
                <div className="rounded-xl bg-panel px-4">
                  {n.children.map(c => <Link key={c.href} onClick={close} href={c.href} className={linkClass}>{tr(c.label)}</Link>)}
                </div>
              </details> :
              <Link key={n.href} onClick={close} href={n.href} aria-current={path === n.href ? 'page' : undefined} className={linkClass + ' border-t border-line'}>{tr(n.label)}</Link>)}
          </nav>
        </div>
      </dialog>
    </header>
  );
}
