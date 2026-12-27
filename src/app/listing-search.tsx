'use client';

import { useState } from 'react';
import { Search, X } from 'lucide-react';
import { useLanguage } from './language-provider';

export function matchesSearch(query: string, values: (string | number)[]) {
  const normalize = (value: string) => value.toLocaleLowerCase()
    .replace(/pooja/g, 'puja').replace(/pundit/g, 'pandit').trim();
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  const searchable = normalize(values.join(' '));
  return terms.every((term) => searchable.includes(term));
}

export default function ListingSearch({ query, onSearch, kind }: {
  query: string;
  onSearch: (query: string) => void;
  kind: 'pujas' | 'pandits';
}) {
  const { language } = useLanguage();
  const [draft, setDraft] = useState(query);
  const t = language === 'kn'
    ? { placeholder: kind === 'pujas' ? 'ಆನ್‌ಲೈನ್ ಪೂಜೆಗಳನ್ನು ಹುಡುಕಿ...' : 'ಹೆಸರು, ಗ್ರಾಮ ಅಥವಾ ತಾಲೂಕು ಹುಡುಕಿ...', search: 'ಹುಡುಕಿ', clear: 'ಹುಡುಕಾಟ ತೆರವುಗೊಳಿಸಿ' }
    : { placeholder: kind === 'pujas' ? 'Search online pujas or homas...' : 'Search by name, village or taluk...', search: 'Search', clear: 'Clear search' };
  return <form role="search" onSubmit={(event) => { event.preventDefault(); onSearch(draft.trim()); }}
    className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#ead8b8] bg-[#fffaf1] p-2 shadow-[0_5px_16px_rgba(120,75,15,.07)]">
    <div className="relative min-w-0 flex-1 basis-[170px]">
      <Search size={18} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#a96919]" />
      <input type="search" aria-label={t.placeholder} placeholder={t.placeholder} value={draft}
        onChange={(event) => {
          const next = event.target.value;
          setDraft(next);
          onSearch(next.trim());
        }}
        className="min-h-11 w-full rounded-xl border border-[#eadcc4] bg-white pl-10 pr-3 text-sm text-[#3f2f20] outline-none placeholder:text-[#8a7a68] focus:border-[#d99b42] focus:ring-2 focus:ring-[#ffd69b]/60" />
    </div>
    {query && <button type="button" aria-label={t.clear} title={t.clear} onClick={() => { setDraft(''); onSearch(''); }}
      className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[#eadcc4] bg-white text-[#65584b] hover:text-saffron"><X size={17} /></button>}
    <button type="submit" className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-b from-[#ff9a2b] to-[#ff7a00] px-4 text-sm font-bold text-white shadow-sm transition hover:brightness-105">
      <Search size={16} aria-hidden="true" />{t.search}
    </button>
  </form>;
}
