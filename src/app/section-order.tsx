'use client';

import type { ReactNode } from 'react';
import { useSiteData } from '../lib/site-data';
import { useLanguage } from './language-provider';

export function SectionOrder({ section, children }: { section: string; children: ReactNode }) {
  const { sections } = useSiteData();
  const order = sections.find((item) => item.page === 'home' && item.sectionKey === section)?.sortOrder ?? 999;
  return <div style={{ order }}>{children}</div>;
}

const builtIn = new Set(['temple_sevas', 'online_poojas', 'popular_pujas', 'steps', 'auspicious_days', 'help_banner']);

export function CustomHomeSections() {
  const { sections } = useSiteData();
  const { language } = useLanguage();
  return <>{sections.filter((item) => item.page === 'home' && item.isVisible && !builtIn.has(item.sectionKey)).map((item) =>
    <section key={item.id} style={{ order: item.sortOrder }} className="mt-6 rounded-2xl border border-[#ecd9b8] bg-[#fffaf2] p-5">
      <h2 className="font-serif text-xl font-bold text-[#3f2f20]">{language === 'kn' && item.headingKn ? item.headingKn : item.headingEn}</h2>
      {(language === 'kn' && item.subheadingKn ? item.subheadingKn : item.subheadingEn) && <p className="mt-2 text-sm text-[#65584b]">{language === 'kn' && item.subheadingKn ? item.subheadingKn : item.subheadingEn}</p>}
    </section>)}
  </>;
}
