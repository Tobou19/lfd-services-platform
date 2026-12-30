import type { ReactNode } from 'react';
import { PageTitle } from './sections';

/** Page de texte : titre, puis sections courtes. */
export function LegalPage({ title, intro, parts }: { title: string; intro: string; parts: [string, ReactNode][] }) {
  return <><PageTitle title={title} photo="sauge" />
    <section className="sec"><div className="wrap max-w-3xl!"><p className="text-lg text-strong">{intro}</p>
      {parts.map(([h, body]) => <section key={h} className="mt-10"><h2 className="text-[28px]">{h}</h2><div className="mt-3 space-y-3">{body}</div></section>)}</div></section></>;
}
