'use client';

import Link from 'next/link';
import { ArrowRight, Flame } from 'lucide-react';
import { useLanguage } from './language-provider';
import { useSiteData } from '../lib/site-data';
import { localized } from '../lib/site-defaults';

export default function OnlinePoojasSection({ mobile = false }: { mobile?: boolean }) {
  const { language } = useLanguage();
  const { sections } = useSiteData();
  const id = mobile ? 'online-poojas-mobile' : 'online-poojas';
  const section = sections.find((entry) => entry.page === 'home' && entry.sectionKey === 'online_poojas');
  const t = language === 'kn'
    ? {
        title: 'ಆನ್‌ಲೈನ್ ಪೂಜೆಗಳು',
        description: 'ಮನೆಯಲ್ಲೇ ಕುಳಿತು ಪವಿತ್ರ ಪೂಜೆಗಳನ್ನು ವಿನಂತಿಸಿ. ನಿಮ್ಮ ಸಂಕಲ್ಪದಂತೆ ಪೂಜೆ ಆಯೋಜಿಸಲು ನಮ್ಮ ತಂಡವನ್ನು ಸಂಪರ್ಕಿಸಿ.',
        action: 'ಆನ್‌ಲೈನ್ ಪೂಜೆಗಳನ್ನು ನೋಡಿ',
      }
    : {
        title: 'Online Poojas',
        description: 'Request sacred poojas from the comfort of your home. Connect with our team to arrange a ritual for your sankalpa.',
        action: 'Explore Online Pujas',
      };
  const title = section ? localized(section.headingEn, section.headingKn, language) : t.title;
  const description = section ? localized(section.subheadingEn, section.subheadingKn, language) : t.description;

  return <section id={id} aria-labelledby={`${id}-heading`} className="mx-3 mt-4 scroll-mt-24 md:mx-0 md:mt-6">
    <div className="relative flex flex-col gap-4 overflow-hidden rounded-[22px] border border-[#ecd9b8] bg-gradient-to-r from-[#fffbf2] via-[#fcf3e0] to-[#fcf1dd] p-4 shadow-[0_8px_22px_rgba(120,75,15,.10)] sm:flex-row sm:items-center sm:gap-6 sm:p-6">
      <div className="flex min-w-0 items-start gap-3 sm:items-center sm:gap-5">
        <span aria-hidden="true" className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-[#f0d5a6] bg-gradient-to-b from-[#fff7e8] to-[#ffeac4] text-[#b9651a] shadow-sm sm:h-16 sm:w-16">
          <Flame size={28} />
        </span>
        <div>
          <h2 id={`${id}-heading`} className="font-serif text-xl font-bold leading-tight text-[#3f2f20] sm:text-2xl">{title}</h2>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#5d4d3d]">{description}</p>
        </div>
      </div>
      <Link href="/online-pujas"
        className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#ff9a2b] to-[#ff7a00] px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-orange-200 transition hover:brightness-105 sm:ml-auto">
        <ArrowRight size={17} aria-hidden="true" />{t.action}
      </Link>
    </div>
  </section>;
}
