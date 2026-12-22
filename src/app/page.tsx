'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Home, Info, Landmark, Menu, Search, ShoppingCart, Users } from 'lucide-react';
import { LanguageSwitch, useLanguage, type Language } from './language-provider';

const copy = {
  en: { home: 'Home', temple: 'Temple Sevas', pandits: 'Pandits', about: 'About', login: 'Login', signup: 'Sign Up', mobileTitle: 'Ganesh Chaturthi Special Puja', mobileTag: 'GANESH CHATURTHI SPECIAL', search: 'Search', cart: 'Shopping cart', menu: 'Open menu', homeLabel: 'SankalpSeva home', hero: 'Diya and marigold flowers for a sacred puja', heroTitle: 'Book Pujas Online', heroSubtitle: 'Experience divine blessings at home', explore: 'Explore Pujas' },
  kn: { home: 'ಮುಖಪುಟ', temple: 'ದೇವಾಲಯ ಸೇವೆಗಳು', pandits: 'ಪಂಡಿತರು', about: 'ನಮ್ಮ ಬಗ್ಗೆ', login: 'ಲಾಗಿನ್', signup: 'ನೋಂದಣಿ', mobileTitle: 'ಗಣೇಶ ಚತುರ್ಥಿ ವಿಶೇಷ ಪೂಜೆ', mobileTag: 'ಗಣೇಶ ಚತುರ್ಥಿ ವಿಶೇಷ', search: 'ಹುಡುಕಿ', cart: 'ಶಾಪಿಂಗ್ ಕಾರ್ಟ್', menu: 'ಮೆನು ತೆರೆಯಿರಿ', homeLabel: 'ಸಂಕಲ್ಪಸೇವಾ ಮುಖಪುಟ', hero: 'ಪವಿತ್ರ ಪೂಜೆಗಾಗಿ ದೀಪ ಮತ್ತು ಚೆಂಡು ಹೂವುಗಳು', heroTitle: 'ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಪೂಜೆಗಳನ್ನು ಬುಕ್ ಮಾಡಿ', heroSubtitle: 'ಮನೆಯಲ್ಲೇ ದೈವಿಕ ಆಶೀರ್ವಾದಗಳನ್ನು ಅನುಭವಿಸಿ', explore: 'ಪೂಜೆಗಳನ್ನು ನೋಡಿ' },
};

function PrimaryButton({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <button className={`rounded-lg bg-saffron px-6 py-3 font-semibold text-white shadow-md shadow-orange-200 transition hover:bg-[#E06C00] ${className}`}>{children}</button>;
}

export default function HomePage() {
  const { language } = useLanguage();
  const t = copy[language];

  return <main className="min-h-screen">
    <section className="mx-auto hidden max-w-[1440px] px-8 py-8 md:block lg:px-12">
      <header className="flex h-28 items-center gap-12 rounded-2xl border border-white/80 bg-white/75 px-8 shadow-warm backdrop-blur">
        <a href="#home" aria-label={t.homeLabel} className="flex h-full shrink-0 items-center"><Image src="/images/sankalpseva-logo.png" alt="SankalpSeva" width={104} height={104} priority className="h-[72px] w-[72px] object-contain lg:h-[104px] lg:w-[104px]" /></a>
        <nav aria-label="Main navigation" className="flex items-center gap-1 rounded-2xl border border-[#f1e8d8] bg-[#fffaf1] p-1.5 text-sm font-semibold shadow-inner shadow-[#8b5b1b]/[.04]">
          <a aria-label={t.home} className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-saffron to-[#f49a16] px-3 py-2.5 text-white shadow-md shadow-orange-200/70 lg:px-4" href="#home"><Home size={16} strokeWidth={2.3}/><span className="hidden lg:inline">{t.home}</span></a>
          <Link aria-label={t.temple} className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-[#65584b] transition hover:bg-white hover:text-saffron hover:shadow-sm lg:px-4" href="/temple-sevas"><Landmark size={16} strokeWidth={2}/><span className="hidden lg:inline">{t.temple}</span></Link>
          <a aria-label={t.pandits} className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-[#65584b] transition hover:bg-white hover:text-saffron hover:shadow-sm lg:px-4" href="#pandits"><Users size={16} strokeWidth={2}/><span className="hidden lg:inline">{t.pandits}</span></a>
          <a aria-label={t.about} className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-[#65584b] transition hover:bg-white hover:text-saffron hover:shadow-sm lg:px-4" href="#about"><Info size={16} strokeWidth={2}/><span className="hidden lg:inline">{t.about}</span></a>
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-1.5 lg:gap-2.5"><LanguageSwitch compact/><button aria-label={t.search} className="rounded-xl border border-transparent p-2.5 text-muted transition hover:border-[#f1e8d8] hover:bg-[#fffaf1] hover:text-saffron"><Search size={19}/></button><button aria-label={t.cart} className="relative rounded-xl border border-transparent p-2.5 text-muted transition hover:border-[#f1e8d8] hover:bg-[#fffaf1] hover:text-saffron"><ShoppingCart size={19}/><span className="absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-saffron px-1 text-[9px] font-bold text-white ring-2 ring-white">0</span></button><button className="ml-1 rounded-xl border border-[#e8d9bf] bg-white px-3 py-2.5 text-xs font-semibold text-[#65584b] shadow-sm transition hover:border-saffron hover:text-saffron lg:px-4 lg:text-sm">{t.login}</button><PrimaryButton className="rounded-xl px-3 py-2.5 text-xs shadow-orange-300/60 lg:px-5 lg:text-sm">{t.signup} <span className="ml-1">→</span></PrimaryButton></div>
      </header>
      <div id="home" className="diya-scene relative mt-5 aspect-[3/1] overflow-hidden rounded-2xl border border-white shadow-warm">
        <div className="absolute inset-y-0 right-[5%] flex w-[43%] flex-col items-center justify-center px-2 text-center sm:right-[7%] sm:w-[39%]">
          <h1 className="text-[clamp(1.25rem,3.2vw,3.5rem)] font-bold leading-tight tracking-tight text-[#1f1a17]">{t.heroTitle}</h1>
          <p className="mt-2 max-w-md text-[clamp(.7rem,1.35vw,1.35rem)] leading-relaxed text-[#5c534e] sm:mt-3">{t.heroSubtitle}</p>
          <Link href="/temple-sevas" className="mt-3 rounded-lg bg-saffron px-4 py-2 text-[clamp(.65rem,1vw,.95rem)] font-semibold text-white shadow-lg shadow-orange-200/70 transition hover:bg-[#E06C00] sm:mt-5 sm:px-7 sm:py-3">{t.explore}</Link>
        </div>
      </div>
    </section>

    <section className="mx-auto min-h-screen max-w-[460px] bg-[#fffaf2] shadow-2xl shadow-orange-100 md:hidden">
      <header className="sticky top-0 z-20 flex h-20 items-center justify-between bg-saffron px-3 text-white shadow-sm"><button aria-label={t.menu} className="shrink-0 p-1"><Menu size={24}/></button><Image src="/images/sankalpseva-logo.png" alt="SankalpSeva" width={80} height={80} priority className="h-20 w-20 shrink-0 object-contain"/><LanguageSwitch compact/><div className="flex shrink-0 items-center gap-2"><button aria-label={t.search}><Search size={20}/></button><button aria-label={t.cart} className="relative"><ShoppingCart size={20}/><span className="absolute -right-2 -top-2 grid h-4 w-4 place-items-center rounded-full border border-saffron bg-red-600 text-[9px] font-bold">0</span></button></div></header>
      <div aria-label={t.hero} className="diya-scene-mobile relative mx-3 mt-3 aspect-[1.3/1] overflow-hidden rounded-2xl border border-white shadow-warm sm:aspect-[1.55/1]">
        <div className="absolute inset-y-0 right-2 flex w-[51%] flex-col items-center justify-center px-1 text-center sm:right-3 sm:w-[48%]">
          <h1 className="text-[clamp(1.05rem,5.8vw,2rem)] font-bold leading-[1.08] tracking-tight text-[#1f1a17]">{t.heroTitle}</h1>
          <p className="mt-2 text-[clamp(.7rem,3.2vw,1rem)] leading-snug text-[#5c534e]">{t.heroSubtitle}</p>
          <Link href="/temple-sevas" className="mt-3 rounded-lg bg-saffron px-3 py-2 text-xs font-bold text-white shadow-lg shadow-orange-200/70 transition hover:bg-[#E06C00] sm:mt-4 sm:px-5 sm:text-sm">{t.explore}</Link>
        </div>
      </div>
    </section>
  </main>;
}
