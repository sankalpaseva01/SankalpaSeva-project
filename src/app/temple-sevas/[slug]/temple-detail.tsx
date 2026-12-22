'use client';

import Image from 'next/image';
import Link from 'next/link';
import { CalendarDays, ChevronLeft, MapPin, Sparkles, Star } from 'lucide-react';
import { LanguageSwitch, useLanguage } from '../../language-provider';
import type { Temple } from '../temple-data';

export default function TempleDetail({ temple }: { temple: Temple }) {
  const { language } = useLanguage();
  const isKannada = language === 'kn';
  const content = isKannada ? temple.kannada : temple;
  const ui = isKannada
    ? { all: 'ಎಲ್ಲಾ ದೇವಾಲಯ ಸೇವೆಗಳು', type: 'ದೇವಾಲಯ ಸೇವೆ', featured: 'ವಿಶೇಷ ಪೂಜೆ', info: `${content.name} ನಲ್ಲಿ ಲಭ್ಯವಿರುವ ಈ ಸೇವೆ ಮತ್ತು ಇತರ ದೇವಾಲಯ ಪೂಜೆಗಳನ್ನು ನೋಡಿ.` }
    : { all: 'All Temple Sevas', type: 'Temple Seva', featured: 'Featured Pooja', info: `Explore this seva and other temple rituals available at ${content.name}.` };

  return <main className="min-h-screen bg-gradient-to-b from-[#fffdf8] to-cream">
    <header className="mx-auto flex h-20 max-w-[1100px] items-center justify-between gap-2 px-3 sm:h-24 sm:px-8"><Link href="/" aria-label="SankalpSeva home" className="shrink-0"><Image src="/images/sankalpseva-logo.png" alt="SankalpSeva" width={76} height={76} priority className="h-[68px] w-[68px] object-contain"/></Link><Link href="/temple-sevas" className="inline-flex min-w-0 items-center gap-1 rounded-lg px-1.5 py-2 text-xs font-semibold text-[#695743] transition hover:bg-white hover:text-saffron sm:px-2 sm:text-sm"><ChevronLeft size={18} className="shrink-0"/><span className="truncate">{ui.all}</span></Link><LanguageSwitch compact/></header>
    <article className="mx-auto grid max-w-[1100px] overflow-hidden rounded-2xl border border-[#f0e7d8] bg-white shadow-warm md:grid-cols-[1.05fr_.95fr]">
      <div className="relative aspect-[1.3/1] min-h-64 bg-[#f3eadb] md:aspect-auto md:min-h-[500px]"><Image src={temple.image} alt={content.name} fill priority sizes="(max-width: 768px) 100vw, 55vw" className="object-cover"/></div>
      <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-12">
        <span className="mb-5 w-fit rounded-full bg-[#fff5e2] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#96620b]">{ui.type}</span>
        <div className="flex items-start justify-between gap-3"><h1 className="text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">{content.name}</h1><span aria-label={`${isKannada ? 'ರೇಟಿಂಗ್' : 'Rating'} ${temple.rating}`} className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#fff7df] px-2.5 py-1.5 text-sm font-bold text-[#9a6b00]"><Star size={16} fill="currentColor"/>{temple.rating.toFixed(1)}</span></div>
        <p className="mt-4 text-base leading-relaxed text-muted">{content.description}</p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2"><div className="flex items-center gap-2 rounded-xl border border-[#efe6d7] bg-[#fffaf1] p-3 text-sm font-medium text-[#51483f]"><MapPin size={17} className="text-saffron"/>{content.location}</div><div className="flex items-center gap-2 rounded-xl border border-[#efe6d7] bg-[#fffaf1] p-3 text-sm font-medium text-[#51483f]"><CalendarDays size={17} className="text-saffron"/>{content.availability}</div></div>
        <section className="mt-6 rounded-xl border border-[#f0e7d8] bg-gradient-to-br from-white to-[#fffaf1] p-4 sm:p-5"><h2 className="text-sm font-bold uppercase tracking-wide text-[#756249]">{ui.featured}</h2><div className="mt-2 flex items-center gap-2 text-lg font-bold text-ink"><Sparkles size={18} className="text-gold"/>{content.featuredPuja}</div><p className="mt-2 text-sm leading-relaxed text-muted">{ui.info}</p></section>
      </div>
    </article>
  </main>;
}
