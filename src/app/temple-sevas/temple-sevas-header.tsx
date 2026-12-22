'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { LanguageSwitch, useLanguage } from '../language-provider';

const labels = {
  en: { home: 'SankalpSeva home', search: 'Search temples, pujas, and pandits', placeholder: 'Search temples, pujas, pandits...', login: 'Login', signup: 'Sign Up' },
  kn: { home: 'ಸಂಕಲ್ಪಸೇವಾ ಮುಖಪುಟ', search: 'ದೇವಾಲಯಗಳು, ಪೂಜೆಗಳು ಮತ್ತು ಪಂಡಿತರನ್ನು ಹುಡುಕಿ', placeholder: 'ದೇವಾಲಯಗಳು, ಪೂಜೆಗಳು, ಪಂಡಿತರನ್ನು ಹುಡುಕಿ...', login: 'ಲಾಗಿನ್', signup: 'ನೋಂದಣಿ' },
};

export default function TempleSevasHeader() {
  const { language } = useLanguage();
  const t = labels[language];
  return <header className="mx-auto flex min-h-20 max-w-[1440px] flex-wrap items-center gap-3 px-4 py-3 sm:px-8 lg:min-h-28 lg:px-12">
    <Link href="/" aria-label={t.home} className="flex h-full shrink-0 items-center">
      <Image src="/images/sankalpseva-logo.png" alt="SankalpSeva" width={104} height={104} priority className="h-[72px] w-[72px] object-contain lg:h-[104px] lg:w-[104px]" />
    </Link>
    <form role="search" className="order-3 flex w-full items-center rounded-xl bg-saffron p-1.5 shadow-md shadow-orange-200/60 sm:mx-auto sm:w-[min(42vw,390px)] lg:order-none">
      <input type="search" aria-label={t.search} placeholder={t.placeholder} className="h-10 min-w-0 flex-1 rounded-lg border-0 bg-white px-3 text-sm text-[#1f1a17] outline-none placeholder:text-[#8a8179] focus:ring-2 focus:ring-[#ffd69b]" />
      <button type="submit" aria-label={t.search} className="grid h-10 w-11 shrink-0 place-items-center rounded-lg bg-white text-[#8a8179] transition hover:text-saffron"><Search size={20}/></button>
    </form>
    <div className="ml-auto flex items-center gap-2 sm:gap-3">
      <LanguageSwitch compact />
      <button type="button" className="rounded-xl border border-[#e8d9bf] bg-white px-3 py-2.5 text-xs font-semibold text-[#65584b] shadow-sm transition hover:border-saffron hover:text-saffron sm:px-4 sm:text-sm">{t.login}</button>
      <button type="button" className="rounded-xl bg-saffron px-3 py-2.5 text-xs font-semibold text-white shadow-md shadow-orange-200 transition hover:bg-[#E06C00] sm:px-5 sm:text-sm">{t.signup}</button>
    </div>
  </header>;
}
