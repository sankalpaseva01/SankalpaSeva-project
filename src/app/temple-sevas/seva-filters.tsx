'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ArrowDownWideNarrow, CalendarDays, MapPin, Sparkles, Star } from 'lucide-react';
import { temples } from './temple-data';
import { useLanguage } from '../language-provider';

const filters = [
  { key: 'all', en: 'All', kn: 'ಎಲ್ಲಾ', kind: 'all' },
  { key: 'udupi', en: 'Udupi', kn: 'ಉಡುಪಿ', kind: 'location', place: 'Udupi' },
  { key: 'mangaluru', en: 'Mangaluru', kn: 'ಮಂಗಳೂರು', kind: 'location', place: 'Mangaluru' },
  { key: 'dharmasthala', en: 'Dharmasthala', kn: 'ಧರ್ಮಸ್ಥಳ', kind: 'location', place: 'Dharmasthala' },
  { key: 'sringeri', en: 'Sringeri', kn: 'ಶೃಂಗೇರಿ', kind: 'location', place: 'Sringeri' },
  { key: 'distance', en: 'By Distance', kn: 'ದೂರದ ಪ್ರಕಾರ', kind: 'distance', icon: ArrowDownWideNarrow },
  { key: 'rating', en: 'By Rating', kn: 'ರೇಟಿಂಗ್ ಪ್ರಕಾರ', kind: 'rating', icon: Star },
] as const;

function TempleCard({ temple, language }: { temple: (typeof temples)[number]; language: 'en' | 'kn' }) {
  const content = language === 'kn' ? temple.kannada : temple;
  const ui = language === 'kn' ? { view: 'ಪೂಜೆಗಳನ್ನು ನೋಡಿ', featured: 'ವಿಶೇಷ ಸೇವೆ', category: 'ದೇವಾಲಯ ಪೂಜೆ', availability: 'ಲಭ್ಯತೆ' } : { view: 'View Pujas', featured: 'Featured seva:', category: 'Temple seva', availability: 'Availability' };
  return <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#f0e7d8] bg-white shadow-[0_8px_24px_rgba(90,57,20,.08)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_38px_rgba(90,57,20,.15)]">
    <div className="relative aspect-[1.55/1] w-full overflow-hidden bg-[#f3eadb]">
      <Image src={temple.image} alt={`${content.name} ದೇವಾಲಯ`} fill sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition duration-500 group-hover:scale-[1.035]" />
      <span className="absolute left-3 top-3 rounded-full border border-white/70 bg-white/90 px-3 py-1 text-xs font-semibold text-[#7a4c13] shadow-sm backdrop-blur">{content.category}</span>
    </div>
    <div className="flex flex-1 flex-col p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-lg font-bold leading-snug text-ink sm:text-xl">{content.name}</h2>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#fff7df] px-2 py-1 text-sm font-bold text-[#9a6b00]"><Star size={15} fill="currentColor" strokeWidth={1.5}/>{temple.rating.toFixed(1)}</span>
      </div>
      <p className="mt-2 min-h-[3.25rem] text-sm leading-relaxed text-muted">{content.description}</p>
      <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium text-[#65584b]">
        <span aria-label={ui.category} className="inline-flex items-center gap-1.5 rounded-full border border-[#efe6d7] bg-[#fffaf1] px-2.5 py-1.5"><MapPin size={14} className="text-saffron"/>{content.location}</span>
        <span aria-label={ui.availability} className="inline-flex items-center gap-1.5 rounded-full border border-[#efe6d7] bg-[#fffaf1] px-2.5 py-1.5"><CalendarDays size={14} className="text-saffron"/>{content.availability}</span>
      </div>
      <div className="mt-4 flex items-center gap-2 border-t border-[#f2ede5] pt-3 text-sm text-[#5c534e]"><Sparkles size={15} className="text-gold"/><span>{ui.featured}</span><span className="font-semibold text-ink">{content.featuredPuja}</span></div>
      <Link href={`/temple-sevas/${temple.slug}`} className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-gradient-to-r from-saffron to-[#f49a16] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-orange-200/70 transition hover:from-[#e96e00] hover:to-saffron focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron focus-visible:ring-offset-2">{ui.view} <span aria-hidden="true" className="ml-2">→</span></Link>
    </div>
  </article>;
}

export default function SevaFilters() {
  const { language } = useLanguage();
  const [active, setActive] = useState<(typeof filters)[number]['key']>('all');
  const visibleTemples = useMemo(() => {
    const selected = filters.find((filter) => filter.key === active)!;
    let result = [...temples];
    if (selected.kind === 'location') result = result.filter((temple) => temple.location === selected.place);
    if (selected.kind === 'distance') result.sort((a, b) => a.distanceKm - b.distanceKm);
    if (selected.kind === 'rating') result.sort((a, b) => b.rating - a.rating || a.name.localeCompare(b.name));
    return result;
  }, [active]);

  return <section aria-label="Temple and pooja listings" className="mx-auto mt-5 max-w-[1440px] px-4 pb-12 sm:px-8 lg:mt-7 lg:px-12">
    <nav aria-label="Filter temple sevas" className="overflow-x-auto pb-1">
      <div className="flex w-max min-w-full items-center gap-2 rounded-2xl border border-[#f0e7d8] bg-white/80 p-2 shadow-warm sm:w-fit sm:min-w-0">
        {filters.map((filter) => {
          const label = language === 'kn' ? filter.kn : filter.en;
          const Icon = 'icon' in filter ? filter.icon : undefined;
          const selected = active === filter.key;
          return <button key={filter.key} type="button" aria-pressed={selected} onClick={() => setActive(filter.key)} className={`inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-4 text-sm font-semibold transition-all ${selected ? 'bg-gradient-to-r from-saffron to-[#f49a16] text-white shadow-md shadow-orange-200/70' : 'border border-transparent bg-[#fffaf1] text-[#65584b] hover:border-[#f1dfc3] hover:bg-cream hover:text-saffron'}`}>
            {Icon && <Icon size={15} strokeWidth={2.1} />}{label}
          </button>;
        })}
      </div>
    </nav>
    <div className="mb-4 mt-7 flex items-end justify-between gap-4 sm:mb-5">
      <div><p className="text-xs font-bold uppercase tracking-[.18em] text-saffron">{language === 'kn' ? 'ಪವಿತ್ರ ಸ್ಥಳಗಳು, ಅರ್ಥಪೂರ್ಣ ಪೂಜೆಗಳು' : 'Sacred places, meaningful rituals'}</p><h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">{language === 'kn' ? 'ದೇವಾಲಯ ಸೇವೆಗಳನ್ನು ಅನ್ವೇಷಿಸಿ' : 'Explore Temple Sevas'}</h1></div>
      <span className="shrink-0 pb-1 text-xs font-medium text-muted sm:text-sm">{visibleTemples.length} {language === 'kn' ? 'ದೇವಾಲಯಗಳು' : visibleTemples.length === 1 ? 'temple' : 'temples'}</span>
    </div>
    <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
      {visibleTemples.map((temple) => <TempleCard key={temple.slug} temple={temple} language={language}/>) }
    </div>
  </section>;
}
