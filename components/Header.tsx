'use client';
import { ChevronDown, Menu, ShoppingBag, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { CURRENCIES, type Currency } from '@/lib/money';
import { nav } from '@/lib/site';
import { useSite } from './Providers';

export function Header() {
  const { lang, setLang, t, tr, currency, setCurrency, cart, setCartOpen } = useSite();
  const path = usePathname(), [open, setOpen] = useState(false), [sub, setSub] = useState('');
  useEffect(() => { setOpen(false); setSub(''); }, [path]);
  const count = cart.reduce((s, l) => s + l.quantity, 0);
  const active = (h: string) => path === h.split('?')[0];
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink" onKeyDown={(e) => { if (e.key === 'Escape') { setSub(''); setOpen(false); } }}>
      <div className="wrap flex min-h-[84px] max-w-[1400px] items-center gap-3 sm:gap-5">
        <Link href="/" className="mr-auto whitespace-nowrap font-head text-xl text-strong sm:text-2xl flex items-center gap-3"><Image src="/images/logo-lfd.png" alt="" width={52} height={52} priority /><span>(LFD)<span className="text-accent">-Services</span></span></Link>
        <label className="hidden sm:block"><span className="sr-only">{t('Devise', 'Currency')}</span>
          <select value={currency} onChange={(e) => setCurrency(e.target.value as Currency)} className="h-11 bg-ink px-1 text-[15px] text-strong">{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select></label>
        <button onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')} className="h-11 min-w-11 text-[15px] text-strong hover:text-accent" aria-label={t('Switch to English', 'Passer en français')}>{lang === 'fr' ? 'EN' : 'FR'}</button>
        <button onClick={() => setCartOpen(true)} className="relative flex h-11 min-w-11 items-center justify-center text-strong hover:text-accent" aria-label={`${t('Ouvrir le panier', 'Open cart')} (${count})`}><ShoppingBag size={21} /><span className="ml-1 text-[15px] tabular-nums">{count}</span></button>
        <Link href="/payer-facture" className="btn-gold !hidden !min-h-11 !px-5 md:!inline-flex">{t('Payer une facture', 'Pay an invoice')}</Link>
        <button onClick={() => setOpen(!open)} className="flex h-11 w-11 items-center justify-center text-strong xl:hidden" aria-expanded={open} aria-controls="menu" aria-label="Menu">{open ? <X /> : <Menu />}</button>
      </div>
      <nav id="menu" aria-label={t('Navigation principale', 'Main navigation')} className={`${open ? 'block' : 'hidden'} max-h-[calc(100dvh-84px)] overflow-y-auto border-t border-line xl:block xl:max-h-none xl:overflow-visible`}>
        <ul className="wrap flex max-w-[1400px] flex-col py-2 xl:flex-row xl:justify-between xl:py-0">
          {nav.map((n) => (
            <li key={n.href + n.label.fr} className="group relative" onMouseLeave={() => setSub('')}>
              {n.children ? (
                <button onClick={() => setSub(sub === n.label.fr ? '' : n.label.fr)} aria-expanded={sub === n.label.fr} className={`flex min-h-12 w-full items-center gap-1 whitespace-nowrap text-base font-semibold hover:text-accent ${n.children.some((c) => active(c.href)) ? 'text-accent' : 'text-strong'}`}>{tr(n.label)}<ChevronDown size={15} /></button>
              ) : <Link href={n.href} aria-current={active(n.href) ? 'page' : undefined} className={`flex min-h-12 items-center whitespace-nowrap text-base font-semibold hover:text-accent ${active(n.href) ? 'text-accent' : 'text-strong'}`}>{tr(n.label)}</Link>}
              {n.children && (
                <ul className={`${sub === n.label.fr ? 'block' : 'hidden'} pl-4 xl:absolute xl:left-0 xl:top-full xl:min-w-64 xl:border xl:border-line xl:bg-panel xl:p-2 xl:group-hover:block`}>
                  {n.children.map((c) => <li key={c.href}><Link href={c.href} onClick={() => { setOpen(false); setSub(''); }} className="flex min-h-11 items-center px-3 text-strong hover:text-accent">{tr(c.label)}</Link></li>)}
                </ul>)}
            </li>))}
          <li className="flex items-center justify-between gap-4 border-t border-line py-3 md:hidden">
            <Link href="/payer-facture" className="btn-gold !min-h-11 !px-5">{t('Payer une facture', 'Pay an invoice')}</Link>
            <select aria-label={t('Devise', 'Currency')} value={currency} onChange={(e) => setCurrency(e.target.value as Currency)} className="h-11 bg-ink text-strong sm:hidden">{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select>
          </li>
        </ul>
      </nav>
    </header>
  );
}
