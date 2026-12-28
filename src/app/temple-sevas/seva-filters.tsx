'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ArrowDownWideNarrow, CalendarDays, MapPin, SearchX, Sparkles, Star } from 'lucide-react';
import { useLanguage } from '../language-provider';
import { useSiteData } from '../../lib/site-data';
import type { Temple } from './temple-data';

const filters = [
  { key: 'all', en: 'All', kn: 'ಎಲ್ಲಾ', kind: 'all' },
  { key: 'udupi', en: 'Udupi', kn: 'ಉಡುಪಿ', kind: 'location', place: 'Udupi' },
  { key: 'mangaluru', en: 'Mangaluru', kn: 'ಮಂಗಳೂರು', kind: 'location', place: 'Mangaluru' },
  { key: 'dharmasthala', en: 'Dharmasthala', kn: 'ಧರ್ಮಸ್ಥಳ', kind: 'location', place: 'Dharmasthala' },
  { key: 'sringeri', en: 'Sringeri', kn: 'ಶೃಂಗೇರಿ', kind: 'location', place: 'Sringeri' },
  { key: 'distance', en: 'By Distance', kn: 'ದೂರದ ಪ್ರಕಾರ', kind: 'distance', icon: ArrowDownWideNarrow },
  { key: 'rating', en: 'By Rating', kn: 'ರೇಟಿಂಗ್ ಪ್ರಕಾರ', kind: 'rating', icon: Star },
] as const;

function TempleCard({ temple, language }: { temple: Temple; language: 'en' | 'kn' }) {
  const content = language === 'kn' ? temple.kannada : temple;
  const ui = language === 'kn' ? { view: 'ಪೂಜೆಗಳನ್ನು ನೋಡಿ', featured: 'ವಿಶೇಷ ಸೇವೆ', category: 'ದೇವಾಲಯ ಪೂಜೆ', availability: 'ಲಭ್ಯತೆ' } : { view: 'View Pujas', featured: 'Featured seva:', category: 'Temple seva', availability: 'Availability' };
  return <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#f0e1c8] bg-white shadow-[0_6px_18px_rgba(120,75,15,.08)] transition duration-300 hover:-translate-y-1 hover:border-[#e8bd7b] hover:shadow-[0_16px_38px_rgba(120,75,15,.15)]">
    <div className="relative aspect-[1.55/1] w-full overflow-hidden bg-[#f3eadb]">
      <Image src={temple.image} unoptimized={/^https?:\/\//i.test(temple.image)} alt={language === 'kn' ? `${content.name} ದೇವಾಲಯ` : `${content.name} Temple`} fill sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition duration-500 group-hover:scale-[1.035]" />
      <span className="absolute left-3 top-3 rounded-full border border-white/70 bg-white/90 px-3 py-1 text-xs font-semibold text-[#7a4c13] shadow-sm backdrop-blur">{content.category}</span>
      <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-[#8a5a1f] shadow-sm"><Star size={12} fill="#e0a120" className="text-[#e0a120]" aria-hidden="true" />{temple.rating.toFixed(1)}</span>
    </div>
    <div className="flex flex-1 flex-col p-4 sm:p-5">
      <h2 className="text-lg font-bold leading-snug text-[#3f2f20] sm:text-xl">{content.name}</h2>
      <p className="mt-2 min-h-[3.25rem] text-sm leading-relaxed text-muted">{content.description}</p>
      <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium text-[#65584b]">
        <span aria-label={ui.category} className="inline-flex items-center gap-1.5 rounded-full border border-[#efe0c8] bg-[#fffaf1] px-2.5 py-1.5"><MapPin size={14} className="text-saffron" aria-hidden="true" />{content.location}</span>
        <span aria-label={ui.availability} className="inline-flex items-center gap-1.5 rounded-full border border-[#efe0c8] bg-[#fffaf1] px-2.5 py-1.5"><CalendarDays size={14} className="text-saffron" aria-hidden="true" />{content.availability}</span>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-[#f2ede5] pt-3 text-sm text-[#5c534e]"><Sparkles size={15} className="shrink-0 text-gold" aria-hidden="true" /><span className="shrink-0">{ui.featured}</span><span className="min-w-0 break-words font-semibold text-[#3f2f20]">{content.featuredPuja}</span></div>
      <Link href={`/temple-sevas/${temple.slug}`} className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-gradient-to-b from-[#ff9a2b] to-[#ff7a00] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-orange-200/70 transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron focus-visible:ring-offset-2">{ui.view} <span aria-hidden="true" className="ml-2">→</span></Link>
    </div>
  </article>;
}

export default function SevaFilters({ query = '' }: { query?: string }) {
  const { language } = useLanguage();
  const { temples, loading } = useSiteData();
  const [active, setActive] = useState<(typeof filters)[number]['key']>('all');
  const visibleTemples = useMemo(() => {
    const selected = filters.find((filter) => filter.key === active)!;
    let result = [...temples];
    const needle = query.trim().toLowerCase();
    if (needle) {
      result = result.filter((temple) => {
        const k = temple.kannada;
        const haystack = [
          temple.name, temple.description, temple.location, temple.category, temple.featuredPuja,
          k.name, k.description, k.location, k.category, k.featuredPuja,
          ...temple.poojas.flatMap((pooja) => [pooja.name, pooja.nameKn]),
        ].join(' ').toLowerCase();
        return haystack.includes(needle);
      });
    }
    if (selected.kind === 'location') {
      const target = selected.place.toLowerCase();
      result = result.filter((temple) => temple.location.toLowerCase().includes(target));
    }
    if (selected.kind === 'distance') result.sort((a, b) => a.distanceKm - b.distanceKm);
    if (selected.kind === 'rating') result.sort((a, b) => b.rating - a.rating || a.name.localeCompare(b.name));
    return result;
  }, [active, query, temples]);

  return <section aria-label="Temple and pooja listings" className="mx-auto mt-5 max-w-[1440px] px-4 pb-12 sm:px-8 lg:mt-7 lg:px-12">
    <nav aria-label="Filter temple sevas" className="overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="flex w-max min-w-full items-center gap-2 rounded-2xl border border-[#f0e1c8] bg-white/85 p-2 shadow-[0_6px_18px_rgba(120,75,15,.06)] sm:w-fit sm:min-w-0">
        {filters.map((filter) => {
          const label = language === 'kn' ? filter.kn : filter.en;
          const Icon = 'icon' in filter ? filter.icon : undefined;
          const selected = active === filter.key;
          return <button key={filter.key} type="button" aria-pressed={selected} onClick={() => setActive(filter.key)} className={`inline-flex min-h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-4 text-sm font-semibold transition-all ${selected ? 'bg-gradient-to-b from-[#ff9a2b] to-[#ff7a00] text-white shadow-md shadow-orange-200/70' : 'border border-transparent bg-[#fffaf1] text-[#65584b] hover:border-[#f1dfc3] hover:bg-cream hover:text-saffron'}`}>
            {Icon && <Icon size={15} strokeWidth={2.1} aria-hidden="true" />}{label}
          </button>;
        })}
      </div>
    </nav>
    <div className="mb-4 mt-7 flex items-end justify-between gap-4 sm:mb-5">
      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-[.18em] text-[#c47a1c]">{language === 'kn' ? 'ಪವಿತ್ರ ಸ್ಥಳಗಳು, ಅರ್ಥಪೂರ್ಣ ಪೂಜೆಗಳು' : 'Sacred places, meaningful rituals'}</p>
        <h1 className="mt-1 break-words text-[clamp(1.2rem,5.6vw,1.5rem)] font-bold leading-tight tracking-tight text-[#3f2f20] sm:text-3xl md:font-serif">{language === 'kn' ? 'ದೇವಾಲಯ ಸೇವೆಗಳನ್ನು ಅನ್ವೇಷಿಸಿ' : 'Explore Temple Sevas'}</h1>
      </div>
      <span className="shrink-0 pb-1 text-xs font-medium text-muted sm:text-sm">{visibleTemples.length} {language === 'kn' ? 'ದೇವಾಲಯಗಳು' : visibleTemples.length === 1 ? 'temple' : 'temples'}</span>
    </div>
    {loading ? (
      <div data-testid="temples-loading" aria-busy="true" aria-label="Loading temples" className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => <div key={index} className="overflow-hidden rounded-2xl border border-[#f0e1c8] bg-white shadow-[0_6px_18px_rgba(120,75,15,.06)]"><div className="aspect-[1.55/1] animate-pulse bg-[#f3e7d4]" /><div className="space-y-3 p-4 sm:p-5"><div className="h-6 w-2/3 animate-pulse rounded-lg bg-[#f1e3cd]" /><div className="h-4 w-full animate-pulse rounded bg-[#f7ecdc]" /><div className="h-4 w-5/6 animate-pulse rounded bg-[#f7ecdc]" /><div className="h-11 animate-pulse rounded-full bg-[#f6e5cb]" /></div></div>)}
      </div>
    ) : visibleTemples.length === 0 ? (
      <div className="rounded-2xl border border-dashed border-[#e3c48f] bg-white/70 px-4 py-12 text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#fff1d6] text-[#c47a1c]"><SearchX size={22} aria-hidden="true" /></span>
        <p className="mt-3 text-sm font-bold text-[#3f2f20]">{language === 'kn' ? 'ಯಾವುದೇ ದೇವಾಲಯಗಳು ಕಂಡುಬಂದಿಲ್ಲ.' : 'No temples found.'}</p>
        <p className="mt-1 text-xs leading-relaxed text-[#8a7a68]">{language === 'kn' ? 'ಬೇರೆ ಹುಡುಕಾಟ ಪದ ಅಥವಾ ಫಿಲ್ಟರ್ ಪ್ರಯತ್ನಿಸಿ.' : 'Try a different search or filter.'}</p>
      </div>
    ) : (
      <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
        {visibleTemples.map((temple) => <TempleCard key={temple.slug} temple={temple} language={language}/>) }
      </div>
    )}
  </section>;
}
